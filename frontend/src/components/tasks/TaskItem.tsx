// author: Adam Ivan [xivanad00]
import type { TaskViewData } from "../../models/taskViewDataModel";
import type { Task } from "../../models/taskModel";
import { getContrastColor } from "../../utils/getContrastColor.ts";

export function TaskItem({
  task,
  onTaskSelect,
  onUpdateTask,
}: {
  task: TaskViewData;
  onTaskSelect: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
}) {
  return (
    <li className="todo-item task-card" onClick={() => onTaskSelect(task.id)}>
      <input
        type="checkbox"
        checked={task.isCompleted}
        onChange={(e) =>
          onUpdateTask(task.id, { isCompleted: e.target.checked })
        }
        onClick={(e) => e.stopPropagation()}
      />
      <span className={task.isCompleted ? "completed" : ""}>{task.name}</span>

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
        <span className={task.isOverdue ? "task-date-overdue" : "task-date"}>
          {task.deadline.toLocaleDateString()}
        </span>
      )}
    </li>
  );
}
