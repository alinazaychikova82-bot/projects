import { useEffect, useMemo, useState } from "react";
import {
  discoverMovies,
  getMovieGenres,
} from "../services/api";
import MovieList from "../components/MovieList";
import RequestState from "../components/RequestState";

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 76 }, (_, index) => currentYear - index);

export default function Discover({
  favorites,
  ratings,
  onFavorite,
  onRate,
  onCompare,
  compareIds,
  onDetails,
}) {
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState("");
  const [genre, setGenre] = useState("");
  const [year, setYear] = useState("");
  const [minRating, setMinRating] = useState("");
  const [sort, setSort] = useState("popularity.desc");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [result, setResult] = useState({ key: "", movies: [], error: "" });
  const [reload, setReload] = useState(0);
  const filterKey = JSON.stringify({ genre, year, minRating, sort, page, reload });
  const movies = result.key === filterKey ? result.movies : [];
  const loading = result.key !== filterKey;
  const error = result.key === filterKey ? result.error : "";

  useEffect(() => {
    const controller = new AbortController();
    getMovieGenres(controller.signal)
      .then(setGenres)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setGenreError(requestError.message);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    discoverMovies({
      with_genres: genre || undefined,
      primary_release_year: year || undefined,
      "vote_average.gte": minRating || undefined,
      "vote_count.gte": sort === "vote_average.desc" ? 100 : undefined,
      sort_by: sort,
      page,
    }, controller.signal)
      .then((response) => {
        setResult((current) => ({
          key: filterKey,
          movies: page === 1 ? response.results : [...(current.key === JSON.stringify({ genre, year, minRating, sort, page: page - 1, reload }) ? current.movies : []), ...response.results],
          error: "",
        }));
        setHasMore(page < Number(response.total_pages || 1));
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setResult({ key: filterKey, movies: [], error: requestError.message });
      });

    return () => controller.abort();
  }, [genre, year, minRating, sort, page, reload, filterKey]);

  const activeFilters = useMemo(
    () => Boolean(genre || year || minRating || sort !== "popularity.desc"),
    [genre, year, minRating, sort]
  );

  function resetFilters() {
    setGenre("");
    setYear("");
    setMinRating("");
    setSort("popularity.desc");
    setPage(1);
  }

  return (
    <main className="content-wrap page discover-page">
      <header className="page-title">
        <span className="eyebrow">КАТАЛОГ TMDB</span>
        <h1>Найди свой следующий фильм</h1>
        <p>Настрой фильтры по жанру, году и рейтингу — подборка обновится автоматически.</p>
      </header>

      <section className="filters-panel" aria-label="Фильтры каталога">
        <div className="filters-grid discover-filters">
          <label>Жанр
            <select value={genre} onChange={(event) => { setGenre(event.target.value); setPage(1); }}>
              <option value="">Все жанры</option>
              {genres.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label>Год выпуска
            <select value={year} onChange={(event) => { setYear(event.target.value); setPage(1); }}>
              <option value="">Любой год</option>
              {years.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label>Минимальный рейтинг
            <select value={minRating} onChange={(event) => { setMinRating(event.target.value); setPage(1); }}>
              <option value="">Любой</option>
              {[5, 6, 7, 8, 9].map((item) => <option key={item} value={item}>От {item}.0</option>)}
            </select>
          </label>
          <label>Сортировка
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
              <option value="popularity.desc">Популярные</option>
              <option value="vote_average.desc">По рейтингу</option>
              <option value="primary_release_date.desc">Сначала новые</option>
              <option value="revenue.desc">По сборам</option>
              <option value="original_title.asc">По алфавиту</option>
            </select>
          </label>
        </div>
        {activeFilters && <button className="clear-filters" type="button" onClick={resetFilters}>Сбросить фильтры <span aria-hidden="true">×</span></button>}
        {genreError && genreError !== error && <p className="inline-notice" role="status">{genreError}</p>}
      </section>

      <section className="results-section">
        <div className="section-heading">
          <div><span className="eyebrow">ПОДБОРКА ПО ПАРАМЕТРАМ</span><h2>Фильмы</h2></div>
          {!loading && !error && <span className="welcome-note">Найдено: {movies.length}</span>}
        </div>
        <RequestState loading={loading} error={error} onRetry={() => { setPage(1); setReload((count) => count + 1); }} />
        {!loading && !error && (
          <>
            <MovieList
              movies={movies}
              favorites={favorites.map((movie) => movie.id)}
              ratings={ratings}
              onFavorite={onFavorite}
              onRate={onRate}
              onCompare={onCompare}
              compareIds={compareIds}
              onDetails={onDetails}
              emptyText="По выбранным фильтрам ничего не нашлось. Попробуй изменить параметры."
            />
            {hasMore && (
              <div className="load-more-wrap">
                <button type="button" className="secondary-button" onClick={() => setPage((current) => current + 1)}>
                  Загрузить ещё
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
