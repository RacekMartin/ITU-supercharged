// author : Adam Ivan [xivanad00]
import type { Category } from "../../models/categoryModel.ts";
import { formatTimeSpent } from "../../utils/formatTimeSpent.ts";
import { getContrastColor } from "../../utils/getContrastColor.ts";

export function Sidebar({
  sections,
  activeSection,
  onSectionSelect,
  categories,
  selectedCategoryFilters,
  onToggleCategoryFilter,
  isImportantFilter,
  onToggleImportant,
}: {
  sections: string[];
  activeSection: string;
  onSectionSelect: (cat: string) => void;
  categories: Category[];
  selectedCategoryFilters: string[];
  onToggleCategoryFilter: (categoryId: string) => void;
  isImportantFilter: boolean;
  onToggleImportant: () => void;
}) {
  return (
    <aside className="sidebar-column">
      {sections.map((section) => (
        <button
          key={section}
          className={`category-button ${activeSection === section ? "selected-category-button" : ""}`}
          onClick={() => onSectionSelect(section)}
        >
          {section}
        </button>
      ))}
      <div className="sidebar-line"></div>

      <button
        className={`category-button ${isImportantFilter ? "selected-category-button" : ""}`}
        onClick={onToggleImportant}
        style={{
          borderColor: "#eab308",
          backgroundColor: isImportantFilter ? "#eab308" : "transparent",
          color: isImportantFilter ? "#000000" : "#f8fafc",
        }}
      >
        ★ Important
      </button>

      <div className="sidebar-bottom-section">
        <h4 className="category-section-title">Categories</h4>
        <div className="sidebar-categories-container">
          {categories.map((category) => {
            const isSelected = selectedCategoryFilters.includes(category.id);
            const baseColor = category.colorHex || "#475569";
            const timeText = formatTimeSpent(category.timeSpentSec);
            const textColor = isSelected
              ? getContrastColor(baseColor)
              : "#f8fafc";

            return (
              <button
                key={category.id}
                className={`category-button ${isSelected ? "selected-category-button" : ""}`}
                onClick={() => onToggleCategoryFilter(category.id)}
                style={{
                  borderColor: baseColor,
                  backgroundColor: isSelected ? baseColor : "transparent",
                  color: textColor,
                }}
              >
                <span
                  style={{
                    color: "inherit",
                  }}
                >
                  {category.name}
                </span>
                {timeText && (
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      opacity: 0.8,
                      color: "inherit",
                    }}
                  >
                    Time focused: {timeText}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
