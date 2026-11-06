// author Adam Ivan [xivanad00]
import type { Task } from "./taskModel";
import type { Category } from "./categoryModel";

export type TaskViewData = Task & {
  isOverdue: boolean;
  category: Category | null;
};
