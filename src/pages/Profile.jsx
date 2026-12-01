import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMovieGenres } from "../services/api";
import MovieList from "../components/MovieList";
import RequestState from "../components/RequestState";

export default function Profile({ profile, onSave, favorites, history, ratings, onDetails }) {
  const [name, setName] = useState(profile.name || "");
  const [genres, setGenres] = useState(profile.genres || []);
  const [availableGenres, setAvailableGenres] = useState([]);
  const [genreError, setGenreError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getMovieGenres(controller.signal)
      .then((genresFromAPI) => {
        setAvailableGenres(genresFromAPI);
        setGenreError("");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setGenreError(error.message);
      });
    return () => controller.abort();
  }, [reload]);

  const ratedMovies = useMemo(
    () => Object.values(ratings).filter((entry) => entry?.movie).sort((a, b) => b.score - a.score),
    [ratings]
  );

  function toggleGenre(id) {
    setGenres((current) => current.includes(id)
      ? current.filter((genreId) => genreId !== id)
      : [...current, id]);
  }

  function submitProfile(event) {
    event.preventDefault();
    onSave({ name: name.trim(), genres });
  }

  return (
    <main className="content-wrap page profile-page">
      <header className="page-title">
        <span className="eyebrow">ТВОИ КИНОПРЕДПОЧТЕНИЯ</span>
        <h1>Профиль</h1>
      </header>
      <section className="profile-card">
        <div className="profile-avatar" aria-hidden="true">{(name.trim()[0] || "К").toLocaleUpperCase()}</div>
        <div className="profile-overview">
          <span className="eyebrow">ПРОФИЛЬ НА ЭТОМ УСТРОЙСТВЕ</span>
          <h2>{name.trim() || "Киноман"}</h2>
          <div className="profile-stats">
            <span><strong>{favorites.length}</strong> избранное</span>
            <span><strong>{history.length}</strong> просмотрено</span>
            <span><strong>{ratedMovies.length}</strong> оценок</span>
          </div>
        </div>
      </section>

      <form className="profile-form" onSubmit={submitProfile}>
        <label className="profile-name">Имя
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} placeholder="Как к тебе обращаться?" />
        </label>
        <fieldset className="profile-genres">
          <legend>Любимые жанры для персональных рекомендаций</legend>
          {genreError ? (
            <RequestState error={genreError} onRetry={() => setReload((count) => count + 1)} />
          ) : availableGenres.length ? (
            <div className="genre-list">
              {availableGenres.map((genre) => (
                <button
                  type="button"
                  key={genre.id}
                  className={genres.includes(genre.id) ? "genre-chip active" : "genre-chip"}
                  aria-pressed={genres.includes(genre.id)}
                  onClick={() => toggleGenre(genre.id)}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="muted-copy">Загружаем список жанров TMDB…</p>
          )}
        </fieldset>
        <button type="submit" className="primary-button">Сохранить профиль</button>
      </form>

      <section className="profile-ratings">
        <div className="section-heading">
          <div><span className="eyebrow">ТВОИ ОЦЕНКИ</span><h2>Личные оценки</h2></div>
          <Link className="text-link" to="/history">История просмотров →</Link>
        </div>
        <MovieList
          movies={ratedMovies.map((entry) => entry.movie)}
          favorites={favorites.map((movie) => movie.id)}
          ratings={ratings}
          onDetails={onDetails}
          emptyText="Поставь оценку на странице фильма — она появится здесь."
        />
      </section>
      <section className="profile-ratings">
        <div className="section-heading">
          <div><span className="eyebrow">ТВОЯ КОЛЛЕКЦИЯ</span><h2>Любимые фильмы</h2></div>
          <Link className="text-link" to="/favorites">Всё избранное →</Link>
        </div>
        <MovieList
          movies={favorites.slice(0, 6)}
          favorites={favorites.map((movie) => movie.id)}
          ratings={ratings}
          onDetails={onDetails}
          emptyText="Добавь фильмы в избранное — они появятся здесь."
        />
      </section>
    </main>
  );
}
