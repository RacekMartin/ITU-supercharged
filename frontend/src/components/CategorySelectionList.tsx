/*Author: Adam Ivan, xivanad00 */
/*Note by xracekm00: Added isLocked which disables deleting while pomodoro timer is runing */
/*Note by xracekm00: Added inline delete confirmation */

import "../css/CategorySelectionList.css";
import type { Category } from "../models/categoryModel";
import trashIcon from "../assets/trash-icon-lines.svg";
import { useState } from "react";
import { getContrastColor } from "../utils/getContrastColor";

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
  // State representing if the user is being asked to confirm deleting
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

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
          className="category-color-picker"
          style={{
            color: textColor,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          ⚙
          <input
            type="color"
            value={baseColor}
            onChange={(e) =>
              onUpdateCategory(category.id, { colorHex: e.target.value })
            }
          />
        </label>
        {!isConfirmingDelete && (
          <button
            className="category-delete-button"
            disabled={isLocked}
            onClick={(e) => {
              e.stopPropagation();
              setIsConfirmingDelete(true);
            }}
            title="Delete category"
          >
            <img
              src={trashIcon}
              alt="Delete"
              style={{
                filter: textColor === "#000000" ? "brightness(0)" : "none",
              }}
            />
          </button>
        )}

        {isConfirmingDelete && (
          <div className="category-delete-confirm">
            <span>Delete?</span>
            <button
              className="category-confirm-button"
              title="Delete category and all its studied time"
              onClick={(e) => {
                e.stopPropagation();
                setIsConfirmingDelete(false);
                onDeleteCategory(category.id);
              }}
            >
              ✓
            </button>
            <button
              className="category-confirm-button"
              title="Keep category"
              onClick={(e) => {
                e.stopPropagation();
                setIsConfirmingDelete(false);
              }}
            >
              ✗
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
