import { afterEach, describe, expect, it, vi } from 'vitest';

const recipe = (title: string, prepTimeMinutes: number) => ({
  title,
  prepTimeMinutes,
  calories: 400,
  ingredients: [{ name: 'egg', amount: 2, unit: 'pcs' }],
  instructions: [
    { step: 1, title: 'Prepare', text: 'Beat the egg.' },
    { step: 2, title: 'Cook', text: 'Fry it.' },
  ],
});

const dto = { ingredients: ['egg'], dietType: 'balanced', maxTimeMinutes: 30 };

// The module reads the environment when it is imported.
async function createService() {
  vi.resetModules();
  const { GeminiService } = await import('../../src/gemini/gemini.service');
  return new GeminiService();
}

const groqAnswer = (recipes: unknown[]) => ({
  ok: true,
  json: async () => ({ choices: [{ message: { content: JSON.stringify({ recipes }) } }] }),
});

describe('GeminiService', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const stubKeys = () => {
    vi.stubEnv('GROQ_API_KEY', 'test-key');
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('PEXELS_API_KEY', '');
    vi.stubEnv('UNSPLASH_API_KEY', '');
  };

  it('drops a recipe over the time limit instead of changing its time', async () => {
    stubKeys();
    const prompts: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: { body: string }) => {
        if (!String(url).includes('groq')) return { ok: false };
        prompts.push(JSON.parse(init!.body).messages[0].content);
        return groqAnswer([recipe('Quick eggs', 10), recipe('Slow eggs', 90)]);
      }),
    );

    const result = await (await createService()).generateRecipe(dto);

    expect(result.map((r) => r.title)).not.toContain('Slow eggs');
    expect(result.map((r) => r.source)).toEqual(['groq', 'fallback', 'fallback']);
    expect(prompts[0]).toContain('nutritionist.\nGenerate');
    expect(prompts[0]).not.toContain('\\n');
  });

  it('gives up on a hanging provider after the time limit, without retrying', async () => {
    stubKeys();
    vi.stubEnv('GROQ_TIMEOUT_MS', '50');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init?: { signal?: AbortSignal }) => {
        if (!String(url).includes('groq')) return Promise.resolve({ ok: false });
        calls += 1;
        return new Promise((_, reject) => {
          init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason));
        });
      }),
    );

    const result = await (await createService()).generateRecipe(dto);

    expect(calls).toBe(1);
    expect(result.every((r) => r.source === 'fallback')).toBe(true);
  });

  it('asks Gemini when every Groq recipe is rejected', async () => {
    stubKeys();
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        String(url).includes('groq') ? groqAnswer([recipe('Slow eggs', 90)]) : { ok: false },
      ),
    );
    const service = await createService();
    const gemini = vi
      .spyOn(
        service as unknown as { generateWithGemini: () => Promise<unknown> },
        'generateWithGemini',
      )
      .mockResolvedValue({ recipes: [recipe('Quick eggs', 10)] });

    const result = await service.generateRecipe(dto);

    expect(gemini).toHaveBeenCalledTimes(1);
    expect(result.map((r) => r.source)).toEqual(['gemini', 'fallback', 'fallback']);
  });

  it('sets the time tag from the total time, whatever the model says', async () => {
    stubKeys();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        String(url).includes('groq')
          ? groqAnswer([
              { ...recipe('Roast', 15), cookTimeMinutes: 90, tags: { time: 'under_15' } },
              recipe('Toast', 10),
            ])
          : { ok: false },
      ),
    );

    const service = await createService();
    const result = await service.generateRecipe({ ...dto, maxTimeMinutes: undefined });

    expect(result.slice(0, 2).map((r) => (r.tags as { time: string }).time)).toEqual([
      'over_60',
      'under_15',
    ]);
  });

  it('drops only the broken recipe, not the whole answer', async () => {
    stubKeys();
    const fetchMock = vi.fn(async (url: string) =>
      String(url).includes('groq')
        ? groqAnswer([{ ...recipe('No steps', 10), instructions: undefined }, recipe('Good', 10)])
        : { ok: false },
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await (await createService()).generateRecipe(dto);

    expect(result.map((r) => r.source)).toEqual(['groq', 'fallback', 'fallback']);
    expect(result[0].title).toBe('Good');
    expect(fetchMock.mock.calls.filter(([url]) => String(url).includes('groq'))).toHaveLength(1);
  });

  it('uses realistic amounts in offline recipes', async () => {
    stubKeys();
    vi.stubEnv('GROQ_API_KEY', '');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false })),
    );

    const [result] = await (
      await createService()
    ).generateRecipe({ ...dto, ingredients: ['tomatoes', 'basil', 'olive oil', 'cheese'] });
    const [tomatoes, basil, oil, cheese] = result.ingredients;

    expect(tomatoes.unit).toBe('pcs');
    expect(tomatoes.amount).toBeLessThanOrEqual(3);
    expect(basil).toMatchObject({ amount: 1, unit: 'tsp' });
    expect(oil).toMatchObject({ amount: 15, unit: 'ml' });
    expect(cheese.unit).toBe('g');
    expect(cheese.amount).toBeGreaterThanOrEqual(80);
  });

  it('does not retry a provider that fails after a long wait', async () => {
    stubKeys();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const realNow = Date.now;
    let waited = 0;
    vi.spyOn(Date, 'now').mockImplementation(() => realNow() + waited);
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (!String(url).includes('groq')) return { ok: false };
        calls += 1;
        waited += 40_000;
        return { ok: false, status: 503, text: async () => 'overloaded' };
      }),
    );

    const result = await (await createService()).generateRecipe(dto);

    expect(calls).toBe(1);
    expect(result.every((r) => r.source === 'fallback')).toBe(true);
  });
});
