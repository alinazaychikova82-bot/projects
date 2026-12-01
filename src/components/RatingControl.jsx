export default function RatingControl({ value = 0, onChange }) {
  return (
    <div className="rating-control" role="group" aria-label="Ваша оценка фильма">
      <div className="rating-stars rating-scale">
        {Array.from({ length: 10 }, (_, index) => index + 1).map((score) => (
          <button
            type="button"
            key={score}
            className={score <= value ? "rating-star selected" : "rating-star"}
            aria-label={`Оценить на ${score} из 10`}
            aria-pressed={score === value}
            onClick={() => onChange(score)}
          >
            {score}
          </button>
        ))}
        {value > 0 && <span className="rating-value">{value}/10</span>}
      </div>
      {value > 0 && <button type="button" className="rating-delete" onClick={() => onChange(0)}>Удалить оценку</button>}
    </div>
  );
}
