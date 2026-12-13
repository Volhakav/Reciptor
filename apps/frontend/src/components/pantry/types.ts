export interface Product {
  id: string;
  name: string;
  category: string | null;
  defaultUnit: string | null;
  aliases: string[];
}

export interface PantryItem {
  id: string;
  userId: string;
  productId: string;
  amount: number | null;
  unit: string | null;
  notes: string | null;
  product: Product;
}

export interface PantryItemValues {
  amount?: number;
  unit?: string;
  notes?: string;
}
