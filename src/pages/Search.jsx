import { useEffect, useMemo, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import MovieList from "../components/MovieList";
import SearchBar from "../components/SearchBar";
import { getMovieGenres, getTVGenres, searchCatalog } from "../services/api";

export default function Search({ favorites, ratings, compareIds, onFavorite, onRate, onCompare, onDetails }) {
  const [query, setQuery] = useState("");
  const [mediaType, setMediaType] = useState("all");
  const [genre, setGenre] = useState("");
  const [year, setYear] = useState("");
  const [minRating, setMinRating] = useState("");
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState("");
  const [result, setResult] = useState({ key: "", movies: [], error: "" });
  const currentQuery = query.trim();
  const searchKey = JSON.stringify([currentQuery, mediaType, year]);
  const loading = Boolean(currentQuery) && result.key !== searchKey;
  const matching = result.key === searchKey;
  const movies = useMemo(() => {
    if (!matching) return [];
    return result.movies.filter((movie) => (
      (!genre || movie.genreIds?.includes(Number(genre)))
      && (!year || movie.year === Number(year))
      && (!minRating || movie.rating >= Number(minRating))
    ));
  }, [matching, result.movies, genre, year, minRating]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.allSettled([getMovieGenres(controller.signal), getTVGenres(controller.signal)])
      .then((responses) => {
        if (controller.signal.aborted) return;
        const successful = responses.filter((response) => response.status === "fulfilled");
        setGenres([...new Map(successful.flatMap((response) => response.value).map((item) => [item.id, item])).values()]
          .sort((a, b) => a.name.localeCompare(b.name, "ru")));
        const failure = responses.find((response) => response.status === "rejected");
        if (failure && successful.length === 0) setGenreError(failure.reason?.message || "Не удалось загрузить жанры.");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!currentQuery) return undefined;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      searchCatalog(currentQuery, controller.signal, mediaType, { year })
        .then((moviesResult) => setResult({ key: searchKey, movies: moviesResult, error: "" }))
        .catch((error) => {
          if (error.name !== "AbortError") setResult({ key: searchKey, movies: [], error: error.message });
        });
    }, 300);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [currentQuery, mediaType, searchKey, year]);

  return (
    <main className="content-wrap page search-page">
      <header className="page-title">
        <span className="eyebrow">ПОИСК ПО КАТАЛОГУ TMDB</span>
        <h1>Найди свою историю</h1>
        <p>Ищи фильмы и сериалы по названию. Результаты поступают напрямую из TMDB.</p>
      </header>
      <SearchBar value={query} onChange={setQuery} />
      <section className="filters-panel search-filters" aria-label="Фильтры поиска">
        <div className="filters-grid">
          <label>Искать
            <select value={mediaType} onChange={(event) => setMediaType(event.target.value)}>
              <option value="all">Фильмы и сериалы</option>
              <option value="movie">Только фильмы</option>
              <option value="tv">Только сериалы</option>
            </select>
          </label>
          <label>Жанр
            <select value={genre} onChange={(event) => setGenre(event.target.value)}>
              <option value="">Любой жанр</option>
              {genres.map((item) => <option value={item.id} key={`${item.id}-${item.name}`}>{item.name}</option>)}
            </select>
          </label>
          <label>Год выпуска
            <input type="number" min="1900" max={new Date().getFullYear() + 5} value={year} onChange={(event) => setYear(event.target.value)} placeholder="Любой год" />
          </label>
          <label>Минимальный рейтинг TMDB
            <select value={minRating} onChange={(event) => setMinRating(event.target.value)}>
              <option value="">Любой</option>
              {[5, 6, 7, 8, 9].map((rating) => <option key={rating} value={rating}>От {rating}.0</option>)}
            </select>
          </label>
        </div>
        {genreError && <p className="inline-notice" role="status">{genreError}</p>}
        {(genre || year || minRating) && (
          <button type="button" className="clear-filters" onClick={() => { setGenre(""); setYear(""); setMinRating(""); }}>
            Сбросить фильтры <span aria-hidden="true">×</span>
          </button>
        )}
      </section>
      {!currentQuery ? (
        <div className="empty-state search-prompt"><SearchIcon size={34} /><p>Начни вводить название фильма или сериала.</p></div>
      ) : result.error && matching ? (
        <div className="request-state" role="alert"><span>!</span><p>{result.error}</p></div>
      ) : loading ? (
        <div className="search-loading" role="status">Ищем в каталоге TMDB…</div>
      ) : (
        <MovieList
          title="Результаты поиска"
          subtitle={`ПО ЗАПРОСУ «${currentQuery}»`}
          movies={movies}
          favorites={favorites.map((movie) => movie.id)}
          ratings={ratings}
          compareIds={compareIds}
          onFavorite={onFavorite}
          onRate={onRate}
          onCompare={onCompare}
          onDetails={onDetails}
          emptyText="Ничего не найдено. Попробуй изменить запрос или фильтры."
        />
      )}
    </main>
  );
}
