import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function CategoryCard({ category }) {
  return (
    <Link className="category-card" to={`/categories/${category.slug}`}>
      <img src={category.image} alt="" loading="lazy" />
      <span className="category-card-shade" />
      <span className="category-card-copy">
        <strong>{category.name}</strong>
        <small>{category.description}</small>
      </span>
      <span className="category-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
    </Link>
  );
}
