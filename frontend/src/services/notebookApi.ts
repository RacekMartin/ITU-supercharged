// author: Martin Mezei [xmezeim00]
import { ApiError } from "../errors/errors";

const baseUrl = "http://localhost:3000/notebook";

export type Notebook = {
  id: string;
  name: string;
  colorHex: string | null;
  deleteTime: string | null;
  userId: string;
};

type NotebooksResponse = {
  data: {
    notebooks: Notebook[];
  };
};

type NotebookResponse = {
  data: {
    notebook: Notebook;
  };
};

async function getActiveNotebooks(userId: string): Promise<Notebook[]> {
  const response = await fetch(
    `${baseUrl}/${encodeURIComponent(userId)}/active`,
  );
  if (!response.ok) {
    throw new ApiError("Unable to load notebooks.", response.status);
  }

  const result = (await response.json()) as NotebooksResponse;
  return result.data.notebooks;
}

async function getDeletedNotebooks(userId: string): Promise<Notebook[]> {
  const response = await fetch(
    `${baseUrl}/${encodeURIComponent(userId)}/deleted`,
  );
  if (!response.ok) {
    throw new ApiError("Unable to load deleted notebooks.", response.status);
  }

  const result = (await response.json()) as NotebooksResponse;
  return result.data.notebooks;
}

async function createNotebook(
  name: string,
  colorHex: string,
  userId: string,
): Promise<Notebook> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, colorHex, userId }),
  });

  if (!response.ok) {
    throw new ApiError("Unable to create notebook.", response.status);
  }

  const result = (await response.json()) as NotebookResponse;
  return result.data.notebook;
}

async function updateNotebook(
  notebookId: string,
  data: Pick<Notebook, "name" | "colorHex">,
): Promise<Notebook> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(notebookId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new ApiError("Unable to update notebook.", response.status);
  }

  const result = (await response.json()) as NotebookResponse;
  return result.data.notebook;
}

async function deleteNotebook(notebookId: string): Promise<void> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(notebookId)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new ApiError("Unable to delete notebook.", response.status);
  }
}

async function restoreNotebook(notebookId: string): Promise<Notebook> {
  const response = await fetch(
    `${baseUrl}/${encodeURIComponent(notebookId)}/restore`,
    { method: "PATCH" },
  );
  if (!response.ok) {
    throw new ApiError("Unable to restore notebook.", response.status);
  }

  const result = (await response.json()) as NotebookResponse;
  return result.data.notebook;
}

export default {
  getActiveNotebooks,
  getDeletedNotebooks,
  createNotebook,
  updateNotebook,
  deleteNotebook,
  restoreNotebook,
};
