// Team work - merge of two branches
// Martin Raček, xracekm00
// Adam Ivan, xivanad00

export type Category = {
  id: string;
  name: string;
  colorHex: string | null;
  timeSpentSec: number;
  lastStudiedAt: string | null;
  userId: string;
};

export const DEFAULT_CATEGORY_NAME = "New Category";
export const DEFAULT_CATEGORY_COLOR = "#475569";

// A freshly created category the user hasn't edited yet
export function isDefaultCategory(category: Category): boolean {
  return (
    category.name === DEFAULT_CATEGORY_NAME &&
    category.colorHex === DEFAULT_CATEGORY_COLOR
  );
}
