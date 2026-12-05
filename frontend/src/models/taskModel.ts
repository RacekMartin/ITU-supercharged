// author Adam Ivan [xivanad00]

export type Task = {
  id: string;
  name: string;
  description: string | null;
  isImportant: boolean;
  isCompleted: boolean;
  deadline: Date | null;
  categoryId: string | null;
};

export type NewTask = Omit<Task, "id"> & { userId: string };

export const DEFAULT_TASK_NAME = "New Task";

export type DeadlineBucket =
  "overdue" | "today" | "tomorrow" | "next7Days" | "later" | "noDate";

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function createDefaultTask(userId: string): NewTask {
  return {
    name: DEFAULT_TASK_NAME,
    description: null,
    isImportant: false,
    isCompleted: false,
    deadline: null,
    categoryId: null,
    userId,
  };
}

// A freshly created task the user hasn't touched yet
export function isBlankTask(task: Task): boolean {
  return (
    task.name === DEFAULT_TASK_NAME &&
    !task.description &&
    !task.deadline &&
    !task.isCompleted
  );
}

export function isValidTaskName(name: string): boolean {
  return name.trim() !== "";
}

// Classifies a deadline relative to the start of today
export function getDeadlineBucket(
  deadline: Date | null,
  now: Date = new Date(),
): DeadlineBucket {
  if (!deadline) return "noDate";

  const todayStart = startOfDay(now);
  const t = deadline.getTime();

  if (t < todayStart.getTime()) return "overdue";
  if (t < addDays(todayStart, 1).getTime()) return "today";
  if (t < addDays(todayStart, 2).getTime()) return "tomorrow";
  if (t < addDays(todayStart, 8).getTime()) return "next7Days";
  return "later";
}

// Earliest deadline first, tasks without a deadline last
export function compareByDeadline(a: Task, b: Task): number {
  if (!a.deadline && !b.deadline) return 0;
  if (!a.deadline) return 1;
  if (!b.deadline) return -1;
  return a.deadline.getTime() - b.deadline.getTime();
}
