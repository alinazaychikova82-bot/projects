export default function Navbar({ favoritesCount, activePage, onNavigate }) {
  return (
    <header className="navbar">
      <button className="brand" type="button" onClick={() => onNavigate("home")}>
        <span className="brand-mark">M</span>
        <span>MovieMatch</span>
      </button>
      <nav aria-label="Главная навигация">
        <button type="button" className={activePage === "home" ? "nav-link active" : "nav-link"} onClick={() => onNavigate("home")}>
          Главная
        </button>
        <button type="button" className={activePage === "favorites" ? "nav-link active" : "nav-link"} onClick={() => onNavigate("favorites")}>
          Избранное
          {favoritesCount > 0 && <b className="favorite-count">{favoritesCount}</b>}
        </button>
      </nav>
    </header>
  );
}