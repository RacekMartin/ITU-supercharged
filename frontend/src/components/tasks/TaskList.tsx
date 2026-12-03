// author: Adam Ivan [xivanad00]
import { useState } from "react";
import type { TaskViewData } from "../../models/taskViewDataModel";
import type { Task } from "../../models/taskModel";
import type { TaskSubsection } from "../../types/taskTypes";
import { TaskItem } from "./TaskItem.tsx";

export function TaskList({
  section,
  tasks,
  subsections,
  onTaskSelect,
  onCreateTask,
  onUpdateTask,
}: {
  section: string;
  tasks: TaskViewData[];
  subsections: TaskSubsection[];
  onTaskSelect: (id: string) => void;
  onCreateTask: () => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
}) {
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});

  const toggleSubsection = (id: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const usesSubsections =
    section === "All" || section === "Next 7 Days" || section === "Today";

  return (
    <section className="task-list-column">
      <h2 className="task-list-title">{section}</h2>

      <button className="add-task-button" onClick={onCreateTask}>
        Add new task...
      </button>

      {usesSubsections ? (
        <div className="task-subsections-container">
          {subsections.map((sub) => {
            const collapseKey = `${section}-${sub.id}`;
            const isCollapsed = !!collapsedSections[collapseKey];

            return (
              <div className="task-subsection" key={sub.id}>
                <button
                  type="button"
                  className={`task-subsection-header ${sub.id === "overdue" ? "task-subsection-header-overdue" : ""}`}
                  onClick={() => toggleSubsection(collapseKey)}
                  aria-expanded={!isCollapsed}
                >
                  <span
                    className={`task-subsection-chevron ${isCollapsed ? "collapsed" : ""}`}
                  >
                    ▾
                  </span>
                  <span className="task-subsection-title">{sub.title}</span>
                  <span className="task-subsection-count">
                    {sub.tasks.length}
                  </span>
                </button>

                {!isCollapsed && (
                  <ul className="todo-list task-subsection-list">
                    {sub.tasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onTaskSelect={onTaskSelect}
                        onUpdateTask={onUpdateTask}
                      />
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <ul className="todo-list">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onTaskSelect={onTaskSelect}
              onUpdateTask={onUpdateTask}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
