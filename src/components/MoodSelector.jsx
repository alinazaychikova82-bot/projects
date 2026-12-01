export default function MoodSelector({ activeMood, onSelect }) {
  const moods = [
    ["😊", "Хочу посмеяться", "Комедия"],
    ["❤️", "Хочу романтики", "Романтика"],
    ["😢", "Хочу что-то трогательное", "Драма"],
    ["🧠", "Хочу подумать", "Детектив"],
    ["🌌", "Хочу приключений", "Приключения"],
    ["😱", "Хочу чего-то захватывающего", "Триллер"],
    ["🍿", "Хочу просто расслабиться", "Анимация"],
  ];

  return (
    <section className="mood-section">
      <div className="section-heading">
        <div><span className="eyebrow">Подбор по настроению</span><h2>Какое у тебя настроение?</h2></div>
      </div>
      <div className="mood-grid">
        {moods.map(([emoji, label, genre]) => (
          <button
            type="button"
            key={label}
            className={activeMood === genre ? "mood-card active" : "mood-card"}
            onClick={() => onSelect(activeMood === genre ? "" : genre)}
          >
            <span>{emoji}</span>
            <strong>{label}</strong>
          </button>
        ))}
      </div>
    </section>
  );
}
