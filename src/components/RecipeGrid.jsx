import { useMemo } from "react";
import RecipeCard from "./RecipeCard";

export default function RecipeGrid({
  recipes,
  favoriteIds = [],
  onFavorite = () => {},
  ratings = {},
  emptyTitle = "Пока ничего не нашлось",
  emptyText = "Измените запрос или выберите другой фильтр.",
}) {
  const uniqueRecipes = useMemo(
    () => [...new Map(recipes.map((recipe) => [recipe.id, recipe])).values()],
    [recipes],
  );

  if (!uniqueRecipes.length) {
    return (
      <div className="empty-state">
        <span className="empty-emoji" aria-hidden="true">🥣</span>
        <h3>{emptyTitle}</h3>
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="recipe-grid">
      {uniqueRecipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          favorite={favoriteIds.includes(recipe.id)}
          onFavorite={onFavorite}
          rating={ratings[recipe.id]}
        />
      ))}
    </div>
  );
}
