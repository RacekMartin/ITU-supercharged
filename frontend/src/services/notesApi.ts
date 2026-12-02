// author: Martin Mezei [xmezeim00]
import { ApiError } from "../errors/errors";
import type { Note, NoteDraft } from "../models/noteModel";

const baseUrl = "http://localhost:3000/note";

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

  // filter out those that where deleted 15 days or earlier prior to this current fetch to simulate a full delete
  // typically this would be done on the backend but for this project the backend is too simple to handle automatic
  // deletion of softdeleted items
  const cutoff = Date.now() - 15 * 24 * 60 * 60 * 1000;
  const notFullyDeleted = result.data.notes.filter(
    note => note.deleteTime !== null && new Date(note.deleteTime).getTime() >= cutoff,
  );

  return notFullyDeleted;
}

async function createNote(
  draft: NoteDraft,
): Promise<Note> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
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
