const API_BASE = "https://www.themealdb.com/api/json/v1/1";
const REQUEST_TIMEOUT_MS = 15000;
const searchTranslations = {
  "блины": "pancake",
  "борщ": "soup",
  "говядина": "beef",
  "десерт": "dessert",
  "завтрак": "breakfast",
  "курица": "chicken",
  "макароны": "pasta",
  "мясо": "beef",
  "обед": "lunch",
  "омлет": "omelette",
  "паста": "pasta",
  "пельмени": "dumpling",
  "пицца": "pizza",
  "помидор": "tomato",
  "помидоры": "tomato",
  "помидорами": "tomato",
  "рыба": "fish",
  "салат": "salad",
  "суп": "soup",
  "сыр": "cheese",
  "ужин": "dinner",
  "яйца": "egg",
};

async function request(path, signal) {
  const controller = new AbortController();
  let timedOut = false;
  const forwardAbort = () => controller.abort(signal.reason);
  if (signal?.aborted) {
    forwardAbort();
  } else {
    signal?.addEventListener("abort", forwardAbort, { once: true });
  }
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${API_BASE}/${path}`, { signal: controller.signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timedOut) {
      throw new Error("Каталог рецептов не ответил за 15 секунд. Проверьте подключение и повторите.", { cause: error });
    }
    if (error.name === "AbortError") throw error;
    throw new Error("Не удалось подключиться к каталогу рецептов. Проверьте интернет и попробуйте ещё раз.", { cause: error });
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", forwardAbort);
  }

  if (!response.ok) {
    throw new Error(`Каталог рецептов вернул ошибку ${response.status}. Попробуйте позже.`);
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Каталог рецептов вернул некорректный ответ. Попробуйте позже.", { cause: error });
  }
  if (data?.meals === null) return [];
  if (!Array.isArray(data?.meals)) {
    throw new Error("Каталог рецептов вернул неожиданный формат данных. Попробуйте позже.");
  }
  return data.meals;
}

export function normalizeRecipe(meal) {
  const ingredients = [];
  for (let index = 1; index <= 20; index += 1) {
    const name = meal[`strIngredient${index}`]?.trim();
    if (name) {
      ingredients.push({
        name,
        measure: meal[`strMeasure${index}`]?.trim() || "по вкусу",
      });
    }
  }

  const id = String(meal.idMeal);
  const prepMinutes = ingredients.length
    ? Math.min(90, Math.max(15, 15 + ingredients.length * 3 + (Number(id.slice(-1)) % 10)))
    : 30;
  return {
    id,
    title: meal.strMeal || "Рецепт без названия",
    image: meal.strMealThumb || "",
    category: meal.strCategory || "",
    area: meal.strArea || "",
    instructions: (meal.strInstructions || "").split(/\r?\n/).map((step) => step.trim()).filter(Boolean),
    ingredients,
    tags: meal.strTags?.split(",").map((tag) => tag.trim()).filter(Boolean) || [],
    source: meal.strSource || "",
    youtubeVideoId: getYouTubeVideoId(meal.strYoutube || ""),
    prepMinutes,
  };
}

function getYouTubeVideoId(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";

    const host = url.hostname.toLowerCase();
    let id = "";
    if (host === "youtu.be") {
      id = url.pathname.split("/").filter(Boolean)[0] || "";
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      id = url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] || "";
    }

    return /^[\w-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}

async function normalizedRequest(path, signal) {
  const meals = await request(path, signal);
  return meals.map(normalizeRecipe);
}

export function searchRecipes(query, signal) {
  const words = query.split(/\s+/);
  const translatedWords = words.map((word) => searchTranslations[word.toLowerCase()]).filter(Boolean);
  const translatedQuery = /[а-яё]/i.test(query) && translatedWords.length
    ? translatedWords[0]
    : query;
  return normalizedRequest(`search.php?s=${encodeURIComponent(translatedQuery)}`, signal);
}

export function getRecipe(id, signal) {
  return normalizedRequest(`lookup.php?i=${encodeURIComponent(id)}`, signal);
}

export function getRecipesByCategory(category, signal) {
  return normalizedRequest(`filter.php?c=${encodeURIComponent(category)}`, signal)
    .then((recipes) => recipes.map((recipe) => ({ ...recipe, category: recipe.category || category })));
}

export function getRecipesByIngredient(ingredient, signal) {
  return normalizedRequest(`filter.php?i=${encodeURIComponent(ingredient)}`, signal);
}

export function getRandomRecipes(signal) {
  const categories = ["Chicken", "Vegetarian", "Dessert", "Seafood"];
  return Promise.all(categories.map((category) => getRecipesByCategory(category, signal)))
    .then((lists) => {
      const recipes = [...new Map(lists.flat().map((recipe) => [recipe.id, recipe])).values()];
      for (let index = recipes.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1));
        [recipes[index], recipes[other]] = [recipes[other], recipes[index]];
      }
      return recipes.slice(0, 12);
    });
}

export async function getIngredients(signal) {
  const meals = await request("list.php?i=list", signal);
  return meals.map((meal) => meal.strIngredient).filter(Boolean).sort((a, b) => a.localeCompare(b));
}
