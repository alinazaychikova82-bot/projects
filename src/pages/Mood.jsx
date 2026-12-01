import { useEffect, useState } from "react";
import { discoverMovies, getMovieGenres } from "../services/api";
import MovieList from "../components/MovieList";
import RequestState from "../components/RequestState";

const moods = [
  { id: "fun", icon: "😊", label: "Хочу что-нибудь весёлое", genres: "35|16" },
  { id: "romance", icon: "❤️", label: "Хочу романтику", genres: "10749" },
  { id: "drama", icon: "😢", label: "Хочу драму", genres: "18" },
  { id: "thrill", icon: "😱", label: "Хочу что-нибудь захватывающее", genres: "53|27" },
  { id: "horror", icon: "👻", label: "Хочу ужасы", genres: "27" },
  { id: "adventure", icon: "🧙", label: "Хочу фантастику и приключения", genres: "878|12|14" },
  { id: "travel", icon: "🌍", label: "Хочу приключения", genres: "12" },
  { id: "calm", icon: "🌙", label: "Хочу спокойный фильм на вечер", genres: "35|10749|10751" },
];

export default function Mood({
  favorites,
  ratings,
  onFavorite,
  onRate,
  onCompare,
  compareIds,
  onDetails,
}) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState("");
  const moodGenreIds = selectedMood?.genres.split("|").map(Number) || [];
  const selectedGenreIds = selectedGenres.length ? selectedGenres : moodGenreIds;
  const genreKey = selectedGenreIds.join(",");
  const [result, setResult] = useState({ key: "", movies: [], error: "" });
  const [reload, setReload] = useState(0);
  const moodKey = selectedMood ? `${selectedMood.id}-${genreKey}-${reload}` : "";
  const movies = result.key === moodKey ? result.movies : [];
  const loading = Boolean(selectedMood) && result.key !== moodKey;
  const error = result.key === moodKey ? result.error : "";

  useEffect(() => {
    const controller = new AbortController();
    getMovieGenres(controller.signal)
      .then(setGenres)
      .catch((error) => {
        if (error.name !== "AbortError") setGenreError(error.message);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedMood) return undefined;
    const controller = new AbortController();
    discoverMovies({
      with_genres: genreKey,
      sort_by: "popularity.desc",
      "vote_average.gte": selectedMood.id === "calm" ? 6 : 5,
    }, controller.signal)
      .then((response) => setResult({ key: moodKey, movies: response.results, error: "" }))
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setResult({ key: moodKey, movies: [], error: requestError.message });
      });
    return () => controller.abort();
  }, [selectedMood, genreKey, reload, moodKey]);

  function chooseMood(mood) {
    setSelectedMood(mood);
    setSelectedGenres(mood.genres.split("|").map(Number));
  }

  return (
    <main className="content-wrap page mood-page">
      <header className="page-title">
        <span className="eyebrow">ПОДБОР ПО НАСТРОЕНИЮ</span>
        <h1>Какой фильм тебе сейчас нужен?</h1>
        <p>Выбери настроение — найдём подходящую историю среди фильмов TMDB.</p>
      </header>
      <section className="mood-picker" aria-label="Выбор настроения">
        {moods.map((mood) => (
          <button
            type="button"
            key={mood.id}
            className={selectedMood?.id === mood.id ? "mood-card active" : "mood-card"}
            aria-pressed={selectedMood?.id === mood.id}
            onClick={() => chooseMood(mood)}
          >
            <span>{mood.icon}</span>
            <strong>{mood.label}</strong>
          </button>
        ))}
      </section>
      {selectedMood ? (
        <section className="results-section">
          <div className="mood-genre-picker" aria-label="Уточнить жанры">
            <span>Уточни жанры:</span>
            {genreError && <p className="inline-notice" role="status">{genreError}</p>}
            <div className="genre-list">
              {genres.map((genre) => (
                <button
                  type="button"
                  key={genre.id}
                  className={selectedGenreIds.includes(genre.id) ? "genre-chip active" : "genre-chip"}
                  aria-pressed={selectedGenreIds.includes(genre.id)}
                  onClick={() => setSelectedGenres((current) => current.includes(genre.id)
                    ? current.filter((id) => id !== genre.id)
                    : [...current, genre.id])}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>
          <div className="section-heading">
            <div><span className="eyebrow">{selectedMood.icon} ПОД ТВОЁ НАСТРОЕНИЕ</span><h2>{selectedMood.label}</h2></div>
            {loading && <span className="loading-label"><i /> Подбираем…</span>}
          </div>
          <RequestState loading={loading} error={error} onRetry={() => setReload((count) => count + 1)} />
          {!loading && !error && (
            <MovieList
              movies={movies}
              favorites={favorites.map((movie) => movie.id)}
              ratings={ratings}
              onFavorite={onFavorite}
              onRate={onRate}
              onCompare={onCompare}
              compareIds={compareIds}
              onDetails={onDetails}
              emptyText="Подходящих фильмов пока нет — попробуй другое настроение."
            />
          )}
        </section>
      ) : (
        <div className="empty-state mood-prompt"><span>🎞️</span><p>Выбери одну из карточек, чтобы увидеть подборку.</p></div>
      )}
    </main>
  );
}
