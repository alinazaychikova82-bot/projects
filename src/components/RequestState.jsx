export default function RequestState({ loading, error, onRetry, emptyText }) {
  if (loading) {
    return (
      <div className="loading-grid" role="status" aria-label="Загружаем фильмы">
        {Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="request-state" role="alert">
        <span aria-hidden="true">!</span>
        <p>{error}</p>
        {onRetry && <button type="button" className="secondary-button" onClick={onRetry}>Попробовать снова</button>}
      </div>
    );
  }

  if (emptyText) {
    return <div className="empty-state"><span>🎬</span><p>{emptyText}</p></div>;
  }

  return null;
}
