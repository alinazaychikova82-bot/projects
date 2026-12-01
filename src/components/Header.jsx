import { NavLink, Link } from "react-router-dom";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useState } from "react";

const navItems = [
  { to: "/", label: "Главная", end: true },
  { to: "/discover", label: "Каталог" },
  { to: "/series", label: "Сериалы" },
  { to: "/search", label: "Поиск" },
  { to: "/mood", label: "Настроение" },
  { to: "/recommendations", label: "Для вас" },
  { to: "/favorites", label: "Избранное" },
  { to: "/watchlist", label: "Мой список" },
  { to: "/history", label: "История" },
  { to: "/profile", label: "Профиль" },
  { to: "/quiz", label: "Квиз" },
];

export default function Header({ favoritesCount, theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="navbar">
      <Link className="brand" to="/" aria-label="MovieMatch — на главную">
        <span className="brand-mark" aria-hidden="true">M</span>
        <span>MovieMatch</span>
      </Link>
      <button type="button" className="mobile-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"} aria-expanded={menuOpen}>
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={menuOpen ? "navigation-open" : ""} aria-label="Главная навигация">
        {navItems.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            {label}
            {to === "/favorites" && favoritesCount > 0 && (
              <b className="favorite-count">{favoritesCount}</b>
            )}
          </NavLink>
        ))}
      </nav>
      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
        title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
      >
        {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      </button>
    </header>
  );
}
