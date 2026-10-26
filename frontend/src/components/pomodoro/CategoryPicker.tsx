// Martin Raček, xracekm00

import type { Category } from "../../models/category";

interface CategoryPickerProps {
  categories: Category[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function CategoryPicker({
  categories,
  selectedId,
  onSelect,
}: CategoryPickerProps) {
  return (
    <section className="settings-panel-section">
      <h3>Assign Time</h3>
      <input
        type="text"
        className="category-search"
        placeholder="Search category"
      />
      <div className="category-grid">
        {categories.map((category) => (
          <button
            key={category.id}
            className={category.id === selectedId ? "category-element category-element-active" : "category-element"}
            style={{
              backgroundColor: category.colorHex ?? "#182b30",
            }}
            onClick={() => onSelect(category.id)}
          >
            {category.name}
          </button>
        ))}
        <button className="category-element category-add">+</button>
      </div>
    </section>
  );
}
