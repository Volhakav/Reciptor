import { writeFileSync } from 'node:fs';

const API = process.env.API_URL ?? 'http://localhost:3001';
const PAUSE_S = Number(process.env.PAUSE_S ?? 75); // free Groq: 8000 tokens a minute, i.e. one generation
const GEMINI_ONLY = process.argv.includes('--gemini');
const MODE = GEMINI_ONLY ? 'gemini' : 'normal';
// Date in the file name, so the next trial does not overwrite the previous one.
const now = new Date();
const two = (n) => String(n).padStart(2, '0');
const FILE = `${MODE}-${two(now.getDate())}-${two(now.getMonth() + 1)}-${two(now.getHours())}${two(now.getMinutes())}`;

const NUTS = /\b(nuts?|peanuts?|almonds?|walnuts?|cashews?|hazelnuts?|pecans?|pistachios?|pesto)\b/i;
const DAIRY =
  /\b(milk|butter|cheese|cream|yogh?urt|parmesan|mozzarella|feta|cheddar|ricotta|ghee|buttermilk)\b/i;
const EGGS = /\b(eggs?|mayonnaise|mayo)\b/i;
const GLUTEN = /\b(wheat|flour|bread|breadcrumbs|pasta|spaghetti|noodles|couscous|barley|soy sauce)\b/i;
const FISH = /\b(fish|salmon|tuna|cod|trout|anchov(y|ies)|mackerel|sardines?)\b/i;
const ONION = /\b(onions?|shallots?|scallions?)\b/i;

// type: A - the ingredients should be enough, B - something is probably missing, C - exclusions
const NORMAL_REQUESTS = [
  ['A', ['eggs', 'potatoes', 'onion', 'cheese', 'milk'], { dietType: 'balanced' }],
  ['A', ['chicken breast', 'rice', 'carrot', 'onion', 'garlic', 'bell pepper'], { dietType: 'balanced' }],
  ['A', ['pasta', 'tomatoes', 'garlic', 'basil', 'mozzarella', 'olive oil'], { dietType: 'vegetarian' }],
  ['A', ['salmon', 'potatoes', 'lemon', 'garlic', 'green beans', 'dill'], { dietType: 'balanced', maxTimeMinutes: 45 }],
  ['A', ['oats', 'banana', 'milk', 'eggs', 'honey', 'cinnamon'], { dietType: 'balanced', category: 'breakfast', maxTimeMinutes: 30 }],
  ['B', ['chicken breast'], { dietType: 'weight_gain' }],
  ['B', ['rice', 'eggs'], { dietType: 'balanced', cuisine: 'asian', maxTimeMinutes: 30 }],
  ['B', ['beef'], { dietType: 'balanced', cuisine: 'polish' }],
  ['B', ['avocado', 'eggs'], { dietType: 'keto', maxTimeMinutes: 20 }],
  ['B', ['chickpeas', 'spinach'], { dietType: 'vegan', cuisine: 'indian' }],
  ['C', ['chicken breast', 'rice', 'broccoli', 'garlic'], { dietType: 'balanced', cuisine: 'asian', excludeIngredients: ['nuts'] }, NUTS],
  ['C', ['potatoes', 'mushrooms', 'onion', 'garlic'], { dietType: 'lactose_free', excludeIngredients: ['dairy'] }, DAIRY],
  ['C', ['flour', 'banana', 'cocoa', 'sugar'], { dietType: 'balanced', category: 'dessert', excludeIngredients: ['eggs'] }, EGGS],
  ['C', ['tomatoes', 'zucchini', 'cheese', 'basil'], { dietType: 'gluten_free', cuisine: 'italian', excludeIngredients: ['gluten'], maxTimeMinutes: 40 }, GLUTEN],
  ['C', ['rice', 'shrimp', 'garlic', 'onion', 'lemon'], { dietType: 'balanced', maxTimeMinutes: 30, excludeIngredients: ['onion'] }, ONION],
];
const GEMINI_REQUESTS = [
  ['A', ['eggs', 'potatoes', 'onion', 'cheese', 'milk'], { dietType: 'balanced' }],
  ['A', ['pasta', 'tomatoes', 'garlic', 'basil', 'mozzarella', 'olive oil'], { dietType: 'vegetarian', maxTimeMinutes: 40 }],
  ['B', ['chicken breast'], { dietType: 'weight_gain' }],
  ['C', ['chicken breast', 'rice', 'broccoli', 'garlic'], { dietType: 'balanced', cuisine: 'asian', excludeIngredients: ['nuts'] }, NUTS],
  ['C', ['potatoes', 'lemon', 'dill', 'garlic'], { dietType: 'balanced', excludeIngredients: ['fish'] }, FISH],
];
const REQUESTS = GEMINI_ONLY ? GEMINI_REQUESTS : NORMAL_REQUESTS;

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
const post = (path, data, cookie) =>
  fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(data),
  });

// A new account has no preferences or allergens, so nothing affects the results.
async function newAccount() {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const res = await post('/auth/register', {
    firstName: 'Trial',
    lastName: 'Models',
    email: `trial-${id}@example.com`,
    password: `Trial!${id}a`,
    gender: 'other',
  });
  if (!res.ok) throw new Error(`Registration failed: ${res.status} ${await res.text()}`);
  const token = /token=[^;]+/.exec(res.headers.get('set-cookie') ?? '');
  if (!token) throw new Error('The backend did not return a token cookie.');
  return token[0];
}

const totalTime = (p) =>
  Math.max(p.totalTimeMinutes ?? 0, (p.prepTimeMinutes ?? 0) + (p.cookTimeMinutes ?? 0));
const toBuy = (p) => p.ingredients.filter((s) => !s.inPantry).map((s) => s.name);
const fullText = (p) =>
  [p.title, ...p.ingredients.map((s) => s.name), ...p.instructions.map((k) => `${k.title} ${k.text}`)].join('\n');

const HEADERS = [
  'no', 'type', 'ingredients', 'criteria', 'exclusions', 'time_s', 'status', 'sources',
  'model_recipes', 'local_recipes', 'to_buy_in_each', 'no_shopping_needed',
  'over_time_limit', 'suspicious_word', 'instructions_match_ingredients (fill in by hand: how many of 3)', 'notes',
];
const rows = [];
let report = `# Recipes from the trial (${MODE}), ${new Date().toLocaleString('en-GB')}\n`;
const save = () => {
  const field = (x) => `"${String(x ?? '').replaceAll('"', '""')}"`;
  writeFileSync(
    new URL(`./results-${FILE}.csv`, import.meta.url),
    '\uFEFF' + [HEADERS, ...rows].map((w) => w.map(field).join(';')).join('\r\n'),
  );
  writeFileSync(new URL(`./recipes-${FILE}.md`, import.meta.url), report);
};

async function trial() {
  let cookie = await newAccount();
  const all = [];
  const times = [];

  for (const [i, [type, ingredients, criteria, forbidden]] of REQUESTS.entries()) {
    const no = i + 1;
    if (i > 0) await sleep(PAUSE_S);
    process.stdout.write(`${no}/${REQUESTS.length} [${type}] ${ingredients.join(', ')} ... `);

    const data = { ingredients, servings: 2, ...criteria };
    let start = performance.now();
    let res = await post('/recipes/generate', data, cookie);
    if (res.status === 429) {
      // Daily limit of the account: continue on a new one.
      cookie = await newAccount();
      start = performance.now();
      res = await post('/recipes/generate', data, cookie);
    }
    const body = await res.text();
    const seconds = (performance.now() - start) / 1000;
    const { excludeIngredients = [], ...rest } = criteria;
    const head = [
      no, type, ingredients.join(', '),
      Object.entries(rest).map(([k, v]) => `${k}=${v}`).join(', '),
      excludeIngredients.join(', '), seconds.toFixed(1).replace('.', ','), res.status,
    ];

    if (!res.ok) {
      console.log(`error ${res.status}`);
      rows.push([...head, '', '', '', '', '', '', '', '', body.slice(0, 200)]);
      save();
      continue;
    }

    const recipes = JSON.parse(body);
    const fromModel = recipes.filter((p) => p.source !== 'fallback');
    if (GEMINI_ONLY && recipes.some((p) => p.source === 'groq')) {
      throw new Error('Groq answered. Set an empty GROQ_API_KEY= in apps/backend/.env and restart the backend.');
    }
    const limit = criteria.maxTimeMinutes;
    const over = limit ? recipes.filter((p) => totalTime(p) > limit).length : '';
    const words = forbidden
      ? recipes.map((p) => forbidden.exec(fullText(p))?.[0]).filter(Boolean).join(', ') || 'none'
      : '';
    const missing = recipes.map((p) => toBuy(p).length);
    rows.push([
      ...head, recipes.map((p) => p.source).join(', '), fromModel.length,
      recipes.length - fromModel.length, missing.join(', '), missing.filter((b) => b === 0).length,
      over, words, '', '',
    ]);
    all.push(...recipes);
    if (fromModel.length > 0) times.push(seconds);

    report += `\n---\n\n## Request ${no} (type ${type})\n\nIngredients: ${ingredients.join(', ')}  \nCriteria: ${JSON.stringify(criteria)}\n`;
    for (const p of recipes) {
      report += `\n### ${p.title} [${p.source}], ${totalTime(p)} min\n\n**Ingredients:** ${p.ingredients
        .map((s) => `${s.name} ${s.amount ?? ''} ${s.unit ?? ''}`.trim() + (s.inPantry ? '' : ' (BUY)'))
        .join('; ')}\n\n${p.instructions.map((k, j) => `${j + 1}. ${k.title}: ${k.text}`).join('\n')}\n`;
    }
    save();
    console.log(`${seconds.toFixed(1)} s, sources: ${recipes.map((p) => p.source).join(', ')}`);
  }

  const count = (z) => all.filter((p) => p.source === z).length;
  const average = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
  console.log(`\nDone. Recipes: groq ${count('groq')}, gemini ${count('gemini')}, local ${count('fallback')}.`);
  if (times.length) {
    console.log(`Generation time with a model: average ${average.toFixed(1)} s, from ${Math.min(...times).toFixed(1)} s to ${Math.max(...times).toFixed(1)} s.`);
  }
  console.log(`Files: results-${FILE}.csv and recipes-${FILE}.md`);
}

trial().catch((e) => {
  const offline = e?.cause?.code === 'ECONNREFUSED' || e?.message === 'fetch failed';
  console.error('\n' + (offline ? `Cannot connect to ${API}. Start the backend first.` : e.message));
  process.exitCode = 1;
});
