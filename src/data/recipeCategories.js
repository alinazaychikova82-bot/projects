export const recipeCategories = [
  {
    slug: "breakfast",
    name: "Завтраки",
    apiCategory: "Breakfast",
    image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=85",
    description: "Начните утро вкусно",
  },
  {
    slug: "lunch",
    name: "Обеды",
    apiCategory: "Chicken",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=85",
    description: "Сытные идеи на каждый день",
  },
  {
    slug: "dinner",
    name: "Ужины",
    apiCategory: "Beef",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=85",
    description: "Тёплый вечер за столом",
  },
  {
    slug: "desserts",
    name: "Десерты",
    apiCategory: "Dessert",
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=85",
    description: "Немного сладкого счастья",
  },
  {
    slug: "salads",
    name: "Салаты",
    apiCategory: "Vegetarian",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85",
    description: "Свежо, ярко и легко",
  },
  {
    slug: "soups",
    name: "Супы",
    apiCategory: "Starter",
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=85",
    description: "Уютные супы и бульоны",
  },
  {
    slug: "baking",
    name: "Выпечка",
    apiCategory: "Side",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=85",
    description: "Аромат из духовки",
  },
  {
    slug: "drinks",
    name: "Напитки",
    apiCategory: "Miscellaneous",
    image: "https://images.unsplash.com/photo-1513558161293-csad7fd36cb?auto=format&fit=crop&w=800&q=85",
    description: "Освежающие сочетания",
  },
  {
    slug: "vegetarian",
    name: "Вегетарианские блюда",
    apiCategory: "Vegetarian",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=85",
    description: "Растительные блюда с характером",
  },
];

const translatedCategories = {
  beef: "Говядина",
  breakfast: "Завтрак",
  chicken: "Курица",
  dessert: "Десерт",
  goat: "Козлятина",
  lamb: "Баранина",
  miscellaneous: "Разное",
  pasta: "Паста",
  pork: "Свинина",
  seafood: "Морепродукты",
  side: "Гарнир",
  starter: "Закуска",
  vegan: "Веганское",
  vegetarian: "Вегетарианское",
};

export function recipeCategoryName(category) {
  return translatedCategories[category?.toLowerCase()] || category || "Рецепт";
}
