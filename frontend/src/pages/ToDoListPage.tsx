// author : Adam Ivan (xivanad00)
import "../css/ToDoListPage.css";
import Navigation from "../components/Navigation";
import type { Task } from "../models/taskModel.ts";
import type { Category } from "../models/categoryModel.ts";
import type { TaskViewData } from "../models/taskViewDataModel.ts";
import { useTaskViewModel } from "../viewmodels/useTaskViewModel.ts";
import trashIcon from "../assets/trash-icon-lines.svg";
import { useState } from "react";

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

export function TaskDashboard() {
  const currentUserId = sessionStorage.getItem("userId");

  const {
    sections,
    activeSection,
    setActiveSection,
    selectedCategoryFilters,
    toggleCategoryFilter,
    isImportantFilter,
    setIsImportantFilter,
    processedTasks,
    selectedTask,
    selectTask,
    draftTaskName,
    setDraftTaskName,
    draftTaskDesc,
    setDraftTaskDesc,
    handleSaveTaskDetails,
    createTask,
    updateTask,
    deleteTask,
    categories,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useTaskViewModel(currentUserId ?? "");

  if (!currentUserId) {
    return <div className="todo-page">Please log in to view your tasks.</div>;
  }

  return (
    <div className="todo-page">
      <Navigation />
      <Sidebar
        sections={sections}
        activeSection={activeSection}
        onSectionSelect={setActiveSection}
        categories={categories}
        selectedCategoryFilters={selectedCategoryFilters}
        onToggleCategoryFilter={toggleCategoryFilter}
        isImportantFilter={isImportantFilter}
        onToggleImportant={() => setIsImportantFilter(!isImportantFilter)}
      />
      <TaskList
        section={activeSection}
        tasks={processedTasks}
        onTaskSelect={selectTask}
        onCreateTask={createTask}
        onUpdateTask={updateTask}
      />
      <TaskDetail
        selectedTask={selectedTask}
        categories={categories}
        onUpdateTask={updateTask}
        onDeleteTask={deleteTask}
        draftTaskName={draftTaskName}
        setDraftTaskName={setDraftTaskName}
        draftTaskDesc={draftTaskDesc}
        setDraftTaskDesc={setDraftTaskDesc}
        onSaveTaskDetails={handleSaveTaskDetails}
        onCreateCategory={createCategory}
        onUpdateCategory={updateCategory}
        onDeleteCategory={deleteCategory}
      />
    </div>
  );
}

function Sidebar({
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
                <span>{category.name}</span>
                {timeText && (
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      opacity: 0.8,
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

function formatTimeSpent(seconds: number | undefined | null): string | null {
  if (!seconds || seconds <= 0) return "< 1m";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return "< 1m";
}

function TaskList({
  section,
  tasks,
  onTaskSelect,
  onCreateTask,
  onUpdateTask,
}: {
  section: string;
  tasks: TaskViewData[];
  onTaskSelect: (id: string) => void;
  onCreateTask: () => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
}) {
  return (
    <section className="task-list-column">
      <h2 className="task-list-title">{section}</h2>

      <button className="add-task-button" onClick={onCreateTask}>
        Add new task...
      </button>

      <ul className="todo-list">
        {tasks.map((task) => (
          <li
            className="todo-item task-card"
            key={task.id}
            onClick={() => onTaskSelect(task.id)}
          >
            <input
              type="checkbox"
              checked={task.isCompleted}
              onChange={(e) =>
                onUpdateTask(task.id, { isCompleted: e.target.checked })
              }
              onClick={(e) => e.stopPropagation()}
            />
            <span className={task.isCompleted ? "completed" : ""}>
              {task.name}
            </span>

            {task.category && (
              <span
                className="task-category-tag"
                style={{
                  backgroundColor: task.category.colorHex || "#475569",
                  color: getContrastColor(task.category.colorHex),
                }}
              >
                {task.category.name}
              </span>
            )}

            <button
              className={`important-toggle-button ${task.isImportant ? "important-active" : "important-inactive"}`}
              onClick={(e) => {
                e.stopPropagation();
                onUpdateTask(task.id, { isImportant: !task.isImportant });
              }}
              title={task.isImportant ? "Remove Important" : "Make Important"}
            >
              {task.isImportant ? "★" : "☆"}
            </button>

            {task.deadline && (
              <span
                className={task.isOverdue ? "task-date-overdue" : "task-date"}
              >
                {task.deadline.toLocaleDateString()}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TaskDetail({
  selectedTask,
  categories,
  onUpdateTask,
  onDeleteTask,
  draftTaskName,
  setDraftTaskName,
  draftTaskDesc,
  setDraftTaskDesc,
  onSaveTaskDetails,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: {
  selectedTask: Task | null;
  categories: Category[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  draftTaskName: string;
  setDraftTaskName: (name: string) => void;
  draftTaskDesc: string;
  setDraftTaskDesc: (desc: string) => void;
  onSaveTaskDetails: () => void;
  onCreateCategory: () => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
}) {
  if (!selectedTask) {
    return (
      <section className="task-detail-column">
        <div className="task-detail-placeholder">
          <p>
            <b>You don't have any task selected right now.</b>
          </p>
          <p>You can find them in the task list in the middle :)</p>
        </div>
      </section>
    );
  }

  const formatForInput = (date: Date | null) => {
    if (!date) return "";
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  };

  return (
    <section className="task-detail-column task-detail-content">
      <div className="task-detail-top-bar">
        <input
          type="datetime-local"
          className="task-detail-date-input"
          value={formatForInput(selectedTask.deadline)}
          onChange={(e) => {
            const newDate = e.target.value ? new Date(e.target.value) : null;
            onUpdateTask(selectedTask.id, { deadline: newDate });
          }}
        />
        <button
          className="task-delete-button"
          onClick={() => onDeleteTask(selectedTask.id)}
          title="Delete task"
        >
          <img src={trashIcon} alt="Delete" className="task-delete-icon" />
        </button>
      </div>

      <div className="task-detail-header">
        <input
          type="checkbox"
          checked={selectedTask.isCompleted}
          onChange={(e) =>
            onUpdateTask(selectedTask.id, { isCompleted: e.target.checked })
          }
          className="task-detail-checkbox"
        />
        <input
          type="text"
          className="task-detail-title-input"
          value={draftTaskName}
          onChange={(e) => setDraftTaskName(e.target.value)}
          onBlur={onSaveTaskDetails}
          placeholder="Task title"
        />
      </div>

      <textarea
        className="task-detail-desc-input"
        value={draftTaskDesc}
        onChange={(e) => setDraftTaskDesc(e.target.value)}
        onBlur={onSaveTaskDetails}
        placeholder="Add a description..."
      />

      <CategorySelectionList
        categories={categories}
        selectedCategoryId={selectedTask.categoryId}
        onSelectCategory={(categoryId) =>
          onUpdateTask(selectedTask.id, { categoryId })
        }
        onCreateCategory={onCreateCategory}
        onUpdateCategory={onUpdateCategory}
        onDeleteCategory={onDeleteCategory}
      />
    </section>
  );
}

function CategorySelectionList({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onCreateCategory: () => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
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
}: {
  category: Category;
  isSelected: boolean;
  onSelectCategory: (categoryId: string | null) => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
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
        <button
          className="category-delete-button"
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
