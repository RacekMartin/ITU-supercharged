//author : Adam Ivan [xivanad00]
import type { Task } from "../models/taskModel";
import type { Category } from "../models/categoryModel";

// View representation of a task: display flags + joined category
export type TaskViewData = Task & {
  isOverdue: boolean;
  category: Category | null;
};

export type TaskSubsection = {
  id: string;
  title: string;
  tasks: TaskViewData[];
};
