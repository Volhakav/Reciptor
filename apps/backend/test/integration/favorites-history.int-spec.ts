import { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, prisma, registerUser, resetDatabase } from '../helpers/app';

type Seed = {
  title: string;
  category: string | null;
  tags: unknown;
  difficulty: string | null;
  prep: number;
  ingredients: string[];
  minutesAgo: number;
};

const SEEDS: Seed[] = [
  {
    title: 'Zeta stew',
    category: 'dinner',
    tags: ['spicy'],
    difficulty: 'hard',
    prep: 50,
    ingredients: ['beef', 'carrot'],
    minutesAgo: 1,
  },
  {
    title: 'Alpha salad',
    category: 'salad',
    tags: { diet: ['vegan'], time: 'under_15' },
    difficulty: 'easy',
    prep: 10,
    ingredients: ['lettuce', 'tomato'],
    minutesAgo: 2,
  },
  {
    title: 'Mid soup',
    category: 'soup',
    tags: { diet: ['vegetarian'] },
    difficulty: 'medium',
    prep: 30,
    ingredients: ['carrot', 'potato'],
    minutesAgo: 3,
  },
  {
    title: 'Nocat snack',
    category: null,
    tags: [],
    difficulty: null,
    prep: 5,
    ingredients: ['carrot'],
    minutesAgo: 4,
  },
];

describe('Favorites, history and filtering (real database)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });
  beforeEach(resetDatabase);

  async function seedFor(userId: string, seeds: Seed[] = SEEDS) {
    const created = [];
    for (const seed of seeds) {
      created.push(
        await prisma.recipe.create({
          data: {
            userId,
            title: seed.title,
            dietType: 'balanced',
            category: seed.category,
            tags: seed.tags as never,
            difficulty: seed.difficulty,
            prepTimeMinutes: seed.prep,
            calories: 400,
            proteins: 20,
            fats: 10,
            carbs: 30,
            servings: 2,
            ingredients: seed.ingredients.map((name) => ({ name, amount: 1, unit: 'pcs' })),
            instructions: [],
            createdAt: new Date(Date.now() - seed.minutesAgo * 60_000),
          },
        }),
      );
    }
    return created;
  }

  const titles = (body: { data: Array<{ title?: string; recipe?: { title: string } }> }) =>
    body.data.map((row) => row.title ?? row.recipe!.title);

  describe('history', () => {
    it('returns newest first with paging metadata', async () => {
      const { agent, user } = await registerUser(app);
      await seedFor(user.id);

      const { body } = await agent.get('/recipes/history');
      expect(titles(body)).toEqual(['Zeta stew', 'Alpha salad', 'Mid soup', 'Nocat snack']);
      expect(body).toMatchObject({ total: 4, page: 1, limit: 12, totalPages: 1 });
    });

    it('filters by category, tag, difficulty and time', async () => {
      const { agent, user } = await registerUser(app);
      await seedFor(user.id);

      expect(titles((await agent.get('/recipes/history?category=soup')).body)).toEqual([
        'Mid soup',
      ]);
      expect(titles((await agent.get('/recipes/history?tags=vegan')).body)).toEqual([
        'Alpha salad',
      ]);
      expect(titles((await agent.get('/recipes/history?tags=spicy,vegetarian')).body)).toEqual([
        'Zeta stew',
        'Mid soup',
      ]);
      expect(titles((await agent.get('/recipes/history?difficulty=easy,medium')).body)).toEqual([
        'Alpha salad',
        'Mid soup',
      ]);
      expect(titles((await agent.get('/recipes/history?maxTime=10')).body)).toEqual([
        'Alpha salad',
        'Nocat snack',
      ]);
    });

    it('filters and sorts across the whole collection, page by page', async () => {
      const { agent, user } = await registerUser(app);
      await seedFor(user.id);

      const page1 = (await agent.get('/recipes/history?sortBy=name&limit=2&page=1')).body;
      const page2 = (await agent.get('/recipes/history?sortBy=name&limit=2&page=2')).body;
      expect([...titles(page1), ...titles(page2)]).toEqual([
        'Alpha salad',
        'Mid soup',
        'Nocat snack',
        'Zeta stew',
      ]);
      expect(page1.totalPages).toBe(2);
    });

    it('lists the tags available in the collection', async () => {
      const { agent, user } = await registerUser(app);
      await seedFor(user.id);
      const { body } = await agent.get('/recipes/history?category=soup');
      expect(body.availableTags).toEqual(['spicy', 'under_15', 'vegan', 'vegetarian']);
    });

    it('uses the pantry for "best match" sorting and the minimum-match filter', async () => {
      const { agent, user } = await registerUser(app);
      await seedFor(user.id);
      for (const name of ['carrot', 'potato']) {
        const { body: product } = await agent.post('/products').send({ name });
        await agent.post('/pantry').send({ productId: product.id });
      }

      expect(titles((await agent.get('/recipes/history?sortBy=match')).body)).toEqual([
        'Mid soup',
        'Nocat snack',
        'Zeta stew',
        'Alpha salad',
      ]);
      expect(titles((await agent.get('/recipes/history?minMatch=100')).body)).toEqual([
        'Mid soup',
        'Nocat snack',
      ]);
    });

    it('rejects invalid query parameters with 400 and tolerates empty ones', async () => {
      const { agent } = await registerUser(app);
      for (const query of [
        'page=-5',
        'page=0',
        'limit=51',
        'limit=abc',
        'sortBy=hack',
        'minMatch=101',
      ]) {
        expect((await agent.get(`/recipes/history?${query}`)).status, query).toBe(400);
      }
      expect((await agent.get('/recipes/history?maxTime=&category=&sortBy=')).status).toBe(200);
    });

    it("never shows another user's recipes", async () => {
      const a = await registerUser(app);
      const b = await registerUser(app);
      await seedFor(a.user.id);
      expect((await b.agent.get('/recipes/history')).body).toMatchObject({ total: 0, data: [] });
    });
  });

  describe('favorites', () => {
    it('saves a recipe, lists it, and saving twice does not duplicate it', async () => {
      const { agent, user } = await registerUser(app);
      const [stew] = await seedFor(user.id);

      expect((await agent.post(`/recipes/${stew.id}/save`)).status).toBe(201);
      expect((await agent.post(`/recipes/${stew.id}/save`)).status).toBe(201);

      const { body } = await agent.get('/recipes/favorites');
      expect(body.total).toBe(1);
      expect(body.data[0].recipe.id).toBe(stew.id);
      expect(body.limit).toBe(6);
    });

    it('removes a recipe from favorites but keeps it in history', async () => {
      const { agent, user } = await registerUser(app);
      const [stew] = await seedFor(user.id);
      await agent.post(`/recipes/${stew.id}/save`);

      const removed = await agent.delete(`/recipes/${stew.id}/save`);
      expect(removed.status).toBe(200);
      expect(removed.body).toEqual({ removed: true });

      expect((await agent.get('/recipes/favorites')).body.total).toBe(0);
      expect((await agent.get('/recipes/history')).body.total).toBe(4);
      expect(await prisma.recipe.count({ where: { id: stew.id } })).toBe(1);
    });

    it('answers 404 when removing something that is not saved', async () => {
      const { agent, user } = await registerUser(app);
      const [stew] = await seedFor(user.id);
      expect((await agent.delete(`/recipes/${stew.id}/save`)).status).toBe(404);
    });

    it("cannot save, read or remove someone else's recipe", async () => {
      const owner = await registerUser(app);
      const stranger = await registerUser(app);
      const [stew] = await seedFor(owner.user.id);
      await owner.agent.post(`/recipes/${stew.id}/save`);

      expect((await stranger.agent.post(`/recipes/${stew.id}/save`)).status).toBe(404);
      expect((await stranger.agent.get(`/recipes/${stew.id}`)).status).toBe(404);
      expect((await stranger.agent.delete(`/recipes/${stew.id}/save`)).status).toBe(404);
      expect((await owner.agent.get('/recipes/favorites')).body.total).toBe(1); // untouched
    });

    it('returns 404 for a recipe id that does not exist', async () => {
      const { agent } = await registerUser(app);
      expect((await agent.post('/recipes/00000000-0000-0000-0000-000000000000/save')).status).toBe(
        404,
      );
    });

    it('filters and sorts favorites on the server', async () => {
      const { agent, user } = await registerUser(app);
      const recipes = await seedFor(user.id);
      for (const recipe of recipes.slice(0, 3)) await agent.post(`/recipes/${recipe.id}/save`);

      expect(titles((await agent.get('/recipes/favorites?category=salad')).body)).toEqual([
        'Alpha salad',
      ]);
      expect(titles((await agent.get('/recipes/favorites?tags=vegetarian')).body)).toEqual([
        'Mid soup',
      ]);
      expect(titles((await agent.get('/recipes/favorites?sortBy=time')).body)).toEqual([
        'Alpha salad',
        'Mid soup',
        'Zeta stew',
      ]);
    });

    it('groups favorites by category for the category page', async () => {
      const { agent, user } = await registerUser(app);
      const recipes = await seedFor(user.id);
      for (const recipe of recipes) await agent.post(`/recipes/${recipe.id}/save`);

      const { groups } = (await agent.get('/recipes/favorites/categories')).body;
      expect(groups.dinner.total).toBe(1);
      expect(groups.soup.recipes[0].recipe.title).toBe('Mid soup');
      expect(groups.snack.total).toBe(1); // the recipe without a category lands in "snack"
    });
  });
});
