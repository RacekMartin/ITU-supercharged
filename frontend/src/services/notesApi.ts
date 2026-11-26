// author: Martin Mezei [xmezeim00]
import { ApiError } from "../errors/errors";

const baseUrl = "http://localhost:3000/note";

export type Note = {
  id: string;
  name: string;
  content: string;
  notebookId: string;
  parentId: string | null;
  deleteTime: string | null;
};

type NotesResponse = {
  data: {
    notes: Note[];
  };
};

type NoteResponse = {
  data: {
    note: Note;
  };
};

async function getNotebookNotes(notebookId: string): Promise<Note[]> {
  const response = await fetch(
    `${baseUrl}/notebook/${encodeURIComponent(notebookId)}`,
  );
  if (!response.ok) {
    throw new ApiError("Unable to load notes.", response.status);
  }

  const result = (await response.json()) as NotesResponse;
  return result.data.notes;
}

async function getDeletedNotebookNotes(notebookId: string): Promise<Note[]> {
  const response = await fetch(
    `${baseUrl}/notebook/${encodeURIComponent(notebookId)}/deleted`,
  );
  if (!response.ok) {
    throw new ApiError("Unable to load deleted notes.", response.status);
  }

  const result = (await response.json()) as NotesResponse;
  return result.data.notes;
}

async function createNote(
  name: string,
  notebookId: string,
): Promise<Note> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, content: "", notebookId }),
  });
  if (!response.ok) {
    throw new ApiError("Unable to create note.", response.status);
  }

  const result = (await response.json()) as NoteResponse;
  return result.data.note;
}

async function updateNote(
  noteId: string,
  data: Partial<Pick<Note, "name" | "content">>,
): Promise<Note> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(noteId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new ApiError("Unable to save note.", response.status);
  }

  const result = (await response.json()) as NoteResponse;
  return result.data.note;
}

async function deleteNote(noteId: string): Promise<void> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(noteId)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new ApiError("Unable to delete note.", response.status);
  }
}

async function restoreNote(noteId: string): Promise<Note> {
  const response = await fetch(
    `${baseUrl}/${encodeURIComponent(noteId)}/restore`,
    { method: "PATCH" },
  );
  if (!response.ok) {
    throw new ApiError("Unable to restore note.", response.status);
  }

  const result = (await response.json()) as NoteResponse;
  return result.data.note;
}

export default {
  getNotebookNotes,
  getDeletedNotebookNotes,
  createNote,
  updateNote,
  deleteNote,
  restoreNote,
};
