import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  discoverMovies,
  getNowPlayingMovies,
  getMovieRecommendations,
  getPopularMovies,
  getPopularSeries,
  getTopRatedMovies,
  getTrendingMovies,
  getUpcomingMovies,
  getMovieGenres,
  normalizeMovie,
  searchCatalog,
} from "../services/api";
import MovieList from "../components/MovieList";
import RequestState from "../components/RequestState";
import SearchBar from "../components/SearchBar";

function normalizedResults(response) {
  return (response?.results || [])
    .map((item) => normalizeMovie({ ...item, media_type: item.media_type || "movie" }));
}

function uniqueMovies(movies) {
  return [...new Map(movies.map((movie) => [movie.id, movie])).values()];
}

function pickRandomMovie(movies) {
  return movies[Math.floor(Math.random() * movies.length)];
}

export default function Home({
  favorites,
  ratings,
  preferredGenres,
  onFavorite,
  onRate,
  onCompare,
  compareIds,
  onDetails,
}) {
  const [homeData, setHomeData] = useState({ key: null, sections: {}, error: "" });
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState("");
  const [searchData, setSearchData] = useState({ query: "", results: [], error: "" });
  const [recommendationReload, setRecommendationReload] = useState(0);
  const [recommendationData, setRecommendationData] = useState({ key: "", movies: [], error: "" });
  const [genreRecommendationData, setGenreRecommendationData] = useState({ key: "", movies: [], error: "" });
  const [rouletteMovie, setRouletteMovie] = useState(null);
  const [rouletteGenres, setRouletteGenres] = useState([]);
  const [rouletteGenreError, setRouletteGenreError] = useState("");
  const [rouletteGenre, setRouletteGenre] = useState("");
  const [rouletteData, setRouletteData] = useState({ genre: "", movies: [], error: "" });
  const sections = homeData.key === reload ? homeData.sections : {};
  const loading = homeData.key !== reload;
  const error = homeData.key === reload ? homeData.error : "";
  const currentSearch = search.trim();
  const searchResults = searchData.query === currentSearch ? searchData.results : [];
  const searchLoading = Boolean(currentSearch) && searchData.query !== currentSearch;
  const searchError = searchData.query === currentSearch ? searchData.error : "";

  useEffect(() => {
    const controller = new AbortController();
    const today = new Date();
    const recentFrom = new Date(today);
    recentFrom.setDate(recentFrom.getDate() - 90);

    Promise.allSettled([
      getPopularMovies(controller.signal),
      getNowPlayingMovies(controller.signal),
      getTopRatedMovies(controller.signal),
      getUpcomingMovies(controller.signal),
      getPopularSeries(controller.signal),
      getTrendingMovies(controller.signal),
      discoverMovies({
        with_genres: "35|10749|16",
        "vote_average.gte": 6.5,
        "with_runtime.lte": 145,
        sort_by: "popularity.desc",
      }, controller.signal),
      discoverMovies({
        "primary_release_date.gte": recentFrom.toISOString().slice(0, 10),
        "primary_release_date.lte": today.toISOString().slice(0, 10),
        sort_by: "primary_release_date.desc",
      }, controller.signal),
    ]).then((responses) => {
      if (controller.signal.aborted) return;
      const failures = responses.filter((response) => response.status === "rejected");
      const values = responses.map((response) => response.status === "fulfilled" ? response.value : null);
      try {
        setHomeData({
          key: reload,
          sections: {
            popular: normalizedResults(values[0]),
            newReleases: normalizedResults(values[1]),
            topRated: normalizedResults(values[2]),
            upcoming: normalizedResults(values[3]),
            series: normalizedResults(values[4]).map((movie) => ({ ...movie, mediaType: "tv" })),
            trending: values[5]?.results || [],
            evening: values[6]?.results || [],
            recentReleases: values[7]?.results || [],
          },
          error: failures.length
            ? failures[0].reason?.message || "Не удалось загрузить часть подборок TMDB."
            : "",
        });
      } catch (requestError) {
        setHomeData({
          key: reload,
          sections: {},
          error: requestError.message || "TMDB вернул некорректные данные.",
        });
      }
    });

    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    const query = currentSearch;
    if (!query) {
      return undefined;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      searchCatalog(query, controller.signal)
        .then((results) => setSearchData({ query, results, error: "" }))
        .catch((requestError) => {
          if (requestError.name !== "AbortError") setSearchData({ query, results: [], error: requestError.message });
        });
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [currentSearch]);

  const favoriteGenreIds = useMemo(() => {
    const selected = preferredGenres.map(Number).filter(Number.isFinite);
    if (selected.length) return selected;

    const frequency = new Map();
    favorites.forEach((movie) => {
      (movie.genreIds || []).forEach((id) => frequency.set(id, (frequency.get(id) || 0) + 1));
    });
    return [...frequency.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);
  }, [favorites, preferredGenres]);

  useEffect(() => {
    const controller = new AbortController();
    const favoriteIds = favorites
      .filter((movie) => movie.mediaType !== "tv")
      .slice(0, 3)
      .map((movie) => movie.tmdbId || movie.id?.split("-").at(-1))
      .filter(Boolean);

    const requests = favoriteIds.map((id) => getMovieRecommendations(id, controller.signal));
    const favoriteKey = JSON.stringify([favoriteIds, recommendationReload]);
    if (requests.length) {
      Promise.allSettled(requests).then((results) => {
        if (controller.signal.aborted) return;
        const failures = results.filter((result) => result.status === "rejected");
        setRecommendationData({ key: favoriteKey, movies: uniqueMovies(results
          .filter((result) => result.status === "fulfilled")
          .flatMap((result) => result.value)
          .filter((movie) => !favorites.some((favorite) => favorite.id === movie.id))
          .slice(0, 18)), error: failures[0]?.reason?.message || "" });
      });
    }

    const genreKey = JSON.stringify([favoriteGenreIds, recommendationReload]);
    if (favoriteGenreIds.length) {
      discoverMovies({
        with_genres: favoriteGenreIds.join("|"),
        sort_by: "vote_average.desc",
        "vote_count.gte": 150,
      }, controller.signal)
        .then((response) => setGenreRecommendationData({ key: genreKey, movies: response.results, error: "" }))
        .catch((requestError) => {
          if (requestError.name !== "AbortError") {
            setGenreRecommendationData({ key: genreKey, movies: [], error: requestError.message });
          }
        });
    }

    return () => controller.abort();
  }, [favorites, favoriteGenreIds, recommendationReload]);

  const favoriteRecommendationIds = favorites
    .filter((movie) => movie.mediaType !== "tv")
    .slice(0, 3)
    .map((movie) => movie.tmdbId || movie.id?.split("-").at(-1))
    .filter(Boolean);
  const recommendationKey = JSON.stringify([favoriteRecommendationIds, recommendationReload]);
  const genreRecommendationKey = JSON.stringify([favoriteGenreIds, recommendationReload]);
  const recommendations = recommendationData.key === recommendationKey ? recommendationData.movies : [];
  const recommendedForYou = genreRecommendationData.key === genreRecommendationKey ? genreRecommendationData.movies : [];
  const recommendationError = recommendationData.key === recommendationKey ? recommendationData.error : "";
  const genreRecommendationError = genreRecommendationData.key === genreRecommendationKey ? genreRecommendationData.error : "";
  const recommendationsLoading = favoriteRecommendationIds.length > 0 && recommendationData.key !== recommendationKey;
  const genresLoading = favoriteGenreIds.length > 0 && genreRecommendationData.key !== genreRecommendationKey;
  function spinRoulette() {
    if (!rouletteCandidates.length) return;
    const alternatives = rouletteCandidates.filter((movie) => movie.id !== rouletteMovie?.id);
    const pool = alternatives.length ? alternatives : rouletteCandidates;
    setRouletteMovie(pickRandomMovie(pool));
  }

  const dailyMovie = sections.popular?.length
    ? sections.popular[new Date().getDate() % sections.popular.length]
    : null;
  const isSearching = Boolean(currentSearch);
  const hasHomeData = Object.values(sections).some((items) => Array.isArray(items) && items.length > 0);

  useEffect(() => {
    const controller = new AbortController();
    getMovieGenres(controller.signal)
      .then(setRouletteGenres)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setRouletteGenreError(requestError.message);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!rouletteGenre) return undefined;
    const controller = new AbortController();
    discoverMovies({ with_genres: rouletteGenre, sort_by: "popularity.desc" }, controller.signal)
      .then((response) => setRouletteData({ genre: rouletteGenre, movies: response.results, error: "" }))
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setRouletteData({ genre: rouletteGenre, movies: [], error: requestError.message });
      });
    return () => controller.abort();
  }, [rouletteGenre]);

  const rouletteCandidates = rouletteGenre
    ? (rouletteData.genre === rouletteGenre ? rouletteData.movies : [])
    : sections.popular || [];

  return (
    <main className="page home-page">
      {dailyMovie ? (
        <section
          className="hero-banner"
          style={{ backgroundImage: `linear-gradient(90deg, rgba(10,8,14,.96) 0%, rgba(10,8,14,.72) 48%, rgba(10,8,14,.12) 100%), url(${dailyMovie.backdrop || dailyMovie.poster})` }}
        >
          <div className="hero-content">
            <span className="demo-badge live">Фильм дня · выбор MovieMatch</span>
            <p className="hero-kicker">История на сегодняшний вечер</p>
            <h1>{dailyMovie.title}</h1>
            <p className="hero-description">{dailyMovie.description}</p>
            <div className="hero-meta">
              <span>★ {dailyMovie.rating.toFixed(1)}</span>
              <span>{dailyMovie.year || "Год уточняется"}</span>
              <span>{dailyMovie.genres.slice(0, 2).join(" · ")}</span>
            </div>
            <div className="hero-actions">
              <button type="button" className="primary-button" onClick={() => onDetails(dailyMovie)}>
                Подробнее <span aria-hidden="true">→</span>
              </button>
              <button type="button" className="secondary-button" onClick={() => onFavorite(dailyMovie)}>
                {favorites.some((movie) => movie.id === dailyMovie.id) ? "♥ В избранном" : "♡ В избранное"}
              </button>
            </div>
          </div>
          <span className="hero-index">ФИЛЬМ ДНЯ</span>
        </section>
      ) : (
        <section className="hero-banner hero-banner-empty">
          <div className="hero-content">
            <span className="demo-badge">MovieMatch · кино под настроение</span>
            <h1>Найди историю<br />для своего вечера</h1>
            <p className="hero-description">Популярные фильмы, новые релизы и рекомендации TMDB в одном месте.</p>
            <Link className="primary-button" to="/discover">Открыть каталог <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      )}

      <div className="content-wrap">
        <div className="welcome-row">
          <div>
            <span className="eyebrow">Добро пожаловать в MovieMatch</span>
            <h2>Что будем смотреть?</h2>
          </div>
          <span className="welcome-note">Поиск по фильмам и сериалам TMDB</span>
        </div>
        <SearchBar value={search} onChange={setSearch} />
        {!isSearching && (
          <section className="roulette-panel" aria-label="Кино-рулетка">
            <div>
              <span className="eyebrow">КИНО-РУЛЕТКА</span>
              <h2>Пусть выбор сделает случай</h2>
              <p>Случайный фильм из актуальной подборки TMDB — если не знаешь, что смотреть.</p>
              <label className="roulette-genre">Жанр
                <select value={rouletteGenre} onChange={(event) => { setRouletteGenre(event.target.value); setRouletteMovie(null); }}>
                  <option value="">Любой жанр</option>
                  {rouletteGenres.map((genre) => <option value={genre.id} key={genre.id}>{genre.name}</option>)}
                </select>
              </label>
              {rouletteGenreError && <p className="inline-notice" role="status">{rouletteGenreError}</p>}
            </div>
            <button type="button" className="primary-button" disabled={!rouletteCandidates.length} onClick={spinRoulette}>
              {rouletteGenre && rouletteData.genre !== rouletteGenre ? "Подбираем…" : loading ? "Загружаем фильмы…" : rouletteCandidates.length ? "Выбрать фильм за меня" : "Фильмы недоступны"}
            </button>
            {rouletteData.genre === rouletteGenre && rouletteData.error && <p className="inline-notice" role="alert">{rouletteData.error}</p>}
          </section>
        )}

        {isSearching ? (
          <section className="results-section">
            <div className="section-heading">
              <div><span className="eyebrow">ПОИСК ПО TMDB</span><h2>Результаты поиска</h2></div>
              {searchLoading && <span className="loading-label"><i /> Ищем…</span>}
            </div>
            <RequestState loading={searchLoading} error={searchError} />
            {!searchLoading && !searchError && (
              <MovieList
                movies={searchResults}
                favorites={favorites.map((movie) => movie.id)}
                ratings={ratings}
                onFavorite={onFavorite}
                onRate={onRate}
                onCompare={onCompare}
                compareIds={compareIds}
                onDetails={onDetails}
                emptyText="Ничего не найдено. Проверь название фильма или сериала."
              />
            )}
          </section>
        ) : (
          <>
            <div className="quick-links">
              <Link to="/discover">Исследовать каталог <span>→</span></Link>
              <Link to="/mood">Подобрать по настроению <span>→</span></Link>
              <Link to="/profile">Настроить профиль <span>→</span></Link>
            </div>
            {rouletteMovie && (
              <MovieList
                title="Твой случайный фильм"
                subtitle="ВЫБОР РУЛЕТКИ"
                movies={[rouletteMovie]}
                favorites={favorites.map((movie) => movie.id)}
                ratings={ratings}
                onFavorite={onFavorite}
                onRate={onRate}
                onCompare={onCompare}
                compareIds={compareIds}
                onDetails={onDetails}
              />
            )}
            {error && <RequestState error={error} onRetry={() => setReload((count) => count + 1)} />}
            {(!error || hasHomeData) && (
              <>
            <MovieList title="Популярные фильмы" subtitle="СЕЙЧАС ПОПУЛЯРНО" to="/discover" horizontal movies={sections.popular} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList title="Сейчас в прокате" subtitle="НА БОЛЬШОМ ЭКРАНЕ" to="/discover" horizontal movies={sections.newReleases} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList title="Новинки кино" subtitle="ПОСЛЕДНИЕ 90 ДНЕЙ" to="/discover" horizontal movies={sections.recentReleases} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList title="Лучшие фильмы всех времён" subtitle="ВЫСОКИЙ РЕЙТИНГ" to="/discover" horizontal movies={sections.topRated} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList title="Самые ожидаемые" subtitle="СКОРО В ПРОКАТЕ" to="/discover" horizontal movies={sections.upcoming} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList title="Популярные сериалы" subtitle="ВЫБИРАЮТ ЗРИТЕЛИ" to="/series" horizontal movies={sections.series} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList title="Тренды недели" subtitle="СМОТРЯТ СЕЙЧАС" to="/discover" horizontal movies={sections.trending} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList title="Для вечернего просмотра" subtitle="ЛЁГКИЙ ВАЙБ" to="/mood" horizontal movies={sections.evening} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} />
            <MovieList
              title="Возможно, вам понравится"
              to="/recommendations"
              horizontal
              subtitle={favorites.length ? "НА ОСНОВЕ ИЗБРАННОГО" : "ПОПРОБУЙ ДОБАВИТЬ ФИЛЬМ В ИЗБРАННОЕ"}
              movies={recommendations}
              loading={recommendationsLoading}
              favorites={favorites.map((movie) => movie.id)}
              ratings={ratings}
              onFavorite={onFavorite}
              onRate={onRate}
              onCompare={onCompare}
              compareIds={compareIds}
              onDetails={onDetails}
              error={recommendationError}
              onRetry={() => setRecommendationReload((count) => count + 1)}
              emptyText="Добавь фильмы в избранное — подборка рекомендаций появится здесь."
            />
            <MovieList
              title="Специально для вас"
              to="/recommendations"
              horizontal
              subtitle={favoriteGenreIds.length ? "ПО ВАШИМ ЖАНРАМ" : "ВЫБЕРИТЕ ЛЮБИМЫЕ ЖАНРЫ В ПРОФИЛЕ"}
              movies={recommendedForYou}
              loading={genresLoading}
              favorites={favorites.map((movie) => movie.id)}
              ratings={ratings}
              onFavorite={onFavorite}
              onRate={onRate}
              onCompare={onCompare}
              compareIds={compareIds}
              onDetails={onDetails}
              error={genreRecommendationError}
              onRetry={() => setRecommendationReload((count) => count + 1)}
              emptyText="Выбери жанры в профиле, чтобы получить персональную подборку."
            />
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
