// author : Adam Ivan (xivanad00)
import "../css/ToDoListPage.css";
import { useState, useMemo } from "react";
import Navigation from "../components/Navigation";

// --- MODEL ---
type Task = {
  id: string;
  name: string;
  description: string | null;
  isImportant: boolean;
  isCompleted: boolean;
  deadline: Date | null;
  categoryId: string | null;
};

type Category = {
  id: string;
  name: string;
  colorHex: string | null;
  timeSpentSec: number;
  userId: string;
};

const mockCategories: Category[] = [
  {
    id: "cat1",
    name: "ISS",
    colorHex: "#c2410c",
    timeSpentSec: 0,
    userId: "user1",
  },
  {
    id: "cat2",
    name: "Math",
    colorHex: "#2563eb",
    timeSpentSec: 0,
    userId: "user1",
  },
];

const mockTasks: Task[] = [
  {
    id: "1",
    name: "Submit report",
    description: null,
    isImportant: true,
    isCompleted: false,
    deadline: new Date("2026-10-23T10:00:00"),
    categoryId: "cat1",
  },
  {
    id: "2",
    name: "Update database",
    description: null,
    isImportant: false,
    isCompleted: false,
    deadline: new Date("2026-10-24T10:00:00"),
    categoryId: null,
  },
  {
    id: "3",
    name: "Plan sprint",
    description: null,
    isImportant: false,
    isCompleted: false,
    deadline: new Date("2026-10-29T10:00:00"),
    categoryId: "cat2",
  },
  {
    id: "4",
    name: "Unscheduled task",
    description: null,
    isImportant: false,
    isCompleted: true,
    deadline: null,
    categoryId: null,
  },
];

// --- VIEWMODEL ---
function useTaskViewModel(initialTasks: Task[], initialCategories: Category[]) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [activeSection, setActiveSection] = useState<string>("All");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const sections = ["All", "Today", "Tomorrow", "Next 7 Days"];

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prevTasks) =>
      prevTasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    );
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories((prevCats) =>
      prevCats.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    );
  };

  const processedTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTime = today.getTime();

    return tasks
      .filter((task) => {
        if (activeSection === "All") return true;
        if (!task.deadline) return false;

        const taskDate = new Date(task.deadline);
        taskDate.setHours(0, 0, 0, 0);

        const diffTime = taskDate.getTime() - today.getTime();
        const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

        const isOverdue = diffDays < 0 && !task.isCompleted;

        if (activeSection === "Today") return diffDays === 0 || isOverdue;
        if (activeSection === "Tomorrow") return diffDays === 1;
        if (activeSection === "Next 7 Days")
          return (diffDays >= 0 && diffDays <= 7) || isOverdue;

        return false;
      })
      .sort((a, b) => {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.getTime() - b.deadline.getTime();
      })
      .map((task) => ({
        ...task,
        isOverdue: task.deadline
          ? task.deadline.getTime() < todayTime && !task.isCompleted
          : false,
        category: categories.find((c) => c.id === task.categoryId) || null,
      }));
  }, [tasks, categories, activeSection]);

  const selectedTask = tasks.find((task) => task.id === selectedTaskId) || null;

  return {
    sections,
    activeSection,
    setActiveSection,
    processedTasks,
    selectedTask,
    setSelectedTaskId,
    updateTask,
    categories,
    updateCategory,
  };
}

// --- VIEW ---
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
  const {
    sections,
    activeSection,
    setActiveSection,
    processedTasks,
    selectedTask,
    setSelectedTaskId,
    updateTask,
    categories,
    updateCategory,
  } = useTaskViewModel(mockTasks, mockCategories);

  return (
    <div className="todo-page">
      <Navigation />
      <Sidebar
        sections={sections}
        activeSection={activeSection}
        onSectionSelect={setActiveSection}
      />
      <TaskList
        section={activeSection}
        tasks={processedTasks}
        onTaskSelect={setSelectedTaskId}
        onUpdateTask={updateTask}
      />
      <TaskDetail
        selectedTask={selectedTask}
        categories={categories}
        onUpdateTask={updateTask}
        onUpdateCategory={updateCategory}
      />
    </div>
  );
}

function Sidebar({
  sections,
  activeSection,
  onSectionSelect,
}: {
  sections: string[];
  activeSection: string;
  onSectionSelect: (cat: string) => void;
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
    </aside>
  );
}

type TaskViewData = Task & { isOverdue: boolean; category: Category | null };

function TaskList({
  section,
  tasks,
  onTaskSelect,
  onUpdateTask,
}: {
  section: string;
  tasks: TaskViewData[];
  onTaskSelect: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
}) {
  return (
    <section className="task-list-column">
      <h2 className="task-list-title">{section}</h2>

      <button className="add-task-button">Add new task...</button>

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
  onUpdateCategory,
}: {
  selectedTask: Task | null;
  categories: Category[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
}) {
  if (!selectedTask) {
    return <section className="task-detail-column"></section>;
  }

  const formatForInput = (date: Date | null) => {
    if (!date) return "";
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  };

  return (
    <section className="task-detail-column task-detail-content">
      <input
        type="datetime-local"
        className="task-detail-date-input"
        value={formatForInput(selectedTask.deadline)}
        onChange={(e) => {
          const newDate = e.target.value ? new Date(e.target.value) : null;
          onUpdateTask(selectedTask.id, { deadline: newDate });
        }}
      />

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
          value={selectedTask.name}
          onChange={(e) =>
            onUpdateTask(selectedTask.id, { name: e.target.value })
          }
          placeholder="Task title"
        />
      </div>

      <textarea
        className="task-detail-desc-input"
        value={selectedTask.description || ""}
        onChange={(e) =>
          onUpdateTask(selectedTask.id, { description: e.target.value })
        }
        placeholder="Add a description..."
      />

      <CategorySelectionList
        categories={categories}
        selectedCategoryId={selectedTask.categoryId}
        onSelectCategory={(categoryId) =>
          onUpdateTask(selectedTask.id, { categoryId })
        }
        onUpdateCategory={onUpdateCategory}
      />
    </section>
  );
}

function CategorySelectionList({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onUpdateCategory,
}: {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
}) {
  return (
    <div className="task-detail-categories">
      <h4 className="category-section-title">Category</h4>
      <div className="category-list">
        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;
          const baseColor = category.colorHex || "#475569";
          const textColor = isSelected
            ? getContrastColor(baseColor)
            : "#f8fafc";

          return (
            <div
              key={category.id}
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
                value={category.name}
                onChange={(e) =>
                  onUpdateCategory(category.id, { name: e.target.value })
                }
                onClick={(e) => e.stopPropagation()}
                placeholder="Category Name"
              />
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
