import 'reflect-metadata';
import { HttpException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The limit is read when the service module loads, so set it before the import.
vi.hoisted(() => {
  process.env.DAILY_GENERATION_LIMIT = '2';
});

import { RecipesService } from '../../src/recipes/recipes.service';

const USER = 'user-1';

interface FakeRecipe {
  id: string;
  userId: string;
  title: string;
  category: string | null;
  tags: unknown;
  difficulty: string | null;
  prepTimeMinutes: number | null;
  ingredients: Array<{ name: string }>;
  imageData?: string;
}

// Newest first, exactly like `orderBy: { createdAt: 'desc' }` would return them.
const RECIPES: FakeRecipe[] = [
  {
    id: 'r1',
    userId: USER,
    title: 'Zeta stew',
    category: 'dinner',
    tags: ['spicy'],
    difficulty: 'hard',
    prepTimeMinutes: 50,
    ingredients: [{ name: 'beef' }, { name: 'carrot' }],
  },
  {
    id: 'r2',
    userId: USER,
    title: 'Alpha salad',
    category: 'salad',
    tags: { diet: ['vegan'], time: 'under_15' },
    difficulty: 'easy',
    prepTimeMinutes: 10,
    ingredients: [{ name: 'lettuce' }, { name: 'tomato' }],
  },
  {
    id: 'r3',
    userId: USER,
    title: 'Mid soup',
    category: 'soup',
    tags: { diet: ['vegetarian'] },
    difficulty: 'medium',
    prepTimeMinutes: 30,
    ingredients: [{ name: 'carrot' }, { name: 'potato' }],
  },
  {
    id: 'r4',
    userId: USER,
    title: 'Nocat snack',
    category: null,
    tags: [],
    difficulty: null,
    prepTimeMinutes: 5,
    ingredients: [{ name: 'carrot' }],
  },
  {
    id: 'x1',
    userId: 'someone-else',
    title: 'Not mine',
    category: 'dinner',
    tags: ['secret'],
    difficulty: 'easy',
    prepTimeMinutes: 5,
    ingredients: [],
  },
];

function fakePrisma(options: { saved?: string[]; pantry?: string[] } = {}) {
  const saved = (options.saved ?? ['r1', 'r2', 'r3']).map((recipeId, index) => ({
    id: `s${index + 1}`,
    userId: USER,
    recipeId,
  }));
  const withRecipe = (s: (typeof saved)[number]) => ({
    ...s,
    recipe: RECIPES.find((r) => r.id === s.recipeId)!,
  });

  return {
    recipe: {
      findMany: vi.fn(async ({ where }) =>
        where.id?.in
          ? RECIPES.filter((r) => where.id.in.includes(r.id))
          : RECIPES.filter((r) => r.userId === where.userId),
      ),
      findFirst: vi.fn(),
    },
    savedRecipe: {
      findMany: vi.fn(async ({ where }) =>
        where.id?.in
          ? saved.filter((s) => where.id.in.includes(s.id)).map(withRecipe)
          : saved.filter((s) => s.userId === where.userId).map(withRecipe),
      ),
      upsert: vi.fn(async ({ create }) => ({ id: 's-new', ...create })),
      deleteMany: vi.fn(async () => ({ count: 1 })),
    },
    pantryItem: {
      findMany: vi.fn(async () =>
        (options.pantry ?? []).map((name) => ({ product: { name, aliases: [] } })),
      ),
    },
  };
}

const makeService = (prisma: unknown, gemini: unknown = {}, prefs: unknown = {}) =>
  new RecipesService(prisma as never, gemini as never, prefs as never);

const titles = (result: { data: unknown[] }) =>
  result.data.map(
    (row) =>
      (row as { title?: string; recipe?: { title: string } }).title ??
      (row as { recipe: { title: string } }).recipe.title,
  );

describe('RecipesService.getHistory', () => {
  let service: RecipesService;
  beforeEach(() => {
    service = makeService(fakePrisma());
  });

  it("returns only the user's recipes, newest first, with paging metadata", async () => {
    const result = await service.getHistory(USER, {});
    expect(titles(result)).toEqual(['Zeta stew', 'Alpha salad', 'Mid soup', 'Nocat snack']);
    expect(result).toMatchObject({ total: 4, page: 1, limit: 12, totalPages: 1 });
  });

  it('paginates and clamps a page past the end', async () => {
    const second = await service.getHistory(USER, { page: 2, limit: 3 });
    expect(titles(second)).toEqual(['Nocat snack']);
    expect(second).toMatchObject({ page: 2, totalPages: 2, total: 4 });

    const beyond = await service.getHistory(USER, { page: 99, limit: 3 });
    expect(beyond.page).toBe(2);
    expect(titles(beyond)).toEqual(['Nocat snack']);
  });

  it('filters by category', async () => {
    expect(titles(await service.getHistory(USER, { category: 'soup' }))).toEqual(['Mid soup']);
  });

  it('filters by tag in both the array and the object tag formats', async () => {
    expect(titles(await service.getHistory(USER, { tags: ['spicy'] }))).toEqual(['Zeta stew']);
    expect(titles(await service.getHistory(USER, { tags: ['vegan'] }))).toEqual(['Alpha salad']);
  });

  it('matches ANY of the selected tags', async () => {
    const result = await service.getHistory(USER, { tags: ['spicy', 'vegetarian'] });
    expect(titles(result)).toEqual(['Zeta stew', 'Mid soup']);
  });

  it('filters by difficulty and maximum time', async () => {
    expect(titles(await service.getHistory(USER, { difficulty: ['easy', 'medium'] }))).toEqual([
      'Alpha salad',
      'Mid soup',
    ]);
    expect(titles(await service.getHistory(USER, { maxTime: 10 }))).toEqual([
      'Alpha salad',
      'Nocat snack',
    ]);
  });

  it('counts cooking time in the time filter and sort', async () => {
    const prisma = fakePrisma();
    prisma.recipe.findMany.mockImplementation(async () => [
      { ...RECIPES[1], id: 'slow', title: 'Slow roast', prepTimeMinutes: 15, cookTimeMinutes: 90 },
      { ...RECIPES[1], id: 'quick', title: 'Quick eggs', prepTimeMinutes: 20, cookTimeMinutes: 5 },
    ]);
    const timed = makeService(prisma);

    const filtered = await timed.getHistory(USER, { maxTime: 30 });
    expect(filtered.total).toBe(1);

    await timed.getHistory(USER, { sortBy: 'time' });
    const pageIds = prisma.recipe.findMany.mock.calls.at(-1)![0].where.id.in;
    expect(pageIds).toEqual(['quick', 'slow']);
  });

  it('combines filters', async () => {
    const result = await service.getHistory(USER, {
      category: 'dinner',
      difficulty: ['hard'],
      maxTime: 60,
    });
    expect(titles(result)).toEqual(['Zeta stew']);
    expect(
      await service.getHistory(USER, { category: 'dinner', difficulty: ['easy'] }),
    ).toMatchObject({ total: 0, data: [] });
  });

  it('lists the available tags from the whole collection, regardless of filters', async () => {
    const result = await service.getHistory(USER, { category: 'soup' });
    expect(result.availableTags).toEqual(['spicy', 'under_15', 'vegan', 'vegetarian']);
  });

  it('sorts by name, time and difficulty (unknown difficulty last)', async () => {
    expect(titles(await service.getHistory(USER, { sortBy: 'name' }))).toEqual([
      'Alpha salad',
      'Mid soup',
      'Nocat snack',
      'Zeta stew',
    ]);
    expect(titles(await service.getHistory(USER, { sortBy: 'time' }))).toEqual([
      'Nocat snack',
      'Alpha salad',
      'Mid soup',
      'Zeta stew',
    ]);
    expect(titles(await service.getHistory(USER, { sortBy: 'difficulty' }))).toEqual([
      'Alpha salad',
      'Mid soup',
      'Zeta stew',
      'Nocat snack',
    ]);
  });

  it('sorts across ALL pages, not only the visible one', async () => {
    const page1 = await service.getHistory(USER, { sortBy: 'name', limit: 2, page: 1 });
    const page2 = await service.getHistory(USER, { sortBy: 'name', limit: 2, page: 2 });
    expect([...titles(page1), ...titles(page2)]).toEqual([
      'Alpha salad',
      'Mid soup',
      'Nocat snack',
      'Zeta stew',
    ]);
  });
});

describe('RecipesService pantry match', () => {
  // carrot + potato in the pantry: Mid soup 100%, Nocat snack 100%, Zeta 50%, Alpha 0%.
  const service = () => makeService(fakePrisma({ pantry: ['Carrot', 'Potatoes'] }));

  it('filters by minimum match percent', async () => {
    const result = await service().getHistory(USER, { minMatch: 100 });
    expect(titles(result)).toEqual(['Mid soup', 'Nocat snack']);
  });

  it('sorts by best match first, keeping newest-first on ties', async () => {
    const result = await service().getHistory(USER, { sortBy: 'match' });
    expect(titles(result)).toEqual(['Mid soup', 'Nocat snack', 'Zeta stew', 'Alpha salad']);
  });

  it('does not load the pantry when match is not needed', async () => {
    const prisma = fakePrisma();
    await makeService(prisma).getHistory(USER, { sortBy: 'name' });
    expect(prisma.pantryItem.findMany).not.toHaveBeenCalled();
  });
});

describe('RecipesService.getFavorites', () => {
  it('returns saved rows (with the recipe) and applies the same filters', async () => {
    const service = makeService(fakePrisma());
    const all = await service.getFavorites(USER, {});
    expect(all.data).toHaveLength(3);
    expect(all.limit).toBe(6);
    expect((all.data[0] as { recipe: { id: string } }).recipe.id).toBe('r1');

    expect(titles(await service.getFavorites(USER, { category: 'salad' }))).toEqual([
      'Alpha salad',
    ]);
    expect(
      titles(await service.getFavorites(USER, { tags: ['vegetarian'], sortBy: 'name' })),
    ).toEqual(['Mid soup']);
  });
});

describe('RecipesService.getFavoriteCategories', () => {
  it('groups by category, counts, caps at 6 and falls back to "snack"', async () => {
    const many = Array.from({ length: 8 }, (_, i) => ({
      id: `s${i}`,
      recipe: { id: `m${i}`, title: `Cake ${i}`, category: 'dessert' },
    }));
    const prisma = {
      savedRecipe: {
        findMany: vi.fn(async () => [
          ...many,
          { id: 'sn', recipe: { id: 'n1', title: 'No category', category: null } },
        ]),
      },
    };
    const { groups } = await makeService(prisma).getFavoriteCategories(USER);
    expect(groups.dessert.total).toBe(8);
    expect(groups.dessert.recipes).toHaveLength(6);
    expect(groups.snack.total).toBe(1);
  });
});

describe('RecipesService ownership and saved recipes', () => {
  it('findOne scopes the lookup to the user and 404s otherwise', async () => {
    const prisma = fakePrisma();
    prisma.recipe.findFirst.mockResolvedValueOnce(null);
    await expect(makeService(prisma).findOne('r1', 'intruder')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.recipe.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'r1',
        OR: [{ userId: 'intruder' }, { savedByUsers: { some: { userId: 'intruder' } } }],
      },
    });

    prisma.recipe.findFirst.mockResolvedValueOnce(RECIPES[0]);
    await expect(makeService(prisma).findOne('r1', USER)).resolves.toMatchObject({ id: 'r1' });
  });

  it('saveToFavorites refuses recipes the user does not own', async () => {
    const prisma = fakePrisma();
    prisma.recipe.findFirst.mockResolvedValueOnce(null);
    await expect(makeService(prisma).saveToFavorites(USER, 'x1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.recipe.findFirst).toHaveBeenCalledWith({ where: { id: 'x1', userId: USER } });
    expect(prisma.savedRecipe.upsert).not.toHaveBeenCalled();
  });

  it('saveToFavorites upserts, so saving twice is harmless', async () => {
    const prisma = fakePrisma();
    prisma.recipe.findFirst.mockResolvedValue(RECIPES[0]);
    await makeService(prisma).saveToFavorites(USER, 'r1');
    await makeService(prisma).saveToFavorites(USER, 'r1');
    expect(prisma.savedRecipe.upsert).toHaveBeenCalledTimes(2);
    expect(prisma.savedRecipe.upsert.mock.calls[0][0]).toMatchObject({
      where: { userId_recipeId: { userId: USER, recipeId: 'r1' } },
      update: {},
    });
  });

  it("removeFromFavorites deletes only the user's saved row and 404s when absent", async () => {
    const prisma = fakePrisma();
    await expect(makeService(prisma).removeFromFavorites(USER, 'r1')).resolves.toEqual({
      removed: true,
    });
    expect(prisma.savedRecipe.deleteMany).toHaveBeenCalledWith({
      where: { userId: USER, recipeId: 'r1' },
    });

    prisma.savedRecipe.deleteMany.mockResolvedValueOnce({ count: 0 });
    await expect(makeService(prisma).removeFromFavorites(USER, 'r1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('RecipesService.generate: preferences and daily limit', () => {
  const aiRecipe = (source: string) => ({
    title: `Dish ${source}`,
    description: 'd',
    ingredients: [{ name: 'egg', amount: 1, unit: 'pcs' }],
    instructions: [{ step: 1, title: 's', text: 't' }],
    prepTimeMinutes: 10,
    source,
  });

  // A tiny in-memory "users" table that understands the two conditional
  // updates the limit logic issues.
  function limitedPrisma(user: { dailyGenerations: number; lastGenDate: Date }) {
    return {
      user: {
        updateMany: vi.fn(async ({ data, where }) => {
          if (where.lastGenDate?.lt) {
            if (user.lastGenDate < where.lastGenDate.lt)
              Object.assign(user, {
                dailyGenerations: data.dailyGenerations,
                lastGenDate: data.lastGenDate,
              });
            else return { count: 0 };
            return { count: 1 };
          }
          if (where.dailyGenerations?.lt !== undefined) {
            if (user.dailyGenerations >= where.dailyGenerations.lt) return { count: 0 };
            user.dailyGenerations += data.dailyGenerations.increment;
            user.lastGenDate = data.lastGenDate;
            return { count: 1 };
          }
          if (where.dailyGenerations?.gt !== undefined) {
            if (user.dailyGenerations <= 0) return { count: 0 };
            user.dailyGenerations -= data.dailyGenerations.decrement;
            return { count: 1 };
          }
          return { count: 0 };
        }),
      },
      recipe: { create: vi.fn(async ({ data }) => ({ id: `id-${data.title}`, ...data })) },
      $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
    };
  }

  const prefs = {
    getOrCreate: vi.fn(async () => ({
      allergens: [],
      excludedIngredients: [],
      cuisinePreferences: [],
    })),
  };
  const dto = { ingredients: ['egg'], dietType: 'balanced' };

  it('allows generations up to the limit, then answers 429', async () => {
    const user = { dailyGenerations: 0, lastGenDate: new Date() };
    const gemini = { generateRecipe: vi.fn(async () => [aiRecipe('groq')]) };
    const service = makeService(limitedPrisma(user), gemini, prefs);

    await service.generate(dto as never, USER);
    await service.generate(dto as never, USER);
    expect(user.dailyGenerations).toBe(2);

    const error = await service.generate(dto as never, USER).catch((e) => e);
    expect(error).toBeInstanceOf(HttpException);
    expect((error as HttpException).getStatus()).toBe(429);
    expect(gemini.generateRecipe).toHaveBeenCalledTimes(2); // the blocked call never reached the AI
  });

  it('resets the counter on a new day', async () => {
    const yesterday = new Date(Date.now() - 30 * 3600 * 1000);
    const user = { dailyGenerations: 2, lastGenDate: yesterday };
    const gemini = { generateRecipe: vi.fn(async () => [aiRecipe('groq')]) };
    await makeService(limitedPrisma(user), gemini, prefs).generate(dto as never, USER);
    expect(user.dailyGenerations).toBe(1);
  });

  it('gives the generation back when the AI call throws', async () => {
    const user = { dailyGenerations: 0, lastGenDate: new Date() };
    const gemini = {
      generateRecipe: vi.fn(async () => {
        throw new Error('boom');
      }),
    };
    await expect(
      makeService(limitedPrisma(user), gemini, prefs).generate(dto as never, USER),
    ).rejects.toThrow('boom');
    expect(user.dailyGenerations).toBe(0);
  });

  it('does not spend the limit when every recipe came from the offline fallback', async () => {
    const user = { dailyGenerations: 0, lastGenDate: new Date() };
    const gemini = {
      generateRecipe: vi.fn(async () => [aiRecipe('fallback'), aiRecipe('fallback')]),
    };
    await makeService(limitedPrisma(user), gemini, prefs).generate(dto as never, USER);
    expect(user.dailyGenerations).toBe(0);
  });

  it('spends the limit when at least one recipe came from an AI provider', async () => {
    const user = { dailyGenerations: 0, lastGenDate: new Date() };
    const gemini = { generateRecipe: vi.fn(async () => [aiRecipe('groq'), aiRecipe('fallback')]) };
    await makeService(limitedPrisma(user), gemini, prefs).generate(dto as never, USER);
    expect(user.dailyGenerations).toBe(1);
  });

  it('merges saved preferences: request wins, allergens are always added', async () => {
    const user = { dailyGenerations: 0, lastGenDate: new Date() };
    const gemini = { generateRecipe: vi.fn(async () => [aiRecipe('groq')]) };
    const richPrefs = {
      getOrCreate: vi.fn(async () => ({
        dietType: 'vegan',
        allergens: ['lactose', 'nuts'],
        excludedIngredients: ['cilantro'],
        cuisinePreferences: ['italian', 'polish'],
      })),
    };
    await makeService(limitedPrisma(user), gemini, richPrefs).generate(
      { ...dto, dietType: 'keto', excludeIngredients: ['mushroom'] } as never,
      USER,
    );
    const sent = (gemini.generateRecipe.mock.calls[0] as unknown[])[0] as Record<string, unknown>;
    expect(sent.dietType).toBe('keto'); // request beats preference
    expect(sent.cuisine).toBe('italian'); // preference fills the gap
    expect(sent.excludeIngredients).toEqual(['mushroom', 'dairy', 'nuts']); // allergens always, lactose -> dairy
  });
});
