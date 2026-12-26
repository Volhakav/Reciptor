// A tiny stand-in for Groq and TheMealDB so end-to-end runs are fast,
// deterministic and never touch the internet.
import { createServer } from 'node:http';

const PORT = Number(process.env.FAKE_AI_PORT || 4010);

const recipe = (title) => ({
  title,
  description: `${title} - a quick test dish`,
  category: 'dinner',
  cuisine: 'italian',
  dietType: 'weight_loss',
  prepTimeMinutes: 20,
  cookTimeMinutes: 10,
  totalTimeMinutes: 30,
  servings: 1,
  calories: 450,
  proteins: 35,
  fats: 12,
  carbs: 30,
  difficulty: 'easy',
  ingredients: [
    { name: 'chicken breast', amount: 200, unit: 'g' },
    { name: 'eggs', amount: 2, unit: 'pcs' },
    { name: 'spinach', amount: 100, unit: 'g' },
  ],
  unusedIngredients: ['cheese'],
  instructions: [
    { step: 1, title: 'Prepare', text: `Chop the spinach and season the chicken for ${title}.` },
    {
      step: 2,
      title: 'Cook',
      text: 'Pan-fry the chicken for 8 minutes, then add eggs and spinach.',
    },
  ],
  tags: {
    diet: [],
    time: 'under_30',
    difficulty: 'easy',
    cuisine: 'italian',
    occasion: 'everyday',
    season: 'all',
  },
});

const server = createServer((req, res) => {
  const send = (body) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  if (req.method === 'POST' && req.url.startsWith('/chat/completions')) {
    req.resume();
    req.on('end', () =>
      send({
        choices: [
          {
            message: {
              content: JSON.stringify({
                recipes: [
                  recipe('Fake Chicken Skillet'),
                  recipe('Fake Spinach Omelette'),
                  recipe('Fake Protein Bowl'),
                ],
              }),
            },
          },
        ],
      }),
    );
    return;
  }

  // TheMealDB lookups: "nothing found" -> the app draws its own SVG picture.
  send({ meals: null });
});

server.listen(PORT, () => console.log(`Fake AI server on http://localhost:${PORT}`));
