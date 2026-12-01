import { Check, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ingredientName } from "../data/ingredientNames";

export default function IngredientPicker({ ingredients, selected, onToggle, loading, onFind }) {
  const [query, setQuery] = useState("");
  const shownIngredients = useMemo(() => {
    const filtered = ingredients.filter((ingredient) => (
      ingredient.toLowerCase().includes(query.trim().toLowerCase())
      || ingredientName(ingredient).toLowerCase().includes(query.trim().toLowerCase())
    ));
    if (query.trim()) return filtered.slice(0, 72);

    const common = ["tomato", "chicken", "egg", "potato", "onion", "garlic", "rice", "pasta", "cheese", "carrot", "milk", "flour", "butter", "lemon", "mushroom", "spinach", "avocado", "bread", "salmon"];
    const popular = common
      .map((name) => filtered.find((ingredient) => ingredient.toLowerCase() === name))
      .filter(Boolean);
    const popularNames = new Set(popular);
    return [...popular, ...filtered.filter((ingredient) => !popularNames.has(ingredient))].slice(0, 72);
  },
    [ingredients, query],
  );

  return (
    <section className="ingredient-picker">
      <label className="ingredient-search">
        <Search size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти продукт…"
          aria-label="Поиск ингредиентов"
        />
        {query && <button type="button" aria-label="Очистить поиск" onClick={() => setQuery("")}><X size={16} /></button>}
      </label>
      {loading ? <div className="inline-loading">Загружаем список продуктов…</div> : (
        <div className="ingredient-options">
          {shownIngredients.map((ingredient) => {
            const isSelected = selected.includes(ingredient);
            return (
              <button
                type="button"
                key={ingredient}
                className={`ingredient-option${isSelected ? " selected" : ""}`}
                aria-pressed={isSelected}
                onClick={() => onToggle(ingredient)}
              >
                <span className="ingredient-check">{isSelected && <Check size={13} />}</span>
                {ingredientName(ingredient)}
              </button>
            );
          })}
          {!shownIngredients.length && <p className="muted-copy">Ничего не найдено. Попробуйте другое название.</p>}
        </div>
      )}
      <div className="ingredient-selection-footer">
        <span>Выбрано: <strong>{selected.length}</strong></span>
        <button type="button" className="primary-button" disabled={!selected.length} onClick={onFind}>
          Подобрать рецепты
        </button>
      </div>
    </section>
  );
}
