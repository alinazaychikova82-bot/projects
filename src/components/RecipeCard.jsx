import { Clock3, Heart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { ingredientName } from "../data/ingredientNames";
import { recipeCategoryName } from "../data/recipeCategories";

export default function RecipeCard({ recipe, favorite, onFavorite, rating }) {
  return (
    <article className="recipe-card">
      <Link className="recipe-card-image" to={`/recipe/${recipe.id}`} aria-label={`Открыть рецепт: ${recipe.title}`}>
        <img src={recipe.image} alt={recipe.title} loading="lazy" />
        <span className="recipe-time"><Clock3 size={14} /> ~{recipe.prepMinutes} мин</span>
      </Link>
      <button
        type="button"
        className={`favorite-button${favorite ? " is-favorite" : ""}`}
        aria-label={favorite ? "Удалить из избранного" : "Добавить в избранное"}
        aria-pressed={favorite}
        onClick={() => onFavorite(recipe)}
      >
        <Heart size={18} fill={favorite ? "currentColor" : "none"} />
      </button>
      <div className="recipe-card-body">
        <div className="recipe-card-meta">
          <span>{recipeCategoryName(recipe.category)}</span>
          <span className="recipe-rating">
            <Star size={14} fill={rating ? "currentColor" : "none"} />
            {rating ? `${rating}/5` : "Оцените"}
          </span>
        </div>
        <Link className="recipe-card-title" to={`/recipe/${recipe.id}`}>{recipe.title}</Link>
        <p>{recipe.ingredients.slice(0, 3).map((ingredient) => ingredientName(ingredient.name)).join(" · ") || "Подробный рецепт внутри"}</p>
      </div>
    </article>
  );
}
