// author: Adam Ivan [xivanad00]
import type { Task } from "../../models/taskModel.ts";
import type { Category } from "../../models/categoryModel.ts";
import trashIcon from "../../assets/trash-icon-lines.svg";
import { CategorySelectionList } from "../CategorySelectionList.tsx";

export function TaskDetail({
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

  return (
    <section className="task-detail-column task-detail-content">
      <div className="task-detail-top-bar">
        <input
          type="date"
          className="task-detail-date-input"
          value={formatForDateInput(selectedTask.deadline)}
          onChange={(e) => {
            onUpdateTask(selectedTask.id, {
              deadline: parseDateInput(e.target.value),
            });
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
