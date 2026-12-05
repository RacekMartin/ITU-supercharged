// author: Adam Ivan [xivanad00]
import { ApiError } from "../errors/errors";
import type { Task, NewTask } from "../models/taskModel.ts";

export type { NewTask };

const baseUrl = "http://localhost:3000/task";

export type TaskFilters = {
  section: string;
  categoryIds: string[];
  isImportant: boolean;
};

// Wire format: dates arrive from JSON as ISO strings
type TaskDto = Omit<Task, "deadline"> & { deadline: string | null };

type TasksResponse = {
  data: {
    tasks: TaskDto[];
  };
};

type TaskResponse = {
  data: {
    task: TaskDto;
  };
};

function toTask(dto: TaskDto): Task {
  return {
    ...dto,
    deadline: dto.deadline ? new Date(dto.deadline) : null,
  };
}

async function getTasks(userId: string, filters: TaskFilters): Promise<Task[]> {
  const params = new URLSearchParams();
  params.append("section", filters.section);

  if (filters.categoryIds.length > 0) {
    params.append("categoryIds", filters.categoryIds.join(","));
  }

  if (filters.isImportant) {
    params.append("isImportant", "true");
  }

  const response = await fetch(
    `${baseUrl}/${encodeURIComponent(userId)}?${params.toString()}`,
  );
  if (!response.ok) {
    throw new ApiError("Unable to load tasks.", response.status);
  }

  const result = (await response.json()) as TasksResponse;
  return result.data.tasks.map(toTask);
}

async function createTask(task: NewTask): Promise<Task> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
  if (!response.ok) {
    throw new ApiError("Unable to create task.", response.status);
  }

  const result = (await response.json()) as TaskResponse;
  return toTask(result.data.task);
}

async function updateTask(
  taskId: string,
  updates: Partial<Task>,
): Promise<void> {
  // JSON.stringify serializes Date to an ISO string
  const response = await fetch(`${baseUrl}/${encodeURIComponent(taskId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new ApiError("Unable to update task.", response.status);
  }
}

async function deleteTask(taskId: string): Promise<void> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(taskId)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new ApiError("Unable to delete task.", response.status);
  }
}

export default { getTasks, createTask, updateTask, deleteTask };
