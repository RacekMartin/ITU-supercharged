// author : Adam Ivan (xivanad00)
import "./ToDoListView.css";
import { useState, useMemo } from "react";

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

const mockTasks: Task[] = [
  { id: "1", name: "Submit report", description: null, isImportant: true, isCompleted: false,
    deadline: new Date("2026-10-23T10:00:00"), categoryId: null },
  { id: "2", name: "Update database", description: null, isImportant: false, isCompleted: false,
    deadline: new Date("2026-10-24T10:00:00"), categoryId: null },
  { id: "3", name: "Plan sprint", description: null, isImportant: false, isCompleted: false,
    deadline: new Date("2026-10-29T10:00:00"), categoryId: null },
  { id: "4", name: "Unscheduled task", description: null, isImportant: false, isCompleted: true,
    deadline: null, categoryId: null }
];

// --- VIEWMODEL ---
function useTaskViewModel(initialTasks: Task[]) {
  const [activeSection, setActiveSection] = useState<string>("All");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const sections = ["All", "Today", "Tomorrow", "Next 7 Days"];

  const processedTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTime = today.getTime();

    return initialTasks
      .filter(task => {
        if (activeSection === "All") return true;
        if (!task.deadline) return false;
        
        const taskDate = new Date(task.deadline);
        taskDate.setHours(0, 0, 0, 0);
        
        const diffTime = taskDate.getTime() - today.getTime();
        const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

        const isOverdue = diffDays < 0 && !task.isCompleted;

        if (activeSection === "Today") return diffDays === 0 || isOverdue;
        if (activeSection === "Tomorrow") return diffDays === 1;
        if (activeSection === "Next 7 Days") return (diffDays >= 0 && diffDays <= 7) || isOverdue;
        
        return false;
      })
      .sort((a, b) => {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.getTime() - b.deadline.getTime();
      })
      .map(task => ({
        ...task,
        isOverdue: task.deadline ? (task.deadline.getTime() < todayTime && !task.isCompleted) : false
      }));
  }, [initialTasks, activeSection]);

  const selectedTask = initialTasks.find(task => task.id === selectedTaskId) || null;

  return {
    sections,
    activeSection,
    setActiveSection,
    processedTasks,
    selectedTask,
    setSelectedTaskId
  };
}

// --- VIEW ---
export function TaskDashboard() {
  const { sections, activeSection, setActiveSection, processedTasks, selectedTask, setSelectedTaskId } = useTaskViewModel(mockTasks);

  return (
    <main className="todo-page">
      <Sidebar 
        sections={sections} 
        activeSection={activeSection} 
        onSectionSelect={setActiveSection} 
      />
      <TaskList 
        section={activeSection} 
        tasks={processedTasks} 
        onTaskSelect={setSelectedTaskId}
      />
      <TaskDetail selectedTask={selectedTask} />
    </main>
  );
}

function Sidebar({ sections, activeSection, onSectionSelect }: { sections: string[], activeSection: string, onSectionSelect: (cat: string) => void }) {
  return (
    <aside className="sidebar-column">
      {sections.map(section => (
        <button 
          key={section}
          className={`category-button ${activeSection === section ? "primary-button" : ""}`}
          onClick={() => onSectionSelect(section)}
        >
          {section}
        </button>
      ))}
    </aside>
  );
}

type TaskViewData = Task & { isOverdue: boolean };

function TaskList({ section, tasks, onTaskSelect }: { section: string, tasks: TaskViewData[], onTaskSelect: (id: string) => void }) {
  return (
    <section className="task-list-column">
      <h2 className="task-list-title">{section} Tasks</h2>

      {/* The "Add new task" input goes here */}

      <ul className="todo-list">
        {tasks.map(task => (
          <li 
            className="todo-item task-card" 
            key={task.id} 
            onClick={() => onTaskSelect(task.id)}
          >
            <input type="checkbox" checked={task.isCompleted} readOnly />
            <span className={task.isCompleted ? "completed" : ""}>
              {task.name} {task.deadline && `(Due: ${task.deadline.toLocaleDateString()})`}
            </span>
            {task.deadline && (
              <span className={task.isOverdue ? "task-date-overdue" : "task-date"}>
                {task.deadline.toLocaleDateString()}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TaskDetail({ selectedTask }: { selectedTask: Task | null }) {
  if (!selectedTask) {
    return <section className="task-detail-column"></section>;
  }

  return (
    <section className="task-detail-column task-detail-content">
      {selectedTask.deadline && (
        <div className="task-detail-date">
          {selectedTask.deadline.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
        </div>
      )}
      
      <div className="task-detail-header">
        <input 
          type="checkbox" 
          checked={selectedTask.isCompleted} 
          readOnly 
          className="task-detail-checkbox"
        />
        <h3 className="task-detail-title">
          {selectedTask.name}
        </h3>
      </div>

      {selectedTask.description ? (
        <p className="task-detail-desc">
          {selectedTask.description}
        </p>
      ) : (
        <p className="task-detail-empty">
          No description provided.
        </p>
      )}
    </section>
  );
}

