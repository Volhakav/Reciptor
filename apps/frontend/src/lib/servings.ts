/**
 * Scales an ingredient amount from the recipe's own servings to the servings
 * the user picked. Rounded to one decimal; never below 0.5 so tiny amounts
 * (a pinch of salt) do not show as 0.
 */
export const scaleAmount = (amount: number, servings: number, baseServings: number): number => {
  const base = baseServings > 0 ? baseServings : 1;
  return Math.max(0.5, Math.round(amount * (servings / base) * 10) / 10);
};
