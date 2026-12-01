import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownWideNarrow, ArrowLeft, ArrowRight, ChefHat, Check, Clock3, Heart, Leaf,
  Minus, Play, Plus, SlidersHorizontal, Sparkles, Star, UtensilsCrossed,
} from "lucide-react";
import {
  BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams,
} from "react-router-dom";
import CategoryCard from "./components/CategoryCard";
import IngredientPicker from "./components/IngredientPicker";
import RecipeGrid from "./components/RecipeGrid";
import SearchBar from "./components/SearchBar";
import { recipeCategories, recipeCategoryName } from "./data/recipeCategories";
import { ingredientName } from "./data/ingredientNames";
import {
  getIngredients, getRandomRecipes, getRecipe, getRecipesByCategory,
  getRecipesByIngredient, searchRecipes,
} from "./services/recipeApi";
import "./App.css";

function readStorage(key, fallback) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    return stored ?? fallback;
  } catch {
    return fallback;
  }
}

function usePageTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
}

function Loading({ label = "Ищем вкусное…" }) {
  return <div className="loading-state" role="status"><span className="loader" />{label}</div>;
}

function ErrorState({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="error-state" role="alert">
      <span>Не удалось загрузить рецепты</span>
      <p>{error}</p>
      {onRetry && <button type="button" className="text-button" onClick={onRetry}>Попробовать ещё раз</button>}
    </div>
  );
}

function PageIntro({ eyebrow, title, description, children }) {
  return (
    <section className="page-intro">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </section>
  );
}

function Header({ favoriteCount }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { to: "/", text: "Главная", end: true },
    { to: "/recipes", text: "Все рецепты" },
    { to: "/my-products", text: "Мои продукты" },
    { to: "/categories", text: "Категории" },
  ];
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="WhatToCook — на главную">
          <span className="brand-icon"><UtensilsCrossed size={19} /></span>
          <span>WhatToCook<span className="brand-dot">.</span></span>
        </Link>
        <button
          type="button"
          className="mobile-menu-button"
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
        <nav className={`main-nav${menuOpen ? " nav-open" : ""}`} aria-label="Главная навигация">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >{link.text}</NavLink>
          ))}
          <NavLink className={({ isActive }) => `nav-favorites${isActive ? " active" : ""}`} to="/favorites" onClick={() => setMenuOpen(false)}>
            <Heart size={17} /> Избранное{favoriteCount > 0 && <span>{favoriteCount}</span>}
          </NavLink>
        </nav>
        <Link className="header-cta" to="/my-products"><Sparkles size={16} /> Подобрать блюдо</Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link className="brand footer-brand" to="/"><span className="brand-icon"><UtensilsCrossed size={17} /></span>WhatToCook<span className="brand-dot">.</span></Link>
        <p>Пусть каждый день будет вкусным.</p>
        <a href="https://www.themealdb.com/" target="_blank" rel="noreferrer">Рецепты предоставлены TheMealDB ↗</a>
      </div>
    </footer>
  );
}

function HomePage({ favoriteIds, onFavorite, ratings }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPopular() {
    setLoading(true);
    setError("");
    try {
      setRecipes(await getRandomRecipes());
    } catch (requestError) {
      if (requestError.name !== "AbortError") setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    getRandomRecipes(controller.signal)
      .then(setRecipes)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <main>
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-kicker"><span /> Идеи для вашего стола</span>
          <h1>Что сегодня<br />приготовим<span>?</span></h1>
          <p>Вдохновение для вкусных дней — от простого завтрака до ужина, который соберёт всех за столом.</p>
          <SearchBar />
          <div className="hero-note"><span className="hero-note-avatars">✦ ✿</span> Тысячи идей для домашней кухни</div>
        </div>
        <div className="hero-photo">
          <img src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1400&q=90" alt="Разнообразные свежие продукты для приготовления" />
          <div className="hero-photo-label"><span>✦</span><div><strong>Вкус начинается дома</strong><small>Найдите свой новый любимый рецепт</small></div></div>
          <div className="hero-photo-sticker">С любовью<br />к еде <span>♥</span></div>
        </div>
        <div className="hero-decor hero-decor-one">✳</div>
        <div className="hero-decor hero-decor-two">✳</div>
      </section>

      <section className="home-section home-categories section-wrap">
        <div className="section-heading">
          <div><span className="eyebrow">Вдохновение на каждый день</span><h2>Что хочется сегодня?</h2></div>
          <Link className="view-all-link" to="/categories">Все категории <ArrowRight size={17} /></Link>
        </div>
        <div className="category-grid">
          {recipeCategories.slice(0, 6).map((category) => <CategoryCard key={category.slug} category={category} />)}
        </div>
      </section>

      <section className="ingredient-banner section-wrap">
        <div className="ingredient-banner-copy">
          <span className="eyebrow"><Leaf size={15} /> Меньше отходов, больше вкуса</span>
          <h2>Что можно приготовить<br />из того, что есть дома?</h2>
          <p>Выберите продукты из холодильника — мы подскажем блюда и покажем, чего не хватает.</p>
          <Link className="primary-button" to="/my-products">Выбрать продукты <ArrowRight size={17} /></Link>
        </div>
        <div className="ingredient-banner-visual" aria-hidden="true">
          <span className="ingredient-float ingredient-float-one">🥑</span>
          <span className="ingredient-float ingredient-float-two">🍅</span>
          <span className="ingredient-float ingredient-float-three">🥕</span>
          <span className="ingredient-float ingredient-float-four">🥬</span>
          <span className="ingredient-plate">🥗</span>
        </div>
      </section>

      <section className="home-section section-wrap">
        <div className="section-heading">
          <div><span className="eyebrow">Наш выбор для вас</span><h2>Популярные рецепты</h2></div>
          <Link className="view-all-link" to="/recipes">Все рецепты <ArrowRight size={17} /></Link>
        </div>
        {loading && <Loading label="Подбираем популярные рецепты…" />}
        <ErrorState error={error} onRetry={loadPopular} />
        {!loading && !error && <RecipeGrid recipes={recipes.slice(0, 6)} favoriteIds={favoriteIds} onFavorite={onFavorite} ratings={ratings} />}
      </section>
      <section className="home-bottom-cta">
        <div><span className="eyebrow">Готовы к экспериментам?</span><h2>Ваш следующий любимый рецепт уже ждёт.</h2></div>
        <Link className="light-button" to="/recipes">Смотреть рецепты <ArrowRight size={17} /></Link>
      </section>
    </main>
  );
}

function RecipesPage({ favoriteIds, onFavorite, ratings }) {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [category, setCategory] = useState("");
  const [timeLimit, setTimeLimit] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const request = query.trim()
      ? searchRecipes(query.trim(), controller.signal)
      : category
        ? getRecipesByCategory(recipeCategories.find((item) => item.slug === category)?.apiCategory || category, controller.signal)
        : getRandomRecipes(controller.signal);
    request
      .then((items) => {
        setError("");
        setRecipes(items);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, category, retry]);

  const filteredRecipes = useMemo(() => recipes.filter((recipe) => {
    const selectedCategory = recipeCategories.find((item) => item.slug === category);
    if (selectedCategory && recipe.category.toLowerCase() !== selectedCategory.apiCategory.toLowerCase()) return false;
    if (timeLimit && recipe.prepMinutes > Number(timeLimit)) return false;
    const ingredientCount = recipe.ingredients.length;
    if (difficulty === "easy" && (ingredientCount ? ingredientCount > 8 : recipe.prepMinutes > 35)) return false;
    if (difficulty === "medium" && (ingredientCount
      ? ingredientCount < 5 || ingredientCount > 10
      : recipe.prepMinutes <= 25 || recipe.prepMinutes > 55)) return false;
    if (difficulty === "hard" && (ingredientCount ? ingredientCount < 9 : recipe.prepMinutes <= 35)) return false;
    return true;
  }), [recipes, timeLimit, difficulty, category]);

  return (
    <main className="page-shell">
      <PageIntro eyebrow="Каталог WhatToCook" title={query ? `Результаты поиска: «${query}»` : "Все рецепты"} description="Найдите вдохновение для следующего завтрака, обеда или уютного ужина.">
        <SearchBar key={query} initialValue={query} compact />
      </PageIntro>
      <div className="filters-panel">
        <span className="filter-label"><SlidersHorizontal size={17} /> Фильтры</span>
        <label><span>Категория</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Все категории</option>{recipeCategories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
        <label><span>Время</span><select value={timeLimit} onChange={(event) => setTimeLimit(event.target.value)}><option value="">Любое</option><option value="30">До 30 минут</option><option value="45">До 45 минут</option><option value="60">До 60 минут</option></select></label>
        <label><span>Сложность</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="">Любая</option><option value="easy">Легко</option><option value="medium">Средне</option><option value="hard">Сложно</option></select></label>
        {(category || timeLimit || difficulty) && <button className="reset-filters" type="button" onClick={() => { setCategory(""); setTimeLimit(""); setDifficulty(""); }}>Сбросить</button>}
      </div>
      <div className="list-result-count"><span>{loading ? "Загружаем рецепты…" : `Рецептов: ${filteredRecipes.length}`}</span><span className="estimate-note"><Clock3 size={14} /> Время приготовления указано примерно</span></div>
      {loading && <Loading />}
      <ErrorState error={error} onRetry={() => setRetry((value) => value + 1)} />
      {!loading && !error && <RecipeGrid recipes={filteredRecipes} favoriteIds={favoriteIds} onFavorite={onFavorite} ratings={ratings} emptyTitle="Рецептов не найдено" emptyText="Попробуйте изменить запрос или сбросить фильтры." />}
    </main>
  );
}

function CategoriesPage() {
  return (
    <main className="page-shell">
      <PageIntro eyebrow="Подберите по настроению" title="Категории блюд" description="От быстрого завтрака до неспешного десерта — выбирайте, что вам по душе." />
      <div className="category-grid category-grid-large">{recipeCategories.map((category) => <CategoryCard key={category.slug} category={category} />)}</div>
    </main>
  );
}

function CategoryPage({ favoriteIds, onFavorite, ratings }) {
  const { slug } = useParams();
  const category = recipeCategories.find((item) => item.slug === slug);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!category) return undefined;
    const controller = new AbortController();
    getRecipesByCategory(category.apiCategory, controller.signal)
      .then((items) => {
        setError("");
        setRecipes(items);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [category, retry]);

  if (!category) return <NotFound />;
  return (
    <main className="page-shell">
      <Link to="/categories" className="back-link"><ArrowLeft size={16} /> Все категории</Link>
      <PageIntro eyebrow="Подборка рецептов" title={category.name} description={category.description} />
      {loading && <Loading />}
      <ErrorState error={error} onRetry={() => setRetry((value) => value + 1)} />
      {!loading && !error && <RecipeGrid recipes={recipes} favoriteIds={favoriteIds} onFavorite={onFavorite} ratings={ratings} />}
    </main>
  );
}

function ProductsPage({ favoriteIds, onFavorite, ratings }) {
  const [ingredients, setIngredients] = useState([]);
  const [selected, setSelected] = useState(() => readStorage("whattocook-products", []));
  const [loadingIngredients, setLoadingIngredients] = useState(true);
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getIngredients(controller.signal)
      .then(setIngredients)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingIngredients(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    localStorage.setItem("whattocook-products", JSON.stringify(selected));
  }, [selected]);

  function toggleIngredient(ingredient) {
    setSelected((current) => current.includes(ingredient)
      ? current.filter((item) => item !== ingredient)
      : [...current, ingredient]);
  }

  async function findRecipes() {
    setFinding(true);
    setError("");
    setHasSearched(true);
    try {
      const lists = await Promise.all(selected.map((ingredient) => getRecipesByIngredient(ingredient)));
      const matchCounts = new Map();
      lists.forEach((list) => list.forEach((recipe) => {
        matchCounts.set(recipe.id, (matchCounts.get(recipe.id) || 0) + 1);
      }));
      const candidates = new Map(lists.flat().map((recipe) => [recipe.id, recipe]));
      const matches = [...candidates.values()]
        .sort((a, b) => matchCounts.get(b.id) - matchCounts.get(a.id))
        .slice(0, 8);
      const fullRecipes = (await Promise.all(matches.map((recipe) => getRecipe(recipe.id).then((detail) => detail[0])))).filter(Boolean);
      setResults(fullRecipes.map((recipe) => ({
        ...recipe,
        availableIngredients: recipe.ingredients.filter((item) => selected.some((picked) => picked.toLowerCase() === item.name.toLowerCase())).map((item) => item.name),
        missingIngredients: recipe.ingredients.filter((item) => !selected.some((picked) => picked.toLowerCase() === item.name.toLowerCase())).map((item) => item.name),
      })));
    } catch (requestError) {
      setError(requestError.message || "Не получилось подобрать рецепты. Попробуйте ещё раз.");
    } finally {
      setFinding(false);
    }
  }

  return (
    <main className="page-shell products-page">
      <PageIntro eyebrow="Умный помощник" title="Мои продукты" description="Отметьте продукты, которые уже есть дома. Найдём рецепты и подскажем, что осталось докупить." />
      <div className="products-layout">
        <div>
          <div className="products-card-heading"><h2>Что есть в холодильнике?</h2><span>Выберите несколько</span></div>
          <IngredientPicker ingredients={ingredients} selected={selected} onToggle={toggleIngredient} loading={loadingIngredients} onFind={findRecipes} />
          <p className="api-language-note">Названия продуктов берутся из международного каталога TheMealDB.</p>
        </div>
        <aside className="products-tip">
          <div className="tip-icon"><ChefHat size={22} /></div>
          <span className="eyebrow">Маленький лайфхак</span>
          <h3>Готовьте из того, что уже есть</h3>
          <p>Чем больше продуктов выберете, тем точнее будут совпадения. Список можно менять в любой момент.</p>
          <div className="tip-ingredient-row"><span>🍋</span><span>🥚</span><span>🥑</span><span>🥦</span></div>
        </aside>
      </div>
      {error && <ErrorState error={error} />}
      {finding && <Loading label="Ищем рецепты по вашим продуктам…" />}
      {hasSearched && !finding && !error && (
        <section className="product-results">
          <div className="section-heading"><div><span className="eyebrow">Подборка по вашему холодильнику</span><h2>Можно приготовить</h2></div></div>
          {results.length ? (
            <>
              <p className="matching-note"><Check size={16} /> Показываем, что уже есть и чего не хватает для каждого рецепта.</p>
              <div className="recipe-grid">
                {results.map((recipe) => (
                  <div className="product-recipe-wrap" key={recipe.id}>
                    <RecipeGrid recipes={[recipe]} favoriteIds={favoriteIds} onFavorite={onFavorite} ratings={ratings} />
                    <div className="product-ingredient-info">
                      <p><Check size={14} /> Уже есть: {recipe.availableIngredients.map(ingredientName).join(", ") || "—"}</p>
                      <p><Plus size={14} /> Докупить: {recipe.missingIngredients.map(ingredientName).join(", ") || "ничего — всё готово!"}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="empty-state"><span className="empty-emoji">🧺</span><h3>Рецепты не найдены</h3><p>Попробуйте выбрать другие продукты — мы ищем блюда, в которых используется хотя бы один из них.</p></div>}
        </section>
      )}
    </main>
  );
}

function FavoritesPage({ favorites, favoriteIds, onFavorite, ratings }) {
  return (
    <main className="page-shell">
      <PageIntro eyebrow="Сохранённое" title="Избранное" description="Все рецепты, которые хочется приготовить снова." />
      <RecipeGrid
        recipes={favorites}
        favoriteIds={favoriteIds}
        onFavorite={onFavorite}
        ratings={ratings}
        emptyTitle="Здесь пока пусто"
        emptyText="Нажмите на сердечко у понравившегося рецепта — и он появится здесь."
      />
    </main>
  );
}

function formatMeasure(measure, servings) {
  const factor = servings / 2;
  const match = measure.match(/^(?:(\d+)\s+)?(\d+\s*\/\s*\d+|\d+(?:\.\d+)?)(.*)$/);
  if (!match || factor === 1) return measure;
  const rawAmount = match[2].replace(/\s/g, "");
  const fraction = rawAmount.includes("/")
    ? rawAmount.split("/").map(Number).reduce((numerator, denominator) => numerator / denominator)
    : Number(rawAmount);
  const amount = ((Number(match[1]) || 0) + fraction) * factor;
  const formatted = Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${formatted}${match[3]}`;
}

function RecipePage({ favoriteIds, onFavorite, ratings, onRate }) {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [servings, setServings] = useState(2);
  const [retry, setRetry] = useState(0);
  const isFavorite = favoriteIds.includes(id);

  useEffect(() => {
    const controller = new AbortController();
    getRecipe(id, controller.signal)
      .then((items) => {
        setError("");
        if (!items.length) throw new Error("Такого рецепта не существует. Возможно, он был удалён из каталога.");
        setRecipe(items[0]);
        return items[0].category ? getRecipesByCategory(items[0].category, controller.signal) : [];
      })
      .then((items) => setSimilar(items.filter((item) => item.id !== id).slice(0, 4)))
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id, retry]);

  if (loading || (recipe && recipe.id !== id && !error)) return <main className="page-shell"><Loading label="Открываем рецепт…" /></main>;
  if (error || !recipe) return <main className="page-shell"><ErrorState error={error || "Рецепт не найден."} onRetry={() => setRetry((value) => value + 1)} /><Link className="primary-button" to="/recipes">К рецептам</Link></main>;

  return (
    <main className="recipe-detail-page">
      <div className="detail-back-row"><Link to="/recipes" className="back-link"><ArrowLeft size={16} /> Все рецепты</Link><span>{recipeCategoryName(recipe.category)} {recipe.area && `· ${recipe.area}`}</span></div>
      <section className="recipe-detail-hero">
        <div className="detail-image"><img src={recipe.image} alt={recipe.title} /><span className="detail-image-label"><Sparkles size={14} /> Идея дня</span></div>
        <div className="detail-heading">
          <span className="eyebrow">Рецепт из коллекции WhatToCook</span>
          <h1>{recipe.title}</h1>
          <p className="detail-description">Вдохновляющее блюдо для домашнего стола. Подготовьте продукты, следуйте шагам — и наслаждайтесь результатом.</p>
          <p className="recipe-data-note">Некоторые названия ингредиентов и шаги приводятся в оригинале каталога.</p>
          <div className="detail-meta">
            <span><Clock3 size={17} /><strong>~{recipe.prepMinutes} мин</strong><small>примерно</small></span>
            <span><ArrowDownWideNarrow size={17} /><strong>{recipe.ingredients.length > 8 ? "Средне" : "Легко"}</strong><small>сложность</small></span>
            <span><UtensilsCrossed size={17} /><strong>{servings}</strong><small>порции</small></span>
          </div>
          <div className="rating-action">
            <span>Ваша оценка:</span>
            {[1, 2, 3, 4, 5].map((score) => (
              <button type="button" key={score} aria-label={`Оценить на ${score}`} aria-pressed={ratings[id] === score} onClick={() => onRate(id, score)}>
                <Star size={19} fill={ratings[id] >= score ? "currentColor" : "none"} />
              </button>
            ))}
            <span className="rating-result">{ratings[id] ? `${ratings[id]} из 5` : "пока нет оценки"}</span>
          </div>
          <button type="button" className={`save-recipe-button${isFavorite ? " saved" : ""}`} onClick={() => onFavorite(recipe)}>
            <Heart size={17} fill={isFavorite ? "currentColor" : "none"} /> {isFavorite ? "В избранном" : "Добавить в избранное"}
          </button>
        </div>
      </section>
      <section className="youtube-recipe-section">
        <div className="youtube-section-heading">
          <span className="eyebrow">Смотрите и готовьте</span>
          <h2>Видео: как приготовить</h2>
        </div>
        {recipe.youtubeVideoId ? (
          <>
            <div className="youtube-player">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${recipe.youtubeVideoId}`}
                title={`Видео-рецепт: ${recipe.title}`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="youtube-video-footer">
              <a href={`https://www.youtube.com/watch?v=${recipe.youtubeVideoId}`} target="_blank" rel="noreferrer">
                Открыть видео на YouTube <ArrowRight size={15} />
              </a>
            </div>
          </>
        ) : (
          <div className="youtube-fallback">
            <span className="youtube-play-icon"><Play size={22} fill="currentColor" /></span>
            <div>
              <strong>Видео для этого рецепта пока не добавлено</strong>
              <p>Поищите на YouTube пошаговое видео по названию блюда.</p>
            </div>
            <a
              className="youtube-search-button"
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${recipe.title} recipe`)}`}
              target="_blank"
              rel="noreferrer"
            >
              Найти на YouTube <ArrowRight size={16} />
            </a>
          </div>
        )}
      </section>
      <section className="recipe-instructions-layout">
        <div className="ingredients-card">
          <div className="ingredients-card-heading"><div><span className="eyebrow">Всё необходимое</span><h2>Ингредиенты</h2></div><div className="serving-control"><button type="button" aria-label="Уменьшить порции" disabled={servings <= 1} onClick={() => setServings((value) => Math.max(1, value - 1))}><Minus size={15} /></button><span>{servings} порц.</span><button type="button" aria-label="Увеличить порции" onClick={() => setServings((value) => Math.min(20, value + 1))}><Plus size={15} /></button></div></div>
          <ul className="ingredient-list">{recipe.ingredients.map((item, index) => <li key={`${item.name}-${index}`}><span>{ingredientName(item.name)}</span><strong>{formatMeasure(item.measure, servings)}</strong></li>)}</ul>
        </div>
        <div className="steps-card">
          <span className="eyebrow">Шаг за шагом</span><h2>Как приготовить</h2>
          {recipe.instructions.length ? <ol className="instruction-list">{recipe.instructions.map((step, index) => <li key={`${index}-${step.slice(0, 14)}`}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>)}</ol> : <p className="muted-copy">Инструкция пока не добавлена в источник рецепта.</p>}
          {recipe.source && <a className="source-link" href={recipe.source} target="_blank" rel="noreferrer">Источник рецепта ↗</a>}
        </div>
      </section>
      <section className="similar-section"><div className="section-heading"><div><span className="eyebrow">Если хочется ещё</span><h2>Похожие рецепты</h2></div><Link className="view-all-link" to="/recipes">Все рецепты <ArrowRight size={17} /></Link></div><RecipeGrid recipes={similar} favoriteIds={favoriteIds} onFavorite={onFavorite} ratings={ratings} emptyTitle="Похожие рецепты скоро появятся" /></section>
    </main>
  );
}

function NotFound() {
  const navigate = useNavigate();
  return <main className="page-shell not-found"><div className="empty-state"><span className="empty-emoji">🍽️</span><h2>Кажется, эта страница убежала на кухню</h2><p>Но другие вкусные идеи уже ждут вас.</p><button className="primary-button" type="button" onClick={() => navigate("/")}>На главную <ArrowRight size={16} /></button></div></main>;
}

function AppContent() {
  usePageTop();
  const location = useLocation();
  const [favorites, setFavorites] = useState(() => readStorage("whattocook-favorites", []));
  const [ratings, setRatings] = useState(() => readStorage("whattocook-ratings", {}));
  const [toast, setToast] = useState("");
  const favoriteIds = useMemo(() => favorites.map((recipe) => recipe.id), [favorites]);

  useEffect(() => localStorage.setItem("whattocook-favorites", JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem("whattocook-ratings", JSON.stringify(ratings)), [ratings]);
  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function toggleFavorite(recipe) {
    const exists = favorites.some((item) => item.id === recipe.id);
    setFavorites((current) => exists ? current.filter((item) => item.id !== recipe.id) : [recipe, ...current]);
    setToast(exists ? "Рецепт удалён из избранного" : "Рецепт добавлен в избранное");
  }

  function rateRecipe(id, score) {
    setRatings((current) => ({ ...current, [id]: score }));
    setToast("Ваша оценка сохранена");
  }

  const pageProps = { favoriteIds, onFavorite: toggleFavorite, ratings };
  return (
    <div className="app">
      <Header favoriteCount={favorites.length} />
      {toast && <div className="toast-message" role="status"><Check size={16} />{toast}</div>}
      <Routes key={`${location.pathname}${location.search}`}>
        <Route path="/" element={<HomePage {...pageProps} />} />
        <Route path="/recipes" element={<RecipesPage {...pageProps} />} />
        <Route path="/my-products" element={<ProductsPage {...pageProps} />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:slug" element={<CategoryPage {...pageProps} />} />
        <Route path="/favorites" element={<FavoritesPage favorites={favorites} {...pageProps} />} />
        <Route path="/recipe/:id" element={<RecipePage {...pageProps} onRate={rateRecipe} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default function App() {
  return <BrowserRouter><AppContent /></BrowserRouter>;
}
