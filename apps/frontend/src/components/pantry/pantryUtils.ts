import type { PantryItem } from './types';

const PANTRY_CATEGORY_LABELS: Record<string, string> = {
  vegetables: 'Vegetables',
  fruits: 'Fruits',
  meat: 'Meat',
  fish: 'Fish',
  dairy: 'Dairy & eggs',
  grains: 'Grains & pasta',
  legumes: 'Legumes',
  pantry: 'Pantry staples',
  herbs: 'Herbs',
  spices: 'Spices',
  other: 'Other',
};

export const pantryCategoryLabel = (category: string): string =>
  PANTRY_CATEGORY_LABELS[category] || category;

export const groupPantryItems = (items: PantryItem[]): Record<string, PantryItem[]> =>
  items.reduce<Record<string, PantryItem[]>>((groups, item) => {
    const category = item.product.category || 'other';
    (groups[category] = groups[category] || []).push(item);
    return groups;
  }, {});
