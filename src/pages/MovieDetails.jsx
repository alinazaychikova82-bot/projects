import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getMovieDetails,
  getMovieRecommendations,
  getSimilarMovies,
  getSimilarSeries,
  getTVDetails,
  getTVRecommendations,
} from "../services/api";
import MovieList from "../components/MovieList";
import RatingControl from "../components/RatingControl";
import RequestState from "../components/RequestState";
import { Share2 } from "lucide-react";

export default function MovieDetails({
  mediaType,
  onFavorite,
  isFavorite,
  isOnWatchlist,
  onWatchlist,
  userRating,
  onRate,
  onViewed,
  favorites,
  ratings,
  compareIds,
  onCompare,
  onDetails,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detailData, setDetailData] = useState({ key: "", movie: null, error: "" });
  const [recommendationData, setRecommendationData] = useState({ key: "", movies: [] });
  const [similarData, setSimilarData] = useState({ key: "", movies: [] });
  const [reload, setReload] = useState(0);
  const [posterFailed, setPosterFailed] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const viewedId = useRef("");
  const requestKey = `${mediaType}:${id}:${reload}`;
  const loading = detailData.key !== requestKey;
  const error = detailData.key === requestKey ? detailData.error : "";
  const movie = detailData.key === requestKey ? detailData.movie : null;
  const recommendations = recommendationData.key === requestKey ? recommendationData.movies : [];
  const similarMovies = similarData.key === requestKey ? similarData.movies : [];

  async function shareMovie() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: movie.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setShareMessage("Ссылка скопирована");
        window.setTimeout(() => setShareMessage(""), 2200);
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") setShareMessage("Не удалось поделиться ссылкой");
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const getDetails = mediaType === "tv" ? getTVDetails : getMovieDetails;
    getDetails(id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setDetailData({ key: requestKey, movie: result, error: "" });
        if (mediaType === "movie") {
          getMovieRecommendations(id, controller.signal)
            .then((movies) => setRecommendationData({ key: requestKey, movies }))
            .catch((requestError) => {
              if (requestError.name !== "AbortError") setRecommendationData({ key: requestKey, movies: [] });
            });
          getSimilarMovies(id, controller.signal)
            .then((movies) => setSimilarData({ key: requestKey, movies }))
            .catch((requestError) => {
              if (requestError.name !== "AbortError") setSimilarData({ key: requestKey, movies: [] });
            });
        } else {
          getTVRecommendations(id, controller.signal)
            .then((movies) => setRecommendationData({ key: requestKey, movies }))
            .catch((requestError) => {
              if (requestError.name !== "AbortError") setRecommendationData({ key: requestKey, movies: [] });
            });
          getSimilarSeries(id, controller.signal)
            .then((movies) => setSimilarData({ key: requestKey, movies }))
            .catch((requestError) => {
              if (requestError.name !== "AbortError") setSimilarData({ key: requestKey, movies: [] });
            });
        }
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setDetailData({ key: requestKey, movie: null, error: requestError.message });
      });
    return () => controller.abort();
  }, [id, mediaType, reload, requestKey]);

  useEffect(() => {
    if (movie && viewedId.current !== movie.id) {
      viewedId.current = movie.id;
      onViewed(movie);
    }
  }, [movie, onViewed]);

  if (loading || error || !movie) {
    return (
      <main className="content-wrap details-loading">
        <RequestState
          loading={loading}
          error={error}
          onRetry={() => setReload((count) => count + 1)}
        />
      </main>
    );
  }

  return (
    <main className="details-page">
      <div
        className="details-backdrop"
        style={{ backgroundImage: `linear-gradient(90deg, rgba(10,8,14,.98) 10%, rgba(10,8,14,.78) 55%, rgba(10,8,14,.25)), url(${movie.backdrop || movie.poster})` }}
      />
      <div className="details-content">
        <button type="button" className="back-button" onClick={() => navigate(-1)}>← Назад</button>
        <div className="details-layout">
          {movie.poster && !posterFailed
            ? <img className="details-poster" src={movie.poster} alt={`Постер «${movie.title}»`} onError={() => setPosterFailed(true)} />
            : <div className="details-poster poster-placeholder"><b>MM</b><small>{movie.mediaType === "tv" ? "Сериал" : "Фильм"}</small></div>}
          <section className="details-info">
            <span className="details-type">{movie.mediaType === "tv" ? "Сериал" : "Фильм"}{movie.genres.length ? ` · ${movie.genres.join(" · ")}` : ""}</span>
            <h1>{movie.title}</h1>
            {movie.originalTitle !== movie.title && <p className="original-title">{movie.originalTitle}</p>}
            <div className="details-meta">
              <span className="big-rating">{movie.rating > 0 ? `★ ${movie.rating.toFixed(1)}` : "Без оценки"}</span>
              <span>{movie.year || "Год уточняется"}</span>
              <span>{movie.duration}</span>
            </div>
            <p className="details-description">{movie.description}</p>
            <div className="details-facts">
              <div><strong>{movie.mediaType === "tv" ? "Премьера" : "Дата выхода"}</strong><span>{movie.releaseDate || "Уточняется"}</span></div>
              <div><strong>Жанры</strong><span>{movie.genres.join(", ") || "Уточняются"}</span></div>
              <div><strong>Страна</strong><span>{movie.country}</span></div>
              <div><strong>Режиссёр</strong><span>{movie.directors.length
                ? movie.directors.map((director, index) => (
                  <span key={director.id}><Link to={`/actor/${director.id}`}>{director.name}</Link>{index < movie.directors.length - 1 ? ", " : ""}</span>
                ))
                : "Уточняется"}</span></div>
              <div><strong>{movie.mediaType === "tv" ? "Эпизод" : "Продолжительность"}</strong><span>{movie.duration}</span></div>
              {movie.seasons && <div><strong>Сезоны</strong><span>{movie.seasons}</span></div>}
              {movie.episodes && <div><strong>Эпизоды</strong><span>{movie.episodes}</span></div>}
            </div>
            {movie.cast.length > 0 && (
              <section className="cast-section">
                <h2>В ролях</h2>
                <div className="cast-list">
                  {movie.cast.map((actor) => (
                    <Link className="cast-person" to={`/actor/${actor.id}`} key={actor.id}>
                      {actor.profile
                        ? <img src={actor.profile} alt="" loading="lazy" />
                        : <span className="cast-placeholder">{actor.name[0]}</span>}
                      <span><strong>{actor.name}</strong><small>{actor.character}</small></span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <div className="details-actions">
              <button type="button" className={isFavorite(movie) ? "details-favorite active" : "details-favorite"} onClick={() => onFavorite(movie)}>
                {isFavorite(movie) ? "♥ В избранном" : "♡ Добавить в избранное"}
              </button>
              <button type="button" className="secondary-button detail-watchlist" onClick={() => onWatchlist(movie)}>
                {isOnWatchlist(movie) ? "В списке просмотра ✓" : "＋ В список просмотра"}
              </button>
              <button type="button" className="secondary-button detail-share" onClick={shareMovie}>
                <Share2 size={15} /> Поделиться
              </button>
              <a className="secondary-button" href={`https://www.themoviedb.org/${mediaType}/${id}`} target="_blank" rel="noreferrer">TMDB ↗</a>
            </div>
            {shareMessage && <p className="share-message" role="status">{shareMessage}</p>}
            {movie.trailer && (
              <a className="trailer-link" href={`https://www.youtube.com/watch?v=${movie.trailer}`} target="_blank" rel="noreferrer">
                ▶ Смотреть официальный трейлер
              </a>
            )}
            <div className="user-rating-panel">
              <strong>Твоя оценка</strong>
              <RatingControl value={userRating(movie)} onChange={(score) => onRate(movie, score)} />
            </div>
          </section>
        </div>
      </div>
      {similarMovies.length > 0 && (
        <div className="content-wrap detail-recommendations">
          <MovieList
            title={mediaType === "tv" ? "Похожие сериалы" : "Похожие фильмы"}
            subtitle="ПОХОЖИЕ ПО ЖАНРУ И ТЕМАТИКЕ"
            horizontal
            movies={similarMovies}
            favorites={favorites.map((favorite) => favorite.id)}
            ratings={ratings}
            compareIds={compareIds}
            onFavorite={onFavorite}
            onCompare={onCompare}
            onDetails={onDetails}
          />
        </div>
      )}
      {recommendations.length > 0 && (
        <div className="content-wrap detail-recommendations">
          <MovieList
            title={mediaType === "tv" ? "Рекомендуемые сериалы" : "Рекомендации"}
            subtitle="НА ОСНОВЕ ЭТОГО ФИЛЬМА"
            horizontal
            movies={recommendations}
            favorites={favorites.map((favorite) => favorite.id)}
            ratings={ratings}
            compareIds={compareIds}
            onFavorite={onFavorite}
            onCompare={onCompare}
            onDetails={onDetails}
          />
        </div>
      )}
    </main>
  );
}
