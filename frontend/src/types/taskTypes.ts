//author : Adam Ivan [xivanad00]
import type { TaskViewData } from "../models/taskViewDataModel.ts";

export type TaskSubsection = {
  id: string;
  title: string;
  tasks: TaskViewData[];
};
