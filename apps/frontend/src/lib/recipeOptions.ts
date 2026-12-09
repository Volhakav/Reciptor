// Shared option lists for recipes so every page uses exactly the same values,
// labels and ordering. Keep this file as the single source of truth for
// categories, diets, cuisines, allergens, difficulty and related filters.

export interface CategoryOption {
  value: string;
  label: string;
  icon: string;
}

export interface DietOption {
  value: string;
  label: string;
  emoji: string;
  hint: string;
}

export interface DifficultyOption {
  value: string;
  label: string;
  stars: string;
}

export const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: 'breakfast', label: 'Breakfast', icon: '🍳' },
  { value: 'lunch', label: 'Lunch', icon: '🍱' },
  { value: 'dinner', label: 'Dinner', icon: '🍽️' },
  { value: 'appetizer', label: 'Appetizer', icon: '🥪' },
  { value: 'soup', label: 'Soup', icon: '🍲' },
  { value: 'salad', label: 'Salad', icon: '🥗' },
  { value: 'main_meat', label: 'Main Course (Meat)', icon: '🥩' },
  { value: 'main_fish', label: 'Main Course (Fish)', icon: '🐟' },
  { value: 'main_vegan', label: 'Main Course (Vegan)', icon: '🌱' },
  { value: 'pasta', label: 'Pasta, Grains & Rice', icon: '🍝' },
  { value: 'side', label: 'Side Dish', icon: '🥔' },
  { value: 'sauce', label: 'Sauces & Dips', icon: '🧂' },
  { value: 'bread', label: 'Bread', icon: '🍞' },
  { value: 'dessert', label: 'Desserts & Baking', icon: '🍰' },
  { value: 'drink', label: 'Drinks & Cocktails', icon: '🍹' },
  { value: 'kids', label: 'For Children', icon: '👶' },
  { value: 'preserves', label: 'Preserves', icon: '🫙' },
  { value: 'snack', label: 'Snack', icon: '🥜' },
];

export const CATEGORY_MAP: Record<string, CategoryOption> = Object.fromEntries(
  CATEGORY_OPTIONS.map((option) => [option.value, option]),
);

export const DIET_OPTIONS: DietOption[] = [
  { value: 'weight_loss', label: 'Weight Loss', emoji: '🔥', hint: 'Calorie deficit' },
  { value: 'weight_gain', label: 'Muscle Gain', emoji: '💪', hint: 'High protein' },
  { value: 'keto', label: 'Keto', emoji: '🥑', hint: 'Low carb' },
  { value: 'balanced', label: 'Balanced', emoji: '🥗', hint: 'Everyday meal' },
  { value: 'vegan', label: 'Vegan', emoji: '🌱', hint: 'Plant-based only' },
  { value: 'vegetarian', label: 'Vegetarian', emoji: '🥕', hint: 'No meat or fish' },
  { value: 'gluten_free', label: 'Gluten-Free', emoji: '🌾', hint: 'No gluten' },
  { value: 'lactose_free', label: 'Lactose-Free', emoji: '🥛', hint: 'No lactose' },
];

export const ALLERGEN_OPTIONS: string[] = [
  'gluten',
  'lactose',
  'nuts',
  'eggs',
  'fish',
  'shellfish',
  'soy',
  'celery',
  'mustard',
  'sesame',
  'sulfites',
  'lupin',
  'molluscs',
];

export const CUISINE_OPTIONS: string[] = [
  'polish',
  'italian',
  'asian',
  'mexican',
  'french',
  'indian',
  'mediterranean',
  'american',
];

export const DIFFICULTY_OPTIONS: DifficultyOption[] = [
  { value: 'easy', label: 'Easy', stars: '⭐' },
  { value: 'medium', label: 'Medium', stars: '⭐⭐' },
  { value: 'hard', label: 'Hard', stars: '⭐⭐⭐' },
];

export const MAX_TIME_OPTIONS = [
  { value: '15', label: '≤ 15 min' },
  { value: '30', label: '≤ 30 min' },
  { value: '45', label: '≤ 45 min' },
  { value: '60', label: '≤ 60 min' },
];

export const HISTORY_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'match', label: 'Best match' },
  { value: 'time', label: 'Fastest first' },
  { value: 'difficulty', label: 'Easiest first' },
  { value: 'name', label: 'Name A-Z' },
];

export const FAVORITES_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'time', label: 'Fastest first' },
  { value: 'difficulty', label: 'Easiest first' },
  { value: 'name', label: 'Name A-Z' },
];

export const dietLabel = (value?: string | null) => {
  if (!value) return '';
  const known = DIET_OPTIONS.find((option) => option.value === value);
  if (known) return known.label;
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

export const categoryLabel = (value?: string | null) => {
  if (!value) return '';
  return CATEGORY_MAP[value]?.label ?? value.replace(/_/g, ' ');
};

export const categoryIcon = (value?: string | null) => {
  if (!value) return '🍽️';
  return CATEGORY_MAP[value]?.icon ?? '🍽️';
};

export const cuisineLabel = (value?: string | null) => {
  if (!value) return '';
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

export const difficultyLabel = (value?: string | null) => {
  if (!value) return '';
  const known = DIFFICULTY_OPTIONS.find((option) => option.value === value);
  return known?.label ?? value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

export const difficultyStars = (value?: string | null) => {
  if (!value) return '';
  const known = DIFFICULTY_OPTIONS.find((option) => option.value === value);
  return known?.stars ?? '';
};
