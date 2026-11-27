export const computeMatch = (recipeIngredients: { name: string }[], pantryNames: string[]) => {
  const pantrySet = new Set(pantryNames.map((n) => n.toLowerCase().trim()));
  const total = recipeIngredients.length;
  const have = recipeIngredients.filter((ing) => {
    const name = ing.name.toLowerCase().trim();
    return (
      pantrySet.has(name) || Array.from(pantrySet).some((p) => name.includes(p) || p.includes(name))
    );
  }).length;
  return { have, total, percent: total > 0 ? Math.round((have / total) * 100) : 0 };
};
