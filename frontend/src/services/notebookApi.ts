// author: Martin Mezei [xmezeim00]
import { ApiError } from "../errors/errors";
import type { Notebook, NotebookDraft } from "../models/notebookModel";

const baseUrl = "http://localhost:3000/notebook";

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

  const cutoff = Date.now() - 15 * 24 * 60 * 60 * 1000;
  const notFullyDeleted = result.data.notebooks.filter(
    notebook => notebook.deleteTime !== null && new Date(notebook.deleteTime).getTime() >= cutoff,
  );

  return notFullyDeleted;
}

async function createNotebook(
  draft: NotebookDraft,
): Promise<Notebook> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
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
