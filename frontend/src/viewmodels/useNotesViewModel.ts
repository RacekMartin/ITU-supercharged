// author: Martin Mezei [xmezeim00]
import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import notebookApi from "../services/notebookApi";
import notesApi from "../services/notesApi";
import {
  createNotebookDraft,
  type Notebook,
  type NotebookDraft,
} from "../models/notebookModel";
import {
  createNoteDraft,
  type Note,
  type NoteDraft,
} from "../models/noteModel";

type OpenedNotebookInfo = {
  id: string;
  notebookName: string;
};

type OpenedNoteInfo = {
  id: string;
  noteName: string;
  content: string;
};

export default function useNotesViewModel() {
  // notes nav states
  const [navHeading, setNavHeading] = useState("Your Notebooks");
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [navContent, setNavContent] = useState<Array<Note | Notebook>>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<
    { type: "notebook"; item: Notebook } | { type: "note"; item: Note } | null
  >(null);
  const [trashContent, setTrashContent] = useState<Array<Note | Notebook>>([]);

  // text area states
  const [notesContent, setNotesContent] = useState("");
  const [preview, setPreview] = useState(false); // false is write mode
  const [openedNotebook, setOpenedNotebook] =
    useState<null | OpenedNotebookInfo>(null);
  const [openedNote, setOpenedNote] = useState<null | OpenedNoteInfo>(null);
  const [noteNameInputValue, setNoteNameInputValue] = useState<string | null>(null);
  const [newNotebookDraft, setNewNotebookDraft] =
    useState<NotebookDraft | null>(null);
  const [newNoteDraft, setNewNoteDraft] = useState<NoteDraft | null>(null);
  const [editName, setEditName] = useState("");
  const [editNotebookColor, setEditNotebookColor] = useState("#164346");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const userId = sessionStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      return;
    }

    let isMounted = true;
    Promise.all([
      notebookApi.getActiveNotebooks(userId),
      notebookApi.getDeletedNotebooks(userId),
    ])
      .then(([loadedNotebooks, deletedNotebooks]) => {
        if (isMounted) {
          setNotebooks(loadedNotebooks);
          setTrashContent(deletedNotebooks);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load notebooks.",
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const handleNoteClick = (clickedId: string) => {
    const note = notes.find((note) => note.id === clickedId);
    if (!note) {
      throw new Error(`Note not found: ${clickedId}`);
    }

    setNotesContent(note.content);
    setOpenedNote({ id: note.id, noteName: note.name, content: note.content });
    setNoteNameInputValue(note.name);
  };

  const handleNotebookClick = async (clickedId: string) => {
    const notebook = notebooks.find(
      (notebookItem) => notebookItem.id === clickedId,
    );

    if (!notebook) {
      throw new Error(`Note not found: ${clickedId}`);
    }

    try {
      const [notes, deletedNotes] = await Promise.all([
        notesApi.getNotebookNotes(clickedId),
        notesApi.getDeletedNotebookNotes(clickedId),
      ]);

      setNotes(notes);
      setOpenedNotebook({ id: clickedId, notebookName: notebook.name });
      setNavContent(notes);
      setTrashContent(deletedNotes);
      setNotesContent("");
      setErrorMessage(null);
      setNavHeading(notebook.name);

      // close all opened create and edit dialogs
      setIsCreateDialogOpen(false);
      setEditingItem(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load notes.",
      );
    }
  };



  const handleBackButtonClick = () => {
    if (userId) {
      notebookApi
        .getDeletedNotebooks(userId)
        .then(setTrashContent)
        .catch((error: unknown) =>
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load deleted notebooks.",
          ),
        );
    }
    setOpenedNotebook(null);
    setOpenedNote(null);
    setNotes([]);
    setNavHeading("Your Notebooks")
    setNavContent(notebooks);
    setIsCreateDialogOpen(false);
    setEditingItem(null);
  };

  const handleCreateButtonClick = () => {
    if (openedNotebook !== null) {
      setNewNoteDraft(createNoteDraft(openedNotebook.id));
      setNewNotebookDraft(null);
    } else {
      setNewNotebookDraft(createNotebookDraft(userId ?? ""));
      setNewNoteDraft(null);
    }
    setIsCreateDialogOpen(true);
    setEditingItem(null);
  };

  const handleCloseCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setNewNotebookDraft(null);
    setNewNoteDraft(null);
  };

  const handleCreateNotebook = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newNotebookDraft === null) {
      return;
    }

    const draft = {
      ...newNotebookDraft,
      name: newNotebookDraft.name.trim(),
    };

    if (!draft.name) {
      return;
    }

    if (!draft.userId) {
      setErrorMessage("Please log in before creating a notebook.");
      return;
    }

    try {
      const createdNotebook = await notebookApi.createNotebook(draft);
      setNotebooks((currentNotebooks) => [
        ...currentNotebooks,
        createdNotebook,
      ]);
      setNewNotebookDraft(null);
      setIsCreateDialogOpen(false);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create notebook.",
      );
    }
  };

  const handleDeleteNote = async (
    noteId: string,
    event: MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();

    const noteToDelete = notes.find(note => note.id === noteId);

    if (!noteToDelete) {
      throw new Error(`Notebook not found: ${noteId}`);
    }

    try {
      await notesApi.deleteNote(noteId);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete note.",
      );
      return;
    }

    const notesAfterDelete = notes.filter(note => note.id !== noteId)
    setNotes(notesAfterDelete);
    setNavContent(notesAfterDelete);
    setTrashContent((current) => [
      ...current,
      { ...noteToDelete, deleteTime: new Date().toISOString() },
    ]);

    // the deleted note was currently opened
    if (openedNote && openedNote.id === noteId) {
      setOpenedNote(null);
      setNotesContent("");
    }
  };

  const handleDeleteNotebook = async (
    notebookId: string,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    const notebookToDelete = notebooks.find(
      (notebook) => notebook.id === notebookId,
    );
    if (!notebookToDelete) {
      throw new Error(`Notebook not found: ${notebookId}`);
    }

    try {
      await notebookApi.deleteNotebook(notebookId);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete notebook.",
      );
      return;
    }

    setNotebooks((currentNotebooks) =>
      currentNotebooks.filter((notebook) => notebook.id !== notebookId),
    );
    setTrashContent((current) => [
      ...current,
      { ...notebookToDelete, deleteTime: new Date().toISOString() },
    ]);
    setNotes((currentNotes) =>
      currentNotes.filter((note) => note.notebookId !== notebookId),
    );
    setNavContent([]);

    if (openedNotebook?.id === notebookId) {
      setOpenedNotebook(null);
      setNotesContent("");
    }
    setErrorMessage(null);
  };

  const handleRestoreNote = async (noteId: string) => {
    try {
      const restoredNote = await notesApi.restoreNote(noteId);
      setTrashContent((current) =>
        current.filter((item) => item.id !== noteId),
      );
      if (openedNotebook?.id === restoredNote.notebookId) {
        setNotes((current) => [...current, restoredNote]);
        setNavContent((current) => [...current, restoredNote]);
      }
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to restore note.",
      );
    }
  };

  const handleRestoreNotebook = async (notebookId: string) => {
    try {
      const restoredNotebook = await notebookApi.restoreNotebook(notebookId);
      setTrashContent((current) =>
        current.filter((item) => item.id !== notebookId),
      );
      setNotebooks((current) => [...current, restoredNotebook]);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to restore notebook.",
      );
    }
  };

  const handleEditNotebookButtonClick = (
    notebook: Notebook,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    setEditingItem({ type: "notebook", item: notebook });
    setIsCreateDialogOpen(false);
    setEditName(notebook.name);
    setEditNotebookColor(notebook.colorHex ?? "#164346");
  };

  const handleEditNoteButtonClick = (
    note: Note,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    setEditingItem({ type: "note", item: note });
    setIsCreateDialogOpen(false);
    setEditName(note.name);
  };

  const handleCloseEditDialog = () => {
    setEditingItem(null);
  };

  const handleEditItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = editName.trim();
    if (!name || editingItem === null) {
      return;
    }

    try {
      if (editingItem.type === "notebook") {
        const updatedNotebook = await notebookApi.updateNotebook(
          editingItem.item.id,
          { name, colorHex: editNotebookColor },
        );
        setNotebooks((currentNotebooks) =>
          currentNotebooks.map((notebook) =>
            notebook.id === updatedNotebook.id ? updatedNotebook : notebook,
          ),
        );
      } else {
        const updatedNote = await notesApi.updateNote(editingItem.item.id, {
          name,
        });
        setNotes((currentNotes) =>
          currentNotes.map((note) =>
            note.id === updatedNote.id ? updatedNote : note,
          ),
        );
        setNavContent((currentContent) =>
          currentContent.map((item) =>
            item.id === updatedNote.id
              ? updatedNote
              : item,
          ),
        );
      }

      setEditingItem(null);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update item.",
      );
    }
  };

  const handleCreateNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newNoteDraft === null) {
      return;
    }

    if (openedNotebook === null) {
      throw new Error("Cannot create a note without an opened notebook.");
    }

    const draft = {
      ...newNoteDraft,
      name: newNoteDraft.name.trim(),
    };

    if (!draft.name) {
      return;
    }

    try {
      const newNote = await notesApi.createNote(draft);

      const notesAfterCreate = [...notes, newNote];

      setNotes(notesAfterCreate);
      setNavContent(notesAfterCreate);
      setNotesContent(newNote.content);
      setNewNoteDraft(null);
      setPreview(false);
      setNoteNameInputValue(draft.name);
      setIsCreateDialogOpen(false);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create note.",
      );
    }
  };

  const handleSaveNote = async () => {
    if (!openedNote || !noteNameInputValue) {
      return;
    }

    const noteId = openedNote.id;

    try {
      const updatedNote = await notesApi.updateNote(noteId, {
        name: noteNameInputValue,
        content: notesContent,
      });

      console.log(updatedNote);

      const notesAfterUpdate = notes.map((note) => (note.id === noteId ? updatedNote : note));
      console.log(notesAfterUpdate);
      setNotes(notesAfterUpdate);
      setNavContent(notesAfterUpdate);
      setOpenedNote({ id: updatedNote.id, noteName: updatedNote.name, content: updatedNote.content });
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save note.",
      );
    }
  };

  return {
    notebooks,
    navContent,
    navHeading,
    preview,
    setPreview,
    notesContent,
    setNotesContent,
    handleNoteClick,
    handleNotebookClick,
    handleBackButtonClick,
    handleCreateButtonClick,
    handleCloseCreateDialog,
    handleCreateNotebook,
    handleDeleteNotebook,
    handleDeleteNote,
    handleRestoreNotebook,
    handleRestoreNote,
    handleCreateNote,
    handleSaveNote,
    handleEditNotebookButtonClick,
    handleEditNoteButtonClick,
    handleEditItem,
    handleCloseEditDialog,
    isCreateDialogOpen,
    editingItem,
    newNotebookDraft,
    setNewNotebookDraft,
    newNoteDraft,
    setNewNoteDraft,
    editName,
    setEditName,
    editNotebookColor,
    setEditNotebookColor,
    openedNotebook,
    openedNote,
    trashContent,
    setTrashContent,
    noteNameInputValue,
    setNoteNameInputValue,
    setOpenedNote,
    errorMessage:
      errorMessage ??
      (!userId ? "Please log in to load your notebooks." : null),
  };
}

export type NotesViewModel = ReturnType<typeof useNotesViewModel>;
