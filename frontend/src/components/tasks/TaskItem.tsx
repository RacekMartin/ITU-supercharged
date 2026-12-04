// author: Adam Ivan [xivanad00]
import { useRef } from "react";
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
  const dateInputRef = useRef<HTMLInputElement>(null);

  const formatForDateInput = (date: Date | null) => {
    if (!date) return "";
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 10);
  };

  const parseDateInput = (value: string): Date | null => {
    if (!value) return null;
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day, 12, 0, 0, 0);
  };

  const openDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      input.focus();
      input.click();
    }
  };

  return (
    <li className="todo-item task-card" onClick={() => onTaskSelect(task.id)}>
      <label
        className="task-checkbox-wrapper"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="checkbox"
          className="task-checkbox"
          checked={task.isCompleted}
          onChange={(e) =>
            onUpdateTask(task.id, { isCompleted: e.target.checked })
          }
        />
      </label>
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
        <span
          className="task-date-wrapper"
          onClick={(e) => e.stopPropagation()}
        >
          <span
            className={task.isOverdue ? "task-date-overdue" : "task-date"}
            onClick={openDatePicker}
            title="Change date"
          >
            {task.deadline.toLocaleDateString()}
          </span>
          <input
            ref={dateInputRef}
            type="date"
            className="task-item-date-input"
            value={formatForDateInput(task.deadline)}
            onChange={(e) =>
              onUpdateTask(task.id, {
                deadline: parseDateInput(e.target.value),
              })
            }
            tabIndex={-1}
          />
        </span>
      )}
    </li>
  );
}
