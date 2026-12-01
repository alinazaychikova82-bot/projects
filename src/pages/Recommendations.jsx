import { useEffect, useMemo, useState } from "react";
import MovieList from "../components/MovieList";
import { discoverMovies, getMovieRecommendations } from "../services/api";

export default function Recommendations({ favorites, ratings, history, preferredGenres, onFavorite, onRate, onCompare, compareIds, onDetails }) {
  const seeds = useMemo(() => {
    const movieFavorites = favorites.filter((movie) => movie.mediaType !== "tv");
    const rated = Object.values(ratings)
      .filter((entry) => entry?.score >= 7 && entry.movie?.mediaType !== "tv")
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.movie);
    return [...new Map([...movieFavorites, ...rated].map((movie) => [movie.id, movie])).values()].slice(0, 5);
  }, [favorites, ratings]);
  const genreIds = useMemo(() => {
    const preferred = (preferredGenres || []).map(Number).filter(Number.isFinite);
    const historyGenres = history.flatMap((movie) => movie.genreIds || []);
    const favoriteGenres = favorites.flatMap((movie) => movie.genreIds || []);
    return [...new Set([...preferred, ...favoriteGenres, ...historyGenres])].slice(0, 5);
  }, [preferredGenres, favorites, history]);
  const [result, setResult] = useState({ key: "", movies: [], error: "" });
  const seedIds = useMemo(() => seeds.map((movie) => movie.tmdbId || movie.id.split("-").at(-1)), [seeds]);
  const key = JSON.stringify([seedIds, genreIds]);
  const loading = Boolean(seedIds.length || genreIds.length) && result.key !== key;
  const movies = result.key === key ? result.movies : [];
  const error = result.key === key ? result.error : "";

  useEffect(() => {
    if (!seedIds.length && !genreIds.length) return undefined;
    const controller = new AbortController();
    const requests = [
      ...seedIds.map((id) => getMovieRecommendations(id, controller.signal)),
      ...(genreIds.length ? [discoverMovies({
        with_genres: genreIds.join("|"),
        sort_by: "vote_average.desc",
        "vote_count.gte": 150,
      }, controller.signal).then((response) => response.results)] : []),
    ];
    Promise.allSettled(requests).then((responses) => {
      if (controller.signal.aborted) return;
      const failures = responses.filter((response) => response.status === "rejected");
      const excluded = new Set([...favorites, ...history].map((movie) => movie.id));
      const recommendations = [...new Map(responses
        .filter((response) => response.status === "fulfilled")
        .flatMap((response) => response.value)
        .filter((movie) => !excluded.has(movie.id))
        .map((movie) => [movie.id, movie])).values()].slice(0, 30);
      setResult({
        key,
        movies: recommendations,
        error: recommendations.length ? "" : failures[0]?.reason?.message || "",
      });
    });
    return () => controller.abort();
  }, [key, seedIds, genreIds, favorites, history]);

  return (
    <main className="content-wrap page">
      <header className="page-title">
        <span className="eyebrow">ПЕРСОНАЛЬНАЯ ПОДБОРКА</span>
        <h1>Рекомендации для тебя</h1>
        <p>Подборка использует избранное, личные оценки, историю и выбранные жанры — это не случайный список популярных фильмов.</p>
      </header>
      {!seedIds.length && !genreIds.length ? (
        <div className="empty-state"><span>✦</span><p>Добавь фильмы в избранное, оцени просмотренные или выбери жанры в профиле — тогда появятся персональные рекомендации.</p></div>
      ) : error ? (
        <div className="request-state" role="alert"><span>!</span><p>{error}</p></div>
      ) : loading ? (
        <div className="search-loading" role="status">Собираем рекомендации по твоим предпочтениям…</div>
      ) : (
        <MovieList title="Может понравиться" subtitle="НА ОСНОВЕ ТВОИХ ПРЕДПОЧТЕНИЙ" movies={movies} loading={loading} favorites={favorites.map((movie) => movie.id)} ratings={ratings} onFavorite={onFavorite} onRate={onRate} onCompare={onCompare} compareIds={compareIds} onDetails={onDetails} emptyText="По твоим предпочтениям пока не удалось подобрать фильмы." />
      )}
    </main>
  );
}
