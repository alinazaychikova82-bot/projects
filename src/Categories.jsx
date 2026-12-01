const CATEGORIES = [
  { id: 'pizza', label: '🍕 Пицца' },
  { id: 'burgers', label: '🍔 Бургеры' },
  { id: 'fastfood', label: '🌯 Фастфуд' },
  { id: 'drinks', label: '🥤 Напитки' },
  { id: 'desserts', label: '🍰 Десерты' },
];

export default function Categories({ activeCategory, onSelectCategory }) {
  return (
    <section className="categories">
      <div className="container categories-list">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </section>
  );
}