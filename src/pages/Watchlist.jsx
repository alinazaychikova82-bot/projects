import MovieList from "../components/MovieList";

export default function Watchlist({ movies, onToggle, onWatched, onPromote, onFavorite, favorites, ratings, compareIds, onCompare, onDetails }) {
  return (
    <main className="content-wrap page favorites-page">
      <header className="page-title">
        <span className="eyebrow">ТВОЙ ПЛАН ПРОСМОТРА · {movies.length}</span>
        <h1>Мой список</h1>
        <p>Сохраняй фильмы на потом и отмечай просмотренные — всё хранится на этом устройстве.</p>
      </header>
      <MovieList
        movies={movies}
        favorites={favorites.map((movie) => movie.id)}
        ratings={ratings}
        compareIds={compareIds}
        watchlist={movies}
        onFavorite={onFavorite}
        onCompare={onCompare}
        onDetails={onDetails}
        onWatched={onWatched}
        onRemove={onToggle}
        onPromote={onPromote}
        emptyText="Здесь пока пусто. Добавь фильм в список со страницы фильма."
      />
    </main>
  );
}
