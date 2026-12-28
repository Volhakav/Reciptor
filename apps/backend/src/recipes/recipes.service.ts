import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { GenerateRecipeDto } from './dto/generate-recipe.dto';
import { PreferencesService } from '../preferences/preferences.service';
import { collectPantryNames, computeMatch, totalMinutes } from '@reciptor/shared';
import { ListRecipesQueryDto } from './dto/list-recipes.dto';
import { difficultyRank, recipeTagList } from './recipe-tags';

// Allergen names are mapped to the ingredient groups understood by the generator.
const ALLERGEN_EXCLUSIONS: Record<string, string> = {
  gluten: 'gluten',
  lactose: 'dairy',
  nuts: 'nuts',
  eggs: 'eggs',
  fish: 'fish',
  shellfish: 'shellfish',
  soy: 'soy',
  sesame: 'sesame',
  celery: 'celery',
  mustard: 'mustard',
  sulfites: 'sulfites',
  lupin: 'lupin',
  molluscs: 'molluscs',
};

// Prisma expects plain JSON values; the recipe shapes are structurally compatible
// but lack the index signatures Prisma's JSON types require.
// Max AI generations (button clicks, not recipes) per user per day.
const DAILY_GENERATION_LIMIT = Number(process.env.DAILY_GENERATION_LIMIT) || 10;

const toJsonValue = (value: object): Prisma.InputJsonValue =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

@Injectable()
export class RecipesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly geminiService: GeminiService,
    private readonly preferencesService: PreferencesService,
  ) {}

  // Atomically takes one of the user's daily generations or throws 429.
  // Doing it in a single conditional UPDATE keeps parallel requests from
  // slipping past the limit.
  private async reserveGeneration(userId: string): Promise<void> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // First request of a new day: reset the counter.
    await this.prisma.user.updateMany({
      where: { id: userId, lastGenDate: { lt: startOfDay } },
      data: { dailyGenerations: 0, lastGenDate: new Date() },
    });

    const { count } = await this.prisma.user.updateMany({
      where: { id: userId, dailyGenerations: { lt: DAILY_GENERATION_LIMIT } },
      data: { dailyGenerations: { increment: 1 }, lastGenDate: new Date() },
    });

    if (count === 0) {
      throw new HttpException(
        `Daily limit of ${DAILY_GENERATION_LIMIT} recipe generations reached. Try again tomorrow.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private async releaseGeneration(userId: string): Promise<void> {
    await this.prisma.user.updateMany({
      where: { id: userId, dailyGenerations: { gt: 0 } },
      data: { dailyGenerations: { decrement: 1 } },
    });
  }

  // 1. Generate new recipes via Gemini AI and store in PostgreSQL
  async generate(dto: GenerateRecipeDto, userId?: string) {
    if (!userId) return this.generateAndSave(dto);

    await this.reserveGeneration(userId);
    try {
      const saved = await this.generateAndSave(dto, userId);
      // Nothing came from an AI provider (offline fallback only): no API quota
      // was used, so the user keeps this generation.
      if (saved.every((recipe) => recipe.source === 'fallback')) {
        await this.releaseGeneration(userId);
      }
      return saved;
    } catch (error) {
      await this.releaseGeneration(userId);
      throw error;
    }
  }

  private async generateAndSave(dto: GenerateRecipeDto, userId?: string) {
    // Never mutate the caller's DTO — work on a shallow copy so the original
    // request object stays intact for any further reuse or logging.
    const effectiveDto = { ...dto };

    // Apply user preferences automatically when userId is provided
    if (userId) {
      const prefs = await this.preferencesService.getOrCreate(userId);

      if (!effectiveDto.dietType && prefs.dietType) {
        effectiveDto.dietType = prefs.dietType;
      }

      if (effectiveDto.excludeIngredients === undefined && prefs.excludedIngredients?.length) {
        effectiveDto.excludeIngredients = [...prefs.excludedIngredients];
      }

      // Allergens are always respected - the generator form has no allergen control.
      if (prefs.allergens?.length) {
        const allergenTerms = prefs.allergens.map(
          (allergen) => ALLERGEN_EXCLUSIONS[allergen] ?? allergen,
        );
        effectiveDto.excludeIngredients = [
          ...new Set([...(effectiveDto.excludeIngredients ?? []), ...allergenTerms]),
        ];
      }

      if (
        !effectiveDto.cuisine &&
        prefs.cuisinePreferences &&
        prefs.cuisinePreferences.length > 0
      ) {
        effectiveDto.cuisine = prefs.cuisinePreferences[0];
      }
    }

    const aiRecipes = await this.geminiService.generateRecipe(effectiveDto);

    // Save all recipes in a single transaction so we never end up with partial data
    // if one of the inserts fails midway.
    const saved = await this.prisma.$transaction(
      aiRecipes.map((aiRecipe) =>
        this.prisma.recipe.create({
          data: {
            title: aiRecipe.title,
            description: aiRecipe.description,
            imageData: aiRecipe.imageData ?? null,
            ingredients: toJsonValue(aiRecipe.ingredients),
            instructions: toJsonValue(aiRecipe.instructions),
            dietType: effectiveDto.dietType,
            userId: userId ?? null,
            category: aiRecipe.category ?? effectiveDto.category ?? null,
            cuisine: aiRecipe.cuisine ?? effectiveDto.cuisine ?? null,
            tags: toJsonValue(aiRecipe.tags ?? []),
            unusedIngredients: toJsonValue(aiRecipe.unusedIngredients ?? []),
            source: aiRecipe.source ?? null,
            difficulty: aiRecipe.difficulty ?? null,
            calories: aiRecipe.calories,
            proteins: aiRecipe.proteins,
            fats: aiRecipe.fats,
            carbs: aiRecipe.carbs,
            prepTimeMinutes: aiRecipe.prepTimeMinutes,
            cookTimeMinutes: aiRecipe.cookTimeMinutes ?? null,
            totalTimeMinutes: aiRecipe.totalTimeMinutes ?? null,
            servings: aiRecipe.servings ?? effectiveDto.servings ?? 1,
          },
        }),
      ),
    );

    return saved;
  }

  // Paginated, filtered and sorted list of the recipes a user generated.
  getHistory(userId: string, query: ListRecipesQueryDto) {
    return this.list(userId, 'history', query, 12);
  }

  // 2. Get single recipe details by ID (only recipes the user generated)
  async findOne(id: string, userId: string) {
    const recipe = await this.prisma.recipe.findFirst({
      where: { id, OR: [{ userId }, { savedByUsers: { some: { userId } } }] },
    });

    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    return recipe;
  }

  // 3. Add recipe to user's favorites
  async saveToFavorites(userId: string, recipeId: string) {
    const recipe = await this.prisma.recipe.findFirst({ where: { id: recipeId, userId } });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    // upsert keeps this idempotent and safe against double-clicks / races.
    return this.prisma.savedRecipe.upsert({
      where: { userId_recipeId: { userId, recipeId } },
      update: {},
      create: { userId, recipeId },
    });
  }

  // Remove recipe from user's favorites (the recipe itself stays in history)
  async removeFromFavorites(userId: string, recipeId: string) {
    const { count } = await this.prisma.savedRecipe.deleteMany({
      where: { userId, recipeId },
    });

    if (count === 0) {
      throw new NotFoundException('Saved recipe not found');
    }

    return { removed: true };
  }

  // 4. Get paginated saved recipes for user
  getFavorites(userId: string, query: ListRecipesQueryDto) {
    return this.list(userId, 'favorites', query, 6);
  }

  // Saved recipes grouped by category with only the data the category page needs.
  async getFavoriteCategories(userId: string) {
    const saved = await this.prisma.savedRecipe.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, recipe: { select: { id: true, title: true, category: true } } },
    });

    const groups: Record<string, { total: number; recipes: typeof saved }> = {};
    for (const item of saved) {
      // Recipes without a category are shown under "snack", as the UI always did.
      const key = item.recipe.category || 'snack';
      const group = (groups[key] ??= { total: 0, recipes: [] });
      group.total += 1;
      if (group.recipes.length < 6) group.recipes.push(item);
    }

    return { groups };
  }

  /**
   * Shared list implementation for history and favorites. Filtering and sorting
   * run over a lightweight projection of the user's whole collection (no images
   * or instructions) so they apply across all pages, then only the requested
   * page is loaded in full.
   */
  private async list(
    userId: string,
    source: 'history' | 'favorites',
    query: ListRecipesQueryDto,
    defaultLimit: number,
  ) {
    const limit = query.limit ?? defaultLimit;
    const sortBy = query.sortBy ?? 'newest';
    const lightSelect = {
      id: true,
      title: true,
      category: true,
      tags: true,
      difficulty: true,
      prepTimeMinutes: true,
      cookTimeMinutes: true,
      totalTimeMinutes: true,
      ingredients: true,
    } satisfies Prisma.RecipeSelect;

    // Normalise both sources to { rowId, recipe } (rows arrive newest first).
    let rows: Array<{
      rowId: string;
      recipe: Prisma.RecipeGetPayload<{ select: typeof lightSelect }>;
    }>;
    if (source === 'history') {
      const recipes = await this.prisma.recipe.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: lightSelect,
      });
      rows = recipes.map((recipe) => ({ rowId: recipe.id, recipe }));
    } else {
      const saved = await this.prisma.savedRecipe.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: { id: true, recipe: { select: lightSelect } },
      });
      rows = saved.map((item) => ({ rowId: item.id, recipe: item.recipe }));
    }

    const availableTags = [
      ...new Set(rows.flatMap(({ recipe }) => recipeTagList(recipe.tags))),
    ].sort();

    // Pantry match is only needed for the match filter / sort.
    const needsMatch = (query.minMatch ?? 0) > 0 || sortBy === 'match';
    const matchPercent = new Map<string, number>();
    if (needsMatch) {
      const pantry = await this.prisma.pantryItem.findMany({
        where: { userId },
        include: { product: true },
      });
      const pantryNames = collectPantryNames(pantry);
      for (const { recipe } of rows) {
        const ingredients = Array.isArray(recipe.ingredients)
          ? (recipe.ingredients as Array<{ name: string }>)
          : [];
        matchPercent.set(recipe.id, computeMatch(ingredients, pantryNames).percent);
      }
    }

    let filtered = rows.filter(({ recipe }) => {
      if (query.category && recipe.category !== query.category) return false;
      if (query.tags?.length) {
        const tagList = recipeTagList(recipe.tags);
        if (!query.tags.some((tag) => tagList.includes(tag))) return false;
      }
      if (query.difficulty?.length && !query.difficulty.includes(recipe.difficulty ?? '')) {
        return false;
      }
      if (query.maxTime && totalMinutes(recipe) > query.maxTime) return false;
      if ((query.minMatch ?? 0) > 0 && (matchPercent.get(recipe.id) ?? 0) < query.minMatch!) {
        return false;
      }
      return true;
    });

    if (sortBy !== 'newest') {
      // Array.prototype.sort is stable, so ties keep the newest-first order.
      filtered = [...filtered].sort((a, b) => {
        switch (sortBy) {
          case 'match':
            return (matchPercent.get(b.recipe.id) ?? 0) - (matchPercent.get(a.recipe.id) ?? 0);
          case 'time':
            return totalMinutes(a.recipe) - totalMinutes(b.recipe);
          case 'difficulty':
            return difficultyRank(a.recipe.difficulty) - difficultyRank(b.recipe.difficulty);
          case 'name':
            return a.recipe.title.localeCompare(b.recipe.title);
          default:
            return 0;
        }
      });
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const page = Math.min(query.page ?? 1, totalPages);
    const pageIds = filtered.slice((page - 1) * limit, page * limit).map((row) => row.rowId);

    let data: unknown[];
    if (source === 'history') {
      const full = await this.prisma.recipe.findMany({ where: { id: { in: pageIds } } });
      const byId = new Map(full.map((recipe) => [recipe.id, recipe]));
      data = pageIds.map((id) => byId.get(id)).filter(Boolean);
    } else {
      const full = await this.prisma.savedRecipe.findMany({
        where: { id: { in: pageIds } },
        include: { recipe: true },
      });
      const byId = new Map(full.map((item) => [item.id, item]));
      data = pageIds.map((id) => byId.get(id)).filter(Boolean);
    }

    return { data, total, page, limit, totalPages, availableTags };
  }
}
