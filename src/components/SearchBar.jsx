import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SearchBar({ initialValue = "", compact = false }) {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/recipes?q=${encodeURIComponent(value)}` : "/recipes");
  }

  return (
    <form className={`search-bar${compact ? " search-bar-compact" : ""}`} onSubmit={submit} role="search">
      <Search size={20} aria-hidden="true" />
      <input
        aria-label="Поиск рецептов"
        placeholder="Например, паста с томатами"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button type="submit">Найти рецепт</button>
    </form>
  );
}
