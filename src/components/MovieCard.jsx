import { useState } from "react";
import { Heart, ArrowRight, GitCompareArrows } from "lucide-react";

export default function MovieCard({
  movie,
  isFavorite,
  userRating,
  isCompared,
  onFavorite,
  onCompare,
  onDetails,
  watched,
  onWatched,
  onRemove,
  onPromote,
}) {
  const [posterFailed, setPosterFailed] = useState(false);
  const initials = movie.title.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase();

  return (
    <article className="movie-card">
      <button type="button" className="poster-button" onClick={() => onDetails(movie)} aria-label={`Подробнее: ${movie.title}`}>
        {movie.poster && !posterFailed
          ? <img src={movie.poster} alt={`Постер ${movie.title}`} loading="lazy" onError={() => setPosterFailed(true)} />
          : <span className="poster-placeholder"><b>{initials || "MM"}</b><small>{movie.mediaType === "tv" ? "Сериал" : "Фильм"}</small></span>}
        <span className="card-rating">{movie.rating > 0 ? `★ ${Number(movie.rating).toFixed(1)}` : "Без оценки"}</span>
      </button>
      <div className="card-body">
        <div className="card-title-row">
          <button type="button" className="card-title" onClick={() => onDetails(movie)}>{movie.title}</button>
          <button type="button" className={isFavorite ? "heart-button active" : "heart-button"} onClick={() => onFavorite(movie)} aria-label={isFavorite ? "Удалить из избранного" : "Добавить в избранное"} aria-pressed={isFavorite}>
            {isFavorite ? <Heart size={15} fill="currentColor" /> : <Heart size={15} />}
          </button>
        </div>
        <p>{movie.mediaType === "tv" ? "Сериал · " : ""}{movie.year || "Год уточняется"} <span>·</span> {movie.genres?.[0] || "Жанр уточняется"}</p>
        {userRating > 0 && <p className="personal-rating">Ваша оценка: <strong>{userRating}/10</strong></p>}
        <div className="card-actions">
          <button type="button" className="card-details" onClick={() => onDetails(movie)}>Подробнее <ArrowRight size={13} /></button>
          {onCompare && (
            <button
              type="button"
              className={isCompared ? "compare-button active" : "compare-button"}
              onClick={() => onCompare(movie)}
              aria-label={isCompared ? "Убрать из сравнения" : "Добавить к сравнению"}
              aria-pressed={isCompared}
            >
              <GitCompareArrows size={15} />
            </button>
          )}
          {onWatched && (
            <button type="button" className="card-extra-action" disabled={watched} onClick={() => onWatched(movie)}>
              {watched ? "Уже посмотрел" : "Отметить просмотренным"}
            </button>
          )}
          {onRemove && (
            <button type="button" className="card-extra-action" onClick={() => onRemove(movie)}>
              Удалить
            </button>
          )}
          {onPromote && (
            <button type="button" className="card-extra-action" onClick={() => onPromote(movie)}>
              Перенести в избранное
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
