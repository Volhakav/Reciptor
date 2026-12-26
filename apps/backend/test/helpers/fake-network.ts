import { afterEach, beforeEach, vi } from 'vitest';

export interface FakeRecipe {
  title: string;
  ingredients?: Array<{ name: string; amount: number; unit: string }>;
  instructions?: Array<{ step: number; title: string; text: string }>;
  [key: string]: unknown;
}

/** A recipe that passes the generator's validation. */
export const aiRecipe = (title: string, overrides: Partial<FakeRecipe> = {}): FakeRecipe => ({
  title,
  description: `${title} description`,
  category: 'dinner',
  cuisine: 'italian',
  dietType: 'balanced',
  prepTimeMinutes: 20,
  cookTimeMinutes: 10,
  totalTimeMinutes: 30,
  servings: 2,
  calories: 450,
  proteins: 30,
  fats: 12,
  carbs: 40,
  difficulty: 'easy',
  ingredients: [
    { name: 'egg', amount: 2, unit: 'pcs' },
    { name: 'rice', amount: 150, unit: 'g' },
  ],
  unusedIngredients: [],
  instructions: [
    { step: 1, title: 'Prepare', text: `Rinse the rice for ${title}.` },
    { step: 2, title: 'Cook', text: 'Cook everything together for 15 minutes.' },
  ],
  ...overrides,
});

type GroqBehaviour =
  | { kind: 'recipes'; recipes: FakeRecipe[] }
  | { kind: 'http-error'; status: number }
  | { kind: 'network-error' };

/**
 * Replaces the global `fetch` so no test ever reaches Groq, Gemini or a photo
 * service. Photo lookups return "nothing found", so the app falls back to the
 * locally generated SVG.
 */
export function useFakeNetwork(initial: GroqBehaviour = { kind: 'recipes', recipes: [] }) {
  const state = {
    groq: initial,
    groqRequests: [] as Array<Record<string, unknown>>,
    otherUrls: [] as string[],
  };

  beforeEach(() => {
    state.groqRequests = [];
    state.otherUrls = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: unknown, init?: { body?: string }) => {
        const url = String(input);
        if (url.includes('api.groq.com')) {
          state.groqRequests.push(JSON.parse(init?.body ?? '{}'));
          const behaviour = state.groq;
          if (behaviour.kind === 'network-error') throw new Error('network down');
          if (behaviour.kind === 'http-error') {
            return {
              ok: false,
              status: behaviour.status,
              text: async () => 'error',
              json: async () => ({}),
            };
          }
          const content = JSON.stringify({ recipes: behaviour.recipes });
          return {
            ok: true,
            status: 200,
            text: async () => content,
            json: async () => ({ choices: [{ message: { content } }] }),
          };
        }
        state.otherUrls.push(url);
        return {
          ok: true,
          status: 200,
          text: async () => '{}',
          json: async () => ({ meals: null, photos: [], results: [] }),
        };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  return {
    state,
    setGroq(behaviour: GroqBehaviour) {
      state.groq = behaviour;
    },
  };
}
