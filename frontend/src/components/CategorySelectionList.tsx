/*Author: Adam Ivan, xivanad00 */
/*Note by xracekm00: I added isLocked which is required in pomodoro page*/

import "../css/CategorySelectionList.css";
import type { Category } from "../models/categoryModel";
import trashIcon from "../assets/trash-icon-lines.svg";
import { useState } from "react";

// TODO: function copied from ToDoListPage.tsx, should probably make it its own file or something later
function getContrastColor(hexColor: string | null): string {
  if (!hexColor) return "#ffffff"; // Default text color if no background color is provided

  // Remove the hash if it exists
  const hex = hexColor.replace("#", "");

  // Parse RGB values
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const yiq = (r * 299 + g * 587 + b * 114) / 1000;

  // Return black for bright colors, white for dark colors
  return yiq >= 128 ? "#000000" : "#ffffff";
}

export function CategorySelectionList({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  isLocked = false,
}: {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onCreateCategory: () => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
  isLocked?: boolean;
}) {
  return (
    <div className="task-detail-categories">
      <h4 className="category-section-title">Category</h4>

      <button className="category-create-button" onClick={onCreateCategory}>
        Create Category
      </button>

      <div className="category-list">
        {categories.map((category) => (
          <CategoryItemDetail
            key={category.id}
            category={category}
            isSelected={selectedCategoryId === category.id}
            isLocked={isLocked}
            onSelectCategory={onSelectCategory}
            onUpdateCategory={onUpdateCategory}
            onDeleteCategory={onDeleteCategory}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryItemDetail({
  category,
  isSelected,
  onSelectCategory,
  onUpdateCategory,
  onDeleteCategory,
  isLocked,
}: {
  category: Category;
  isSelected: boolean;
  onSelectCategory: (categoryId: string | null) => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
  isLocked: boolean;
}) {
  // Local state isolates the typing so the global list doesn't re-render
  const [localName, setLocalName] = useState(category.name);

  const baseColor = category.colorHex || "#475569";
  const textColor = isSelected ? getContrastColor(baseColor) : "#f8fafc";

  return (
    <div
      className="category-selector-item"
      style={{
        backgroundColor: isSelected ? baseColor : "transparent",
        borderColor: baseColor,
        color: textColor,
      }}
      onClick={() => onSelectCategory(isSelected ? null : category.id)}
    >
      <input
        type="text"
        className="category-name-input"
        value={localName}
        readOnly={isLocked}
        onChange={(e) => setLocalName(e.target.value)}
        onBlur={() => {
          if (localName !== category.name && localName.trim() !== "") {
            // Save to backend when clicking away
            onUpdateCategory(category.id, { name: localName });
          } else if (localName.trim() === "") {
            // Revert visually if left blank
            setLocalName(category.name);
          }
        }}
        onClick={(e) => e.stopPropagation()}
        placeholder="Category Name"
      />
      <div className="category-actions-container">
        <label
          className={
            isLocked
              ? "category-color-picker category-control-locked"
              : "category-color-picker"
          }
          onClick={(e) => e.stopPropagation()}
        >
          ⚙
          <input
            type="color"
            value={baseColor}
            disabled={isLocked}
            onChange={(e) =>
              onUpdateCategory(category.id, { colorHex: e.target.value })
            }
          />
        </label>
        <button
          className="category-delete-button"
          disabled={isLocked}
          onClick={(e) => {
            e.stopPropagation();
            onDeleteCategory(category.id);
          }}
          title="Delete category"
        >
          <img src={trashIcon} alt="Delete" className="task-delete-icon" />
        </button>
      </div>
    </div>
  );
}
