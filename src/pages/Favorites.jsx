import { useMemo, useState } from "react";
import MovieList from "../components/MovieList";
import SearchBar from "../components/SearchBar";

export default function Favorites({ favorites, ratings, onFavorite, onRate, onCompare, compareIds, onDetails }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("added");

  const movies = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return [...favorites]
      .filter((movie) => movie.title.toLocaleLowerCase().includes(query))
      .sort((a, b) => {
        if (sort === "rating") return b.rating - a.rating;
        if (sort === "new") return (b.year || 0) - (a.year || 0);
        return favorites.indexOf(a) - favorites.indexOf(b);
      });
  }, [favorites, search, sort]);

  return (
    <main className="content-wrap page favorites-page">
      <header className="page-title">
        <span className="eyebrow">ТВОЯ КОЛЛЕКЦИЯ · {favorites.length} ФИЛЬМОВ</span>
        <h1>Избранное</h1>
      </header>
      <div className="favorites-toolbar">
        <SearchBar value={search} onChange={setSearch} />
        <label className="favorites-sort">Сортировка
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="added">По дате добавления</option>
            <option value="rating">По рейтингу TMDB</option>
            <option value="new">Сначала новые</option>
          </select>
        </label>
      </div>
      <MovieList
        movies={movies}
        favorites={favorites.map((movie) => movie.id)}
        ratings={ratings}
        compareIds={compareIds}
        onFavorite={onFavorite}
        onRate={onRate}
        onCompare={onCompare}
        onDetails={onDetails}
        emptyText={favorites.length ? "По этому запросу в избранном ничего не найдено." : "Здесь пока пусто. Добавь любимые фильмы с помощью сердечка."}
      />
    </main>
  );
}
