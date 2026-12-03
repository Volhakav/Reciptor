import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { GenerateRecipeDto } from '../recipes/dto/generate-recipe.dto';

@Injectable()
export class GeminiService {
  private ai?: GoogleGenAI;

  constructor() {
    this.initClient();
  }

  private initClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey.trim().length > 0) {
      try {
        this.ai = new GoogleGenAI({ apiKey });
      } catch (err) {
        console.warn('[GeminiService] Failed to initialize GoogleGenAI client:', err);
      }
    } else {
      console.warn('[GeminiService] GEMINI_API_KEY is not configured. Smart fallback mode active.');
    }
  }

  async generateRecipe(dto: GenerateRecipeDto): Promise<any[]> {
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    let recipes: any[] = [];
    let source = 'fallback';

    // 1. Try Groq (free, fast, stable) first.
    if (groqKey && groqKey.trim().length > 0) {
      const result = await this.tryGenerateWithRetry(
        () => this.generateWithGroq(dto, groqKey),
        'Groq',
        dto,
      );
      if (result) {
        recipes = this.normalizeRecipes(result);
        if (recipes.length > 0) source = 'groq';
      }
    }

    // 2. Fall back to Gemini if Groq failed or is not configured.
    if (recipes.length === 0 && geminiKey && geminiKey.trim().length > 0) {
      if (!this.ai) this.initClient();
      if (this.ai) {
        const result = await this.tryGenerateWithRetry(
          () => this.generateWithGemini(dto),
          'Gemini',
          dto,
        );
        if (result) {
          recipes = this.normalizeRecipes(result);
          if (recipes.length > 0) source = 'gemini';
        }
      }
    }

    // 3. Final fallback: deterministic smart culinary generator (offline).
    if (recipes.length === 0) {
      recipes = [this.buildFallbackRecipe(dto)];
      source = 'fallback';
    }

    // Limit to 3 recipes.
    recipes = recipes.slice(0, 3);

    // Attach source, image, and pantry tags to each.
    for (const recipe of recipes) {
      recipe.source = source;
      recipe.imageData = await this.buildDishImage(recipe, dto);
      this.tagPantryIngredients(recipe, dto.ingredients);
    }

    return recipes;
  }

  /** Normalizes AI response into an array of recipes. */
  private normalizeRecipes(result: any): any[] {
    if (!result) return [];
    if (Array.isArray(result.recipes)) {
      return result.recipes.filter((r: any) => r && r.title);
    }
    if (result.title) {
      return [result];
    }
    if (Array.isArray(result)) {
      return result.filter((r: any) => r && r.title);
    }
    return [];
  }

  private validateRecipe(recipe: any, dto: GenerateRecipeDto): void {
    if (!recipe || typeof recipe !== 'object') throw new Error('Recipe is not an object');
    if (!recipe.title || typeof recipe.title !== 'string') throw new Error('Missing title');
    if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0)
      throw new Error('Missing ingredients');
    if (!Array.isArray(recipe.instructions) || recipe.instructions.length < 2)
      throw new Error('Missing instructions');
    if (typeof recipe.calories !== 'number' || recipe.calories <= 0)
      throw new Error('Invalid calories');
    if (typeof recipe.prepTimeMinutes !== 'number' || recipe.prepTimeMinutes <= 0)
      throw new Error('Invalid prepTimeMinutes');
    if (dto.maxTimeMinutes && recipe.prepTimeMinutes > dto.maxTimeMinutes) {
      recipe.prepTimeMinutes = dto.maxTimeMinutes;
    }
    if (!Array.isArray(recipe.unusedIngredients)) recipe.unusedIngredients = [];
    if (!recipe.tags || typeof recipe.tags !== 'object' || Array.isArray(recipe.tags)) {
      recipe.tags = {
        diet: [],
        time: 'under_30',
        difficulty: recipe.difficulty || 'easy',
        cuisine: recipe.cuisine || 'other',
        occasion: 'everyday',
        season: 'all',
      };
    }
    if (!Array.isArray(recipe.tags.diet)) recipe.tags.diet = [];
    if (!recipe.tags.time) recipe.tags.time = 'under_30';
    if (!recipe.tags.difficulty) recipe.tags.difficulty = recipe.difficulty || 'easy';
    if (!recipe.tags.cuisine) recipe.tags.cuisine = recipe.cuisine || 'other';
    if (!recipe.tags.occasion) recipe.tags.occasion = 'everyday';
    if (!recipe.tags.season) recipe.tags.season = 'all';
    const validCategories = [
      'breakfast',
      'appetizer',
      'soup',
      'salad',
      'main_meat',
      'main_fish',
      'main_vegan',
      'pasta',
      'side',
      'sauce',
      'bread',
      'dessert',
      'drink',
      'kids',
      'preserves',
      'snack',
    ];
    if (!validCategories.includes(recipe.category)) recipe.category = dto.category || 'main_meat';
    if (!recipe.difficulty || !['easy', 'medium', 'hard'].includes(recipe.difficulty))
      if (!recipe.difficulty || !['easy', 'medium', 'hard'].includes(recipe.difficulty))
        recipe.difficulty = 'easy';

    const validCuisines = [
      'polish',
      'italian',
      'asian',
      'mexican',
      'french',
      'indian',
      'mediterranean',
      'american',
      'other',
    ];
    if (!validCuisines.includes(recipe.cuisine)) recipe.cuisine = dto.cuisine || 'other';

    if (
      recipe.cookTimeMinutes !== undefined &&
      (typeof recipe.cookTimeMinutes !== 'number' || recipe.cookTimeMinutes < 0)
    )
      recipe.cookTimeMinutes = null;
    if (
      recipe.totalTimeMinutes !== undefined &&
      (typeof recipe.totalTimeMinutes !== 'number' || recipe.totalTimeMinutes < 0)
    )
      recipe.totalTimeMinutes = null;
    if (!recipe.servings) recipe.servings = dto.servings || 1;
    if (!recipe.description) recipe.description = '';
  }

  private async tryGenerateWithRetry(
    fn: () => Promise<any>,
    label: string,
    dto: GenerateRecipeDto,
  ): Promise<any> {
    const MAX_RETRIES = 3;
    const DELAYS = [1000, 2000, 4000];
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const result = await fn();
        if (result && typeof result === 'object') {
          // Accept either { recipes: [...] } or a single recipe { title: ... }
          const hasRecipes = Array.isArray(result.recipes) && result.recipes.length > 0;
          const hasTitle = !!result.title;
          if (hasRecipes || hasTitle) {
            // Validate each recipe.
            const toValidate = hasRecipes ? result.recipes : [result];
            for (const r of toValidate) this.validateRecipe(r, dto);
            return result;
          }
        }
      } catch (error) {
        const isRateLimit =
          error?.message?.includes('429') ||
          error?.message?.includes('rate_limit') ||
          error?.message?.includes('Too Many Requests');
        console.warn(
          `[GeminiService] ${label} attempt ${attempt + 1}/${MAX_RETRIES} failed:`,
          error?.message || error,
        );
        if (isRateLimit && attempt < MAX_RETRIES - 1) {
          // Wait longer for rate limit reset.
          await new Promise((resolve) => setTimeout(resolve, 5000));
          continue;
        }
      }
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((resolve) => setTimeout(resolve, DELAYS[attempt]));
      }
    }
    return null;
  }

  private buildPrompt(dto: GenerateRecipeDto): string {
    const lines: string[] = [];
    lines.push('You are a professional chef and nutritionist.');
    lines.push(
      `Generate a creative, delicious, and healthy recipe using these available ingredients: ${dto.ingredients.join(', ')}.`,
    );

    if (dto.category) lines.push(`Category: ${dto.category}.`);
    lines.push(
      `Target diet type: ${dto.dietType} (e.g. weight_loss for lower calories/carbs, weight_gain for higher protein/calories, keto for low carb).`,
    );
    if (dto.cuisine) lines.push(`Cuisine style: ${dto.cuisine}.`);
    if (dto.maxTimeMinutes) lines.push(`Maximum preparation time: ${dto.maxTimeMinutes} minutes.`);
    if (dto.excludeIngredients && dto.excludeIngredients.length > 0) {
      lines.push(
        `Do NOT use these ingredients (allergies/restrictions): ${dto.excludeIngredients.join(', ')}.`,
      );
    }
    lines.push(`Number of servings: ${dto.servings || 1}.`);

    lines.push('');
    lines.push('Return the output STRICTLY in valid JSON format matching this exact schema:');
    lines.push(
      JSON.stringify(
        {
          recipes: [
            {
              title: 'Recipe Name',
              description: 'Short appetizing description of the dish',
              category: dto.category || 'dinner',
              cuisine: dto.cuisine || 'international',
              dietType: dto.dietType,
              prepTimeMinutes: 25,
              cookTimeMinutes: 15,
              totalTimeMinutes: 40,
              servings: dto.servings || 1,
              calories: 450,
              proteins: 35,
              fats: 12,
              carbs: 40,
              difficulty: 'easy|medium|hard',
              ingredients: [{ name: 'Ingredient Name', amount: 200, unit: 'g' }],
              unusedIngredients: ['ingredient not used'],
              instructions: [
                { step: 1, title: 'Step Title', text: 'Step detailed instructions...' },
              ],
              tags: {
                diet: ['vegetarian', 'vegan', 'gluten_free', 'lactose_free'],
                time: 'under_15|under_30|under_60|over_60',
                difficulty: 'easy|medium|hard',
                cuisine: 'polish|italian|asian|mexican|french|indian|mediterranean|american|other',
                occasion: 'quick_dinner|party|holiday|weekend|everyday',
                season: 'spring|summer|autumn|winter|all',
              },
            },
          ],
        },
        null,
        2,
      ),
    );

    lines.push('');
    lines.push('RULES:');
    lines.push(
      '- Generate exactly 3 different recipes. Each should be a different cuisine or cooking style.',
    );
    lines.push('- Each recipe must have unique, specific instructions (not generic).');
    lines.push('- Do not repeat the same recipe with minor variations.');
    lines.push(
      '- Every ingredient mentioned in instructions MUST appear in the ingredients list with an amount and unit.',
    );
    lines.push('- Do not reference any ingredient not listed in ingredients.');
    lines.push('- If you need oil, salt, pepper, or spices, include them in ingredients.');
    lines.push(
      '- unusedIngredients: list input ingredients you did NOT use (empty array if all used).',
    );
    lines.push(
      '- Make instructions specific and varied: include times, temperatures, and techniques.',
      '- difficulty: easy (≤30 min, simple techniques), medium (30-60 min), hard (>60 min or advanced techniques).',
      '- category MUST be one of: breakfast, appetizer, soup, salad, main_meat, main_fish, main_vegan, pasta, side, sauce, bread, dessert, drink, kids, preserves, snack.',
      '- cuisine MUST be one of: polish, italian, asian, mexican, french, indian, mediterranean, american, other.',
      '- tags MUST use only the listed enum values for each dimension (diet, time, difficulty, cuisine, occasion, season).',
      '- tags.time: choose based on prepTimeMinutes (under_15 if ≤15, under_30 if ≤30, under_60 if ≤60, over_60 if >60).',
      '- tags.difficulty must match the difficulty field.',
      '- tags.cuisine must match the cuisine field.',
      '- tags.diet: list applicable diets (vegetarian, vegan, gluten_free, lactose_free) or empty array.',
    );
    lines.push(
      '- Do not use generic steps like "Prep Ingredients" / "Cook & Season" / "Plate & Serve".',
    );
    lines.push(
      '- difficulty: easy (≤30 min, ≤5 ingredients), medium (30-60 min), hard (>60 min or advanced techniques).',
      '- totalTimeMinutes: suma czasu przygotowania i gotowania (maksymalnie 480).',
      '- cookTimeMinutes: sam czas gotowania/pieczenia (bez przygotowania).',
      '- servings: liczba porcji.',
    );
    lines.push('- Keep prepTimeMinutes <= ' + (dto.maxTimeMinutes || 120) + '.');

    return lines.join('\\n');
  }

  private async generateWithGroq(dto: GenerateRecipeDto, apiKey: string): Promise<any> {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [{ role: 'user', content: this.buildPrompt(dto) }],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq HTTP ${response.status}: ${await response.text()}`);
    }

    const data: any = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('Groq returned empty content');
    return JSON.parse(content);
  }

  private async generateWithGemini(dto: GenerateRecipeDto): Promise<any> {
    const response = await this.ai!.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: this.buildPrompt(dto),
      config: {
        responseMimeType: 'application/json',
      },
    });

    const jsonText = response.text || '{}';
    return JSON.parse(jsonText);
  }

  private buildFallbackRecipe(dto: GenerateRecipeDto): any {
    const mainIngredient = dto.ingredients[0] || 'Fresh Ingredients';
    const dietLabel =
      dto.dietType === 'weight_loss'
        ? 'Fit & Light'
        : dto.dietType === 'keto'
          ? 'Keto Delight'
          : 'Chef Special';

    return {
      title: `${dietLabel} ${mainIngredient.charAt(0).toUpperCase() + mainIngredient.slice(1)} Bowl`,
      description: `A delicate, nourishing home dish crafted with ${dto.ingredients.join(', ')} tailored for ${dto.dietType.replace('_', ' ')}.`,
      prepTimeMinutes: 20,
      difficulty: 'easy',
      calories: dto.dietType === 'weight_loss' ? 380 : 520,
      proteins: 32,
      fats: 14,
      carbs: dto.dietType === 'keto' ? 8 : 42,
      ingredients: dto.ingredients.map((ing) => ({
        name: ing.charAt(0).toUpperCase() + ing.slice(1),
        amount: Math.floor(Math.random() * 150) + 50,
        unit: 'g',
      })),
      instructions: [
        {
          step: 1,
          title: 'Prep Ingredients',
          text: `Wash and chop ${dto.ingredients.join(', ')} into bite-sized pieces.`,
        },
        {
          step: 2,
          title: 'Cook & Season',
          text: `Heat a pan over medium heat with a drop of olive oil. Sauté ${mainIngredient} for 5-7 minutes until golden brown.`,
        },
        {
          step: 3,
          title: 'Plate & Serve',
          text: `Assemble all ingredients together into a warm serving bowl. Garnish with fresh herbs and serve immediately!`,
        },
      ],
    };
  }

  private readonly PANTRY_STAPLES = new Set([
    'salt',
    'pepper',
    'black pepper',
    'water',
    'oil',
    'olive oil',
    'vegetable oil',
    'vinegar',
    'butter',
    'sugar',
    'flour',
  ]);

  private normalizeIngredientName(name: string): string {
    return String(name || '')
      .toLowerCase()
      .trim()
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/(e?s)$/i, '')
      .trim();
  }

  private tagPantryIngredients(recipe: any, input: string[]): void {
    if (!Array.isArray(recipe?.ingredients)) return;

    const inputSet = new Set(
      (input || []).map((i) => this.normalizeIngredientName(i)).filter(Boolean),
    );

    recipe.ingredients = recipe.ingredients.map((ing: any) => {
      const norm = this.normalizeIngredientName(String(ing?.name || ''));

      if (this.PANTRY_STAPLES.has(norm)) {
        return { ...ing, inPantry: true };
      }

      let inPantry = inputSet.has(norm);
      if (!inPantry) {
        for (const userInput of inputSet) {
          if (userInput && (norm.includes(userInput) || userInput.includes(norm))) {
            inPantry = true;
            break;
          }
        }
      }

      return { ...ing, inPantry };
    });
  }

  /**
   * Builds a ready-to-use `data:` URL with a picture of a dish.
   * Tries to download a real food photo from TheMealDB (free, no API key),
   * and falls back to a locally generated SVG illustration when the network is unavailable.
   */
  private async buildDishImage(recipe: any, dto: GenerateRecipeDto): Promise<string> {
    // Cap total image-download time so a slow/unresponsive photo API never
    // blocks recipe generation for too long (fall back to local SVG instead).
    const IMAGE_TIMEOUT_MS = 8000;
    try {
      const photo = await Promise.race<string | null>([
        this.fetchDishPhoto(recipe, dto),
        new Promise<string | null>((resolve) => setTimeout(() => resolve(null), IMAGE_TIMEOUT_MS)),
      ]);
      if (photo) return photo;
    } catch {
      // ignore and fall back
    }
    return this.buildLocalIllustration(recipe);
  }

  /** Looks up a matching meal photo. Tries Pexels, then Unsplash, then TheMealDB (validated). */
  private async fetchDishPhoto(recipe: any, dto: GenerateRecipeDto): Promise<string | null> {
    const title = String(recipe?.title || '').trim();

    // 1. Try Pexels (better matching, requires free API key).
    const pexelsKey = process.env.PEXELS_API_KEY;
    if (pexelsKey && pexelsKey.trim().length > 0) {
      const photo = await this.fetchPexelsPhoto(recipe, pexelsKey);
      if (photo) return photo;
    }

    // 2. Try Unsplash (requires free API key).
    const unsplashKey = process.env.UNSPLASH_API_KEY;
    if (unsplashKey && unsplashKey.trim().length > 0) {
      const photo = await this.fetchUnsplashPhoto(recipe, unsplashKey);
      if (photo) return photo;
    }

    // 3. Fall back to TheMealDB (free, no key) - try each title word.
    const titleWords = title
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(
        (w) => w.length > 2 && !['with', 'and', 'the', 'for', 'easy', 'quick', 'mini'].includes(w),
      );

    // Collect all meals from title searches, then pick best match.
    const allMeals: any[] = [];
    for (const word of titleWords) {
      try {
        const meals = await this.mealDbSearch(word);
        if (meals) allMeals.push(...meals);
      } catch {
        // ignore
      }
    }
    // Deduplicate by idMeal.
    const seen = new Set<string>();
    const uniqueMeals = allMeals.filter((m) => {
      const id = String(m?.idMeal || '');
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });

    const bestTitleMatch = this.findBestMealMatch(uniqueMeals, title, 1);
    if (bestTitleMatch?.strMealThumb) {
      const dataUrl = await this.downloadAsDataUrl(bestTitleMatch.strMealThumb);
      if (dataUrl) return dataUrl;
    }

    // 3b. Search by ingredients (stricter: require >= 2 matching words).
    const queries = this.buildPhotoQueries(recipe, dto);
    for (const query of queries) {
      try {
        const meals = await this.mealDbRequest(query, 4000);
        if (!meals || meals.length === 0) continue;

        const best = this.findBestMealMatch(meals, title, 2);
        if (!best?.strMealThumb) continue;

        const dataUrl = await this.downloadAsDataUrl(best.strMealThumb);
        if (dataUrl) return dataUrl;
      } catch {
        // ignore and try the next query
      }
    }

    return null;
  }

  /** Searches Pexels for a food photo matching the dish title. */
  private async fetchPexelsPhoto(recipe: any, apiKey: string): Promise<string | null> {
    const title = String(recipe?.title || '').trim();
    if (!title) return null;

    const query = encodeURIComponent(`${title} food dish`);
    const url = `https://api.pexels.com/v1/search?query=${query}&per_page=3&orientation=landscape`;

    try {
      const response = await this.httpGetWithAuth(url, apiKey, 6000);
      if (!response.ok) return null;

      const json: any = await response.json();
      const photos: any[] = Array.isArray(json?.photos) ? json.photos : [];
      if (photos.length === 0) return null;

      const index = Math.abs(this.hash(title)) % photos.length;
      const photo = photos[index];
      const imageUrl: string | undefined =
        photo?.src?.large || photo?.src?.medium || photo?.src?.original;
      if (!imageUrl) return null;

      return await this.downloadAsDataUrl(imageUrl);
    } catch {
      return null;
    }
  }

  /** Searches Unsplash for a food photo matching the dish title. */
  private async fetchUnsplashPhoto(recipe: any, apiKey: string): Promise<string | null> {
    const title = String(recipe?.title || '').trim();
    if (!title) return null;

    const query = encodeURIComponent(`${title} food dish`);
    const url = `https://api.unsplash.com/search/photos?query=${query}&per_page=3&orientation=landscape&content_filter=high`;

    try {
      const response = await this.httpGetWithAuthUnsplash(url, apiKey, 6000);
      if (!response.ok) return null;

      const json: any = await response.json();
      const results: any[] = Array.isArray(json?.results) ? json.results : [];
      if (results.length === 0) return null;

      const index = Math.abs(this.hash(title)) % results.length;
      const photo = results[index];
      const imageUrl: string | undefined =
        photo?.urls?.regular || photo?.urls?.small || photo?.urls?.full;
      if (!imageUrl) return null;

      return await this.downloadAsDataUrl(imageUrl);
    } catch {
      return null;
    }
  }

  /** HTTP GET with Authorization: Client-ID (for Unsplash). */
  private async httpGetWithAuthUnsplash(
    url: string,
    apiKey: string,
    timeoutMs: number,
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Reciptor/1.0',
          Authorization: `Client-ID ${apiKey}`,
        },
      });
    } finally {
      clearTimeout(timer);
    }
  }

  /** Finds the best matching meal from TheMealDB results by name similarity. */
  private findBestMealMatch(meals: any[], title: string, minScore = 2): any | null {
    if (!meals || meals.length === 0) return null;
    const titleWords = title
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);

    if (titleWords.length === 0) return meals[0];

    // If title has few words, lower the threshold.
    const threshold = titleWords.length <= 2 ? 1 : minScore;

    let best: any = null;
    let bestScore = 0;
    for (const meal of meals) {
      const mealName = String(meal?.strMeal || '').toLowerCase();
      let score = 0;
      for (const w of titleWords) {
        if (mealName.includes(w)) score += w.length;
      }
      if (score > bestScore) {
        bestScore = score;
        best = meal;
      }
    }

    // Only accept if score meets threshold (avoid random picks).
    return bestScore >= threshold ? best : null;
  }

  /** HTTP GET with Authorization header (for Pexels). */
  private async httpGetWithAuth(url: string, apiKey: string, timeoutMs: number): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Reciptor/1.0',
          Authorization: apiKey,
        },
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async mealDbSearch(query: string): Promise<any[]> {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
    const response = await this.httpGet(url, 4000);
    if (!response.ok) return [];
    const json: any = await response.json();
    return Array.isArray(json?.meals) ? json.meals : [];
  }

  private buildPhotoQueries(recipe: any, dto: GenerateRecipeDto): string[] {
    const queries: string[] = [];

    const ingredients: string[] = Array.isArray(recipe.ingredients)
      ? recipe.ingredients.map((i: any) => String(i?.name || ''))
      : [];
    const all = [...ingredients, ...(dto.ingredients || [])];

    const seen = new Set<string>();
    for (const raw of all) {
      const name = raw.toLowerCase().trim();
      if (!name) continue;
      // Use the main word of an ingredient ("chicken breast" -> "chicken").
      const main = name.split(/[\s,]+/)[0].replace(/[^a-z]/g, '');
      if (!main || seen.has(main)) continue;
      seen.add(main);
      queries.push(`filter.php?i=${encodeURIComponent(main)}`);
    }

    // Also try the dish title itself (TheMealDB search works on partial names).
    const titleWords = String(recipe.title || '')
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !['with', 'and', 'bowl', 'easy', 'quick'].includes(w));
    if (titleWords.length > 0) {
      queries.push(`search.php?s=${encodeURIComponent(titleWords[0])}`);
    }

    return queries;
  }

  private async mealDbRequest(query: string, timeoutMs = 4000): Promise<any[]> {
    const url = `https://www.themealdb.com/api/json/v1/1/${query}`;
    const response = await this.httpGet(url, timeoutMs);
    if (!response.ok) return [];
    const json: any = await response.json();
    return Array.isArray(json?.meals) ? json.meals : [];
  }

  private async downloadAsDataUrl(url: string): Promise<string | null> {
    const response = await this.httpGet(url, 5000);
    if (!response.ok) return null;

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) return null;

    const buffer = Buffer.from(await response.arrayBuffer());
    // Keep the payload sane (avoid storing huge images in the database).
    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) return null;

    return `data:${contentType.split(';')[0]};base64,${buffer.toString('base64')}`;
  }

  private async httpGet(url: string, timeoutMs: number): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Reciptor/1.0' },
      });
    } finally {
      clearTimeout(timer);
    }
  }

  /** Offline fallback: a self-contained SVG illustration, no network required. */
  private buildLocalIllustration(recipe: any): string {
    const title = String(recipe?.title || 'Homemade Dish');
    const escaped = title
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    const accents = [
      ['#C1502E', '#E8A87C'],
      ['#3D4A2C', '#9CAF88'],
      ['#8A6B3F', '#D9C3A0'],
    ];
    const palette = accents[Math.abs(this.hash(title)) % accents.length];

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF7ED"/>
          <stop offset="100%" stop-color="#F4EFE3"/>
        </linearGradient>
        <radialGradient id="plate" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#EDE4D3"/>
        </radialGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)"/>
      <circle cx="400" cy="215" r="150" fill="url(#plate)" stroke="#D8CFB8" stroke-width="4"/>
      <circle cx="400" cy="215" r="112" fill="none" stroke="#E3DCC8" stroke-width="3"/>
      <ellipse cx="365" cy="205" rx="62" ry="44" fill="${palette[0]}" opacity="0.9"/>
      <ellipse cx="440" cy="235" rx="54" ry="38" fill="${palette[1]}" opacity="0.95"/>
      <circle cx="415" cy="180" r="22" fill="#E0B04A" opacity="0.9"/>
      <circle cx="352" cy="250" r="16" fill="#7C9A5B" opacity="0.9"/>
      <circle cx="470" cy="188" r="13" fill="#7C9A5B" opacity="0.9"/>
      <text x="400" y="405" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#2B2E23">${escaped}</text>
      <text x="400" y="440" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="15" letter-spacing="3" fill="#8A6B3F">RECIPTOR AI</text>
    </svg>`;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  private hash(value: string): number {
    let h = 0;
    for (let i = 0; i < value.length; i++) {
      h = (h << 5) - h + value.charCodeAt(i);
      h |= 0;
    }
    return h;
  }
}
