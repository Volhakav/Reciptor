import { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, prisma, registerUser, resetDatabase } from '../helpers/app';
import { aiRecipe, useFakeNetwork } from '../helpers/fake-network';

const payload = { ingredients: ['egg', 'rice'], dietType: 'balanced', servings: 2 };
const threeRecipes = () => [
  aiRecipe('Egg fried rice'),
  aiRecipe('Rice omelette'),
  aiRecipe('Egg rice bowl'),
];

describe('Recipe generation (AI provider mocked)', () => {
  let app: INestApplication;
  const network = useFakeNetwork({ kind: 'recipes', recipes: threeRecipes() });

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });
  beforeEach(async () => {
    await resetDatabase();
    network.setGroq({ kind: 'recipes', recipes: threeRecipes() });
  });

  it('turns the Groq answer into 3 saved recipes with a photo and pantry flags', async () => {
    const { agent, user } = await registerUser(app);

    const response = await agent.post('/recipes/generate').send(payload);

    expect(response.status).toBe(201);
    expect(response.body).toHaveLength(3);
    expect(response.body.map((r: { source: string }) => r.source)).toEqual([
      'groq',
      'groq',
      'groq',
    ]);

    const first = response.body[0];
    expect(first).toMatchObject({
      title: 'Egg fried rice',
      userId: user.id,
      dietType: 'balanced',
      calories: 450,
    });
    expect(first.id).toBeTruthy();
    // No photo service answered, so the app drew its own picture.
    expect(first.imageData).toMatch(/^data:image\//);
    // "egg" and "rice" were typed as available, so they are flagged as owned.
    expect(first.ingredients.every((i: { inPantry: boolean }) => i.inPantry)).toBe(true);

    expect(await prisma.recipe.count({ where: { userId: user.id } })).toBe(3);
  });

  it("sends the user's request and the model name to Groq", async () => {
    const { agent } = await registerUser(app);
    await agent
      .post('/recipes/generate')
      .send({ ...payload, category: 'dinner', maxTimeMinutes: 30 });

    const sent = network.state.groqRequests[0] as {
      model: string;
      messages: Array<{ content: string }>;
    };
    expect(sent.model).toBe('openai/gpt-oss-120b');
    const prompt = JSON.stringify(sent.messages);
    expect(prompt).toContain('egg, rice');
    expect(prompt).toContain('Maximum total time (preparation + cooking): 30 minutes');
  });

  it('drops a recipe with short preparation but long cooking', async () => {
    const { agent } = await registerUser(app);
    network.setGroq({
      kind: 'recipes',
      recipes: [
        aiRecipe('Slow roast', {
          prepTimeMinutes: 15,
          cookTimeMinutes: 90,
          totalTimeMinutes: 105,
        }),
        aiRecipe('Plain rice'),
        aiRecipe('Egg rice'),
      ],
    });

    const response = await agent.post('/recipes/generate').send({ ...payload, maxTimeMinutes: 30 });

    expect(response.status).toBe(201);
    expect(response.body.map((r: { title: string }) => r.title)).not.toContain('Slow roast');
    expect(response.body).toHaveLength(3);
  });

  it('applies saved preferences: allergens are always excluded from the prompt and the result', async () => {
    const { agent } = await registerUser(app);
    await agent.put('/preferences').send({
      dietType: null,
      allergens: ['lactose'],
      excludedIngredients: [],
      cuisinePreferences: [],
    });

    network.setGroq({
      kind: 'recipes',
      recipes: [
        aiRecipe('Cheesy rice', {
          ingredients: [
            { name: 'cheese', amount: 100, unit: 'g' },
            { name: 'rice', amount: 150, unit: 'g' },
          ],
          instructions: [
            { step: 1, title: 'Melt', text: 'Melt the cheese.' },
            { step: 2, title: 'Mix', text: 'Mix with rice.' },
          ],
        }),
        aiRecipe('Plain rice'),
        aiRecipe('Egg rice'),
      ],
    });

    const response = await agent.post('/recipes/generate').send(payload);

    expect(response.status).toBe(201);
    const prompt = JSON.stringify(network.state.groqRequests[0]);
    expect(prompt).toMatch(/Do NOT use these ingredients[^"]*dairy/);
    // The recipe that used cheese was dropped even though the model returned it.
    expect(response.body.map((r: { title: string }) => r.title)).not.toContain('Cheesy rice');
    expect(response.body).toHaveLength(3);
  });

  it('falls back to the offline generator when the provider keeps failing', async () => {
    const { agent } = await registerUser(app);
    network.setGroq({ kind: 'http-error', status: 500 });

    const response = await agent.post('/recipes/generate').send(payload);

    expect(response.status).toBe(201);
    expect(response.body).toHaveLength(3);
    expect(response.body.every((r: { source: string }) => r.source === 'fallback')).toBe(true);
    // Retried 3 times before giving up.
    expect(network.state.groqRequests).toHaveLength(3);
  }, 30_000);

  it('tops up with offline recipes when the model returns fewer than three', async () => {
    const { agent } = await registerUser(app);
    network.setGroq({ kind: 'recipes', recipes: [aiRecipe('Only one')] });

    const response = await agent.post('/recipes/generate').send(payload);

    const sources = response.body.map((r: { source: string }) => r.source);
    expect(sources).toHaveLength(3);
    expect(sources[0]).toBe('groq');
    expect(sources.slice(1)).toEqual(['fallback', 'fallback']);
  });

  it('rejects an invalid request before any AI call', async () => {
    const { agent } = await registerUser(app);
    const response = await agent
      .post('/recipes/generate')
      .send({ ...payload, dietType: 'carnivore' });

    expect(response.status).toBe(400);
    expect(network.state.groqRequests).toHaveLength(0);
  });

  it('requires a logged-in user', async () => {
    const { default: request } = await import('supertest');
    const response = await request(app.getHttpServer()).post('/recipes/generate').send(payload);
    expect(response.status).toBe(401);
  });

  it('enforces the daily generation limit (3 in the test environment)', async () => {
    const { agent, user } = await registerUser(app);

    for (let i = 0; i < 3; i++) {
      expect((await agent.post('/recipes/generate').send(payload)).status).toBe(201);
    }
    const blocked = await agent.post('/recipes/generate').send(payload);

    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/Daily limit of 3/);
    expect(network.state.groqRequests).toHaveLength(3); // the blocked call never reached the provider
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).dailyGenerations).toBe(
      3,
    );
  });

  it('counts the limit per user', async () => {
    const a = await registerUser(app);
    const b = await registerUser(app);
    for (let i = 0; i < 3; i++) await a.agent.post('/recipes/generate').send(payload);

    expect((await a.agent.post('/recipes/generate').send(payload)).status).toBe(429);
    expect((await b.agent.post('/recipes/generate').send(payload)).status).toBe(201);
  });

  it('does not use up the limit when the provider is down (offline recipes only)', async () => {
    const { agent, user } = await registerUser(app);
    network.setGroq({ kind: 'network-error' });

    const response = await agent.post('/recipes/generate').send(payload);

    expect(response.status).toBe(201);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).dailyGenerations).toBe(
      0,
    );
  }, 30_000);

  it("lets the user read their own generated recipe but not someone else's", async () => {
    const owner = await registerUser(app);
    const stranger = await registerUser(app);
    const [recipe] = (await owner.agent.post('/recipes/generate').send(payload)).body;

    expect((await owner.agent.get(`/recipes/${recipe.id}`)).status).toBe(200);
    expect((await stranger.agent.get(`/recipes/${recipe.id}`)).status).toBe(404);
  });
});
