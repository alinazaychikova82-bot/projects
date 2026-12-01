const comparisonFields = [
  ["Рейтинг TMDB", (movie) => movie.rating ? `★ ${movie.rating.toFixed(1)}` : "Нет оценки"],
  ["Год выпуска", (movie) => movie.year || "Уточняется"],
  ["Жанры", (movie) => movie.genres?.join(", ") || "Уточняются"],
  ["Продолжительность", (movie) => movie.duration || "Уточняется"],
  ["Популярность TMDB", (movie) => Number(movie.popularity || 0).toFixed(1)],
  ["Описание", (movie) => movie.description || "Описание отсутствует"],
];

export default function Compare({ movies, onRemove, onDetails }) {
  return (
    <main className="content-wrap page compare-page">
      <header className="page-title">
        <span className="eyebrow">ВЫБЕРИ И СРАВНИ</span>
        <h1>Сравнение фильмов</h1>
      </header>
      {movies.length !== 2 ? (
        <div className="empty-state">
          <span>⇄</span>
          <p>Чтобы сравнить фильмы, добавь ровно два названия кнопкой ⇄ на карточках.</p>
        </div>
      ) : (
        <div className="comparison-table">
          <div className="comparison-row comparison-head">
            <span>Параметр</span>
            {movies.map((movie) => (
              <div className="comparison-movie" key={movie.id}>
                {movie.poster && <img src={movie.poster} alt="" />}
                <strong>{movie.title}</strong>
                <div className="comparison-actions">
                  <button type="button" onClick={() => onDetails(movie)}>Подробнее</button>
                  <button type="button" onClick={() => onRemove(movie)} aria-label={`Убрать ${movie.title} из сравнения`}>Убрать ×</button>
                </div>
              </div>
            ))}
          </div>
          {comparisonFields.map(([label, value]) => (
            <div className="comparison-row" key={label}>
              <strong className="comparison-label">{label}</strong>
              {movies.map((movie) => <span key={movie.id}>{value(movie)}</span>)}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
