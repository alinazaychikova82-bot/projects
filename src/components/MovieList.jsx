import MovieCard from "./MovieCard";
import RequestState from "./RequestState";

import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function MovieList({
  title,
  subtitle,
  to,
  horizontal = false,
  movies = [],
  favorites = [],
  ratings = {},
  compareIds = [],
  loading = false,
  error = "",
  onRetry,
  onFavorite,
  onCompare,
  onDetails,
  onWatched,
  onRemove,
  onPromote,
  watchlist = [],
  emptyText,
}) {
  return (
    <section className="movie-section">
      {title && <div className="section-heading"><div>{subtitle && <span className="eyebrow">{subtitle}</span>}<h2>{title}</h2></div>{to && <Link className="section-link" to={to}>Смотреть всё <ChevronRight size={15} /></Link>}</div>}
      {error ? (
        <RequestState error={error} onRetry={onRetry} />
      ) : loading ? (
        <div className="loading-grid" role="status" aria-label="Загружаем фильмы">
          {Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index} />)}
        </div>
      ) : movies.length ? (
        <div className={horizontal ? "movie-grid movie-grid-scroll" : "movie-grid"}>
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isFavorite={favorites.includes(movie.id)}
              userRating={ratings[movie.id]?.score || 0}
              isCompared={compareIds.includes(movie.id)}
              onFavorite={onFavorite}
              onCompare={onCompare}
              onDetails={onDetails}
              watched={watchlist.find((item) => item.id === movie.id)?.watched}
              onWatched={onWatched}
              onRemove={onRemove}
              onPromote={onPromote}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state"><span>🎬</span><p>{emptyText || "Ничего не найдено"}</p></div>
      )}
    </section>
  );
}
