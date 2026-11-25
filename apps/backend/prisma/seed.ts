/// <reference types="node" />

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type SeedProduct = { name: string; category: string; defaultUnit: string; aliases?: string[] };

const products: SeedProduct[] = [
  // Vegetables
  { name: 'Tomato', category: 'vegetables', defaultUnit: 'pcs', aliases: ['tomatoes', 'pomidor'] },
  { name: 'Onion', category: 'vegetables', defaultUnit: 'pcs', aliases: ['onions', 'cebula'] },
  { name: 'Garlic', category: 'vegetables', defaultUnit: 'cloves', aliases: ['czosnek'] },
  { name: 'Carrot', category: 'vegetables', defaultUnit: 'pcs', aliases: ['carrots', 'marchew'] },
  { name: 'Potato', category: 'vegetables', defaultUnit: 'pcs', aliases: ['potatoes', 'ziemniak'] },
  {
    name: 'Bell pepper',
    category: 'vegetables',
    defaultUnit: 'pcs',
    aliases: ['pepper', 'papryka'],
  },
  { name: 'Cucumber', category: 'vegetables', defaultUnit: 'pcs', aliases: ['ogorek'] },
  { name: 'Broccoli', category: 'vegetables', defaultUnit: 'pcs', aliases: ['brokuly'] },
  { name: 'Spinach', category: 'vegetables', defaultUnit: 'g', aliases: ['szpinak'] },
  { name: 'Lettuce', category: 'vegetables', defaultUnit: 'pcs', aliases: ['salata'] },
  { name: 'Zucchini', category: 'vegetables', defaultUnit: 'pcs', aliases: ['cukinia'] },
  { name: 'Eggplant', category: 'vegetables', defaultUnit: 'pcs', aliases: ['baklazan'] },
  { name: 'Cabbage', category: 'vegetables', defaultUnit: 'pcs', aliases: ['kapusta'] },
  { name: 'Cauliflower', category: 'vegetables', defaultUnit: 'pcs', aliases: ['kalafior'] },
  {
    name: 'Mushroom',
    category: 'vegetables',
    defaultUnit: 'g',
    aliases: ['mushrooms', 'pieczarki', 'grzyby'],
  },
  { name: 'Avocado', category: 'vegetables', defaultUnit: 'pcs', aliases: ['awokado'] },
  { name: 'Corn', category: 'vegetables', defaultUnit: 'pcs', aliases: ['kukurydza'] },
  { name: 'Peas', category: 'vegetables', defaultUnit: 'g', aliases: ['groszek'] },
  { name: 'Green beans', category: 'vegetables', defaultUnit: 'g', aliases: ['fasolka'] },
  { name: 'Asparagus', category: 'vegetables', defaultUnit: 'pcs', aliases: ['szparagi'] },
  { name: 'Leek', category: 'vegetables', defaultUnit: 'pcs', aliases: ['por'] },
  { name: 'Celery', category: 'vegetables', defaultUnit: 'pcs', aliases: ['seler'] },
  { name: 'Beetroot', category: 'vegetables', defaultUnit: 'pcs', aliases: ['burak'] },
  { name: 'Radish', category: 'vegetables', defaultUnit: 'pcs', aliases: ['rzodkiewka'] },
  { name: 'Pumpkin', category: 'vegetables', defaultUnit: 'pcs', aliases: ['dynia'] },
  // Fruits
  { name: 'Lemon', category: 'fruits', defaultUnit: 'pcs', aliases: ['cytryna'] },
  { name: 'Lime', category: 'fruits', defaultUnit: 'pcs', aliases: ['limonka'] },
  { name: 'Apple', category: 'fruits', defaultUnit: 'pcs', aliases: ['apples', 'jablko'] },
  { name: 'Banana', category: 'fruits', defaultUnit: 'pcs', aliases: ['banany'] },
  { name: 'Orange', category: 'fruits', defaultUnit: 'pcs', aliases: ['pomarancza'] },
  { name: 'Strawberry', category: 'fruits', defaultUnit: 'g', aliases: ['truskawki'] },
  { name: 'Blueberry', category: 'fruits', defaultUnit: 'g', aliases: ['borowki'] },
  { name: 'Mango', category: 'fruits', defaultUnit: 'pcs', aliases: ['mango'] },
  { name: 'Pineapple', category: 'fruits', defaultUnit: 'pcs', aliases: ['ananas'] },
  { name: 'Grapes', category: 'fruits', defaultUnit: 'g', aliases: ['winogrona'] },
  // Meat & fish
  { name: 'Chicken breast', category: 'meat', defaultUnit: 'g', aliases: ['chicken', 'kurczak'] },
  { name: 'Chicken thigh', category: 'meat', defaultUnit: 'g', aliases: ['udka'] },
  { name: 'Beef', category: 'meat', defaultUnit: 'g', aliases: ['wolowina'] },
  { name: 'Ground beef', category: 'meat', defaultUnit: 'g', aliases: ['mielone'] },
  { name: 'Pork', category: 'meat', defaultUnit: 'g', aliases: ['wieprzowina'] },
  { name: 'Bacon', category: 'meat', defaultUnit: 'g', aliases: ['boczek'] },
  { name: 'Sausage', category: 'meat', defaultUnit: 'pcs', aliases: ['kielbasa'] },
  { name: 'Ham', category: 'meat', defaultUnit: 'g', aliases: ['szynka'] },
  { name: 'Salmon', category: 'fish', defaultUnit: 'g', aliases: ['losos'] },
  { name: 'Tuna', category: 'fish', defaultUnit: 'g', aliases: ['tunczyk'] },
  { name: 'Cod', category: 'fish', defaultUnit: 'g', aliases: ['dorsz'] },
  { name: 'Shrimp', category: 'fish', defaultUnit: 'g', aliases: ['krewetki'] },
  { name: 'Mackerel', category: 'fish', defaultUnit: 'g', aliases: ['makrela'] },
  // Dairy & eggs
  { name: 'Eggs', category: 'dairy', defaultUnit: 'pcs', aliases: ['egg', 'jajka'] },
  { name: 'Milk', category: 'dairy', defaultUnit: 'ml', aliases: ['mleko'] },
  { name: 'Butter', category: 'dairy', defaultUnit: 'g', aliases: ['maslo'] },
  { name: 'Cheese', category: 'dairy', defaultUnit: 'g', aliases: ['ser'] },
  { name: 'Mozzarella', category: 'dairy', defaultUnit: 'g', aliases: ['mozzarella'] },
  { name: 'Parmesan', category: 'dairy', defaultUnit: 'g', aliases: ['parmezan'] },
  { name: 'Feta', category: 'dairy', defaultUnit: 'g', aliases: ['feta'] },
  { name: 'Yogurt', category: 'dairy', defaultUnit: 'g', aliases: ['jogurt'] },
  { name: 'Cream', category: 'dairy', defaultUnit: 'ml', aliases: ['smietana'] },
  { name: 'Sour cream', category: 'dairy', defaultUnit: 'g', aliases: ['smietana kwasna'] },
  // Grains & pasta
  { name: 'Rice', category: 'grains', defaultUnit: 'g', aliases: ['ryz'] },
  { name: 'Pasta', category: 'grains', defaultUnit: 'g', aliases: ['makaron'] },
  { name: 'Bread', category: 'grains', defaultUnit: 'pcs', aliases: ['chleb'] },
  { name: 'Flour', category: 'grains', defaultUnit: 'g', aliases: ['maka'] },
  { name: 'Oats', category: 'grains', defaultUnit: 'g', aliases: ['platki owsiane'] },
  { name: 'Quinoa', category: 'grains', defaultUnit: 'g', aliases: ['komosa'] },
  { name: 'Buckwheat', category: 'grains', defaultUnit: 'g', aliases: ['kasza gryczana'] },
  { name: 'Couscous', category: 'grains', defaultUnit: 'g', aliases: ['kuskus'] },
  { name: 'Tortilla', category: 'grains', defaultUnit: 'pcs', aliases: ['tortilla'] },
  { name: 'Breadcrumbs', category: 'grains', defaultUnit: 'g', aliases: ['bulka tarta'] },
  // Legumes
  { name: 'Lentils', category: 'legumes', defaultUnit: 'g', aliases: ['soczewica'] },
  { name: 'Chickpeas', category: 'legumes', defaultUnit: 'g', aliases: ['ciecierzyca'] },
  { name: 'Black beans', category: 'legumes', defaultUnit: 'g', aliases: ['fasola'] },
  { name: 'Kidney beans', category: 'legumes', defaultUnit: 'g', aliases: ['fasola czerwona'] },
  // Pantry staples
  { name: 'Olive oil', category: 'pantry', defaultUnit: 'ml', aliases: ['oliwa'] },
  { name: 'Vegetable oil', category: 'pantry', defaultUnit: 'ml', aliases: ['olej'] },
  { name: 'Salt', category: 'pantry', defaultUnit: 'g', aliases: ['sol'] },
  { name: 'Black pepper', category: 'pantry', defaultUnit: 'g', aliases: ['pieprz'] },
  { name: 'Sugar', category: 'pantry', defaultUnit: 'g', aliases: ['cukier'] },
  { name: 'Honey', category: 'pantry', defaultUnit: 'g', aliases: ['miod'] },
  { name: 'Soy sauce', category: 'pantry', defaultUnit: 'ml', aliases: ['sos sojowy'] },
  { name: 'Vinegar', category: 'pantry', defaultUnit: 'ml', aliases: ['ocet'] },
  { name: 'Tomato paste', category: 'pantry', defaultUnit: 'g', aliases: ['koncentrat'] },
  { name: 'Canned tomatoes', category: 'pantry', defaultUnit: 'g', aliases: ['pomidory w puszce'] },
  { name: 'Coconut milk', category: 'pantry', defaultUnit: 'ml', aliases: ['mleko kokosowe'] },
  { name: 'Peanut butter', category: 'pantry', defaultUnit: 'g', aliases: ['maslo orzechowe'] },
  { name: 'Nuts', category: 'pantry', defaultUnit: 'g', aliases: ['orzechy'] },
  { name: 'Almonds', category: 'pantry', defaultUnit: 'g', aliases: ['migdaly'] },
  { name: 'Walnuts', category: 'pantry', defaultUnit: 'g', aliases: ['orzechy wloskie'] },
  // Herbs & spices
  { name: 'Basil', category: 'herbs', defaultUnit: 'g', aliases: ['bazylia'] },
  { name: 'Parsley', category: 'herbs', defaultUnit: 'g', aliases: ['pietruszka'] },
  { name: 'Cilantro', category: 'herbs', defaultUnit: 'g', aliases: ['kolendra'] },
  { name: 'Dill', category: 'herbs', defaultUnit: 'g', aliases: ['koperek'] },
  { name: 'Oregano', category: 'herbs', defaultUnit: 'g', aliases: ['oregano'] },
  { name: 'Thyme', category: 'herbs', defaultUnit: 'g', aliases: ['tymianek'] },
  { name: 'Rosemary', category: 'herbs', defaultUnit: 'g', aliases: ['rozmaryn'] },
  { name: 'Cumin', category: 'spices', defaultUnit: 'g', aliases: ['kmin'] },
  { name: 'Paprika', category: 'spices', defaultUnit: 'g', aliases: ['papryka mielona'] },
  { name: 'Turmeric', category: 'spices', defaultUnit: 'g', aliases: ['kurkuma'] },
  { name: 'Cinnamon', category: 'spices', defaultUnit: 'g', aliases: ['cynamon'] },
  { name: 'Ginger', category: 'spices', defaultUnit: 'g', aliases: ['imбир'] },
  { name: 'Chili', category: 'spices', defaultUnit: 'g', aliases: ['chili'] },
  { name: 'Curry powder', category: 'spices', defaultUnit: 'g', aliases: ['curry'] },
  // Other
  { name: 'Tofu', category: 'other', defaultUnit: 'g', aliases: ['tofu'] },
  { name: 'Tempeh', category: 'other', defaultUnit: 'g', aliases: ['tempeh'] },
];

async function main() {
  console.log(`Seeding ${products.length} products...`);
  for (const p of products as SeedProduct[]) {
    await prisma.product.upsert({
      where: { name: p.name },
      update: { category: p.category, defaultUnit: p.defaultUnit, aliases: p.aliases || [] },
      create: {
        name: p.name,
        category: p.category,
        defaultUnit: p.defaultUnit,
        aliases: p.aliases || [],
        isCustom: false,
      },
    });
  }
  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
