export interface ShoppingListItem {
  id: string;
  productName: string;
  amount?: number | null;
  unit?: string | null;
  checked: boolean;
  addedAt: string;
}

export interface ShoppingListResponse {
  items?: ShoppingListItem[];
}

export interface NewShoppingListItem {
  productName: string;
  amount?: number;
  unit?: string;
}
