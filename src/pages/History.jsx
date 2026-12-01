import { useMemo, useState } from "react";
import MovieList from "../components/MovieList";
import SearchBar from "../components/SearchBar";

export default function History({ movies, onClear, onRemove, favorites, ratings, onFavorite, onRate, onCompare, compareIds, onDetails }) {
  const [search, setSearch] = useState("");
  const filteredMovies = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return movies.filter((movie) => movie.title.toLocaleLowerCase().includes(query));
  }, [movies, search]);

  return (
    <main className="content-wrap page favorites-page">
      <header className="page-title history-title">
        <div>
          <span className="eyebrow">НЕДАВНО ОТКРЫТЫЕ ФИЛЬМЫ</span>
          <h1>История просмотров</h1>
        </div>
        {movies.length > 0 && <button type="button" className="secondary-button" onClick={onClear}>Очистить историю</button>}
      </header>
      {movies.length > 0 && <SearchBar value={search} onChange={setSearch} />}
      <MovieList
        movies={filteredMovies}
        favorites={favorites.map((movie) => movie.id)}
        ratings={ratings}
        compareIds={compareIds}
        onFavorite={onFavorite}
        onRate={onRate}
        onCompare={onCompare}
        onDetails={onDetails}
        onRemove={onRemove}
        emptyText={movies.length ? "В истории нет фильмов по такому запросу." : "Открывай страницы фильмов — они появятся здесь."}
      />
    </main>
  );
}
