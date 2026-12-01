export default function ElementCard({ item, isFavorite, onToggleFavorite }) {
  const { id, title, mood, year, type, rating, poster } = item;

  return (
    <article className="element-card">
      <div className="card-poster">{poster}</div>
      <div className="card-top">
        <span className="card-mood">{mood}</span>
        <span className="card-rating">★ {rating}</span>
      </div>
      <h3 className="card-title">{title}</h3>
      <p className="card-meta">
        {type} · {year}
      </p>
      <button
        type="button"
        onClick={() => onToggleFavorite(id)}
        className={`btn-orange card-btn ${isFavorite ? 'is-active' : ''}`}
      >
        {isFavorite ? 'В избранном ✓' : 'В избранное'}
      </button>
    </article>
  );
}