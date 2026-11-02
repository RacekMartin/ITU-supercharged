import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import notebookApi, { type Notebook } from "../services/notebookApi";
import notesApi, { type Note } from "../services/notesApi";

type OpenedNotebookInfo = {
  id: string;
  notebookName: string;
};

// TODO: change the data fetching logic so only neccesary data is fetched for each action regarding notes and notebooks 

export default function useNotesViewModel() {
  const [currentPath, setCurrentPath] = useState("");
  const [preview, setPreview] = useState(true);
  const [notesContent, setNotesContentState] = useState("");
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [navContent, setNavContent] = useState<Array<Note | Notebook>>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [openedNotebook, setOpenedNotebook] =
    useState<null | OpenedNotebookInfo>(null);
  const [noteOpened, setNoteOpened] = useState(false);
  const [noteName, setNoteNameState] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<
    { type: "notebook"; item: Notebook } | { type: "note"; item: Note } | null
  >(null);
  const [newNotebookName, setNewNotebookName] = useState("");
  const [newNoteName, setNewNoteName] = useState("");
  const [newNotebookColor, setNewNotebookColor] = useState("#164346");
  const [editName, setEditName] = useState("");
  const [editNotebookColor, setEditNotebookColor] = useState("#164346");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const userId = sessionStorage.getItem("userId");

  // only fetch the data if the view is still opened 
  useEffect(() => {
    if (!userId) {
      return;
    }

    let isCurrent = true;
    notebookApi
      .getActiveNotebooks(userId)
      .then((loadedNotebooks) => {
        if (isCurrent) {
          setNotebooks(loadedNotebooks);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) { // no need to show the error if the view was changed
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load notebooks.",
          );
        }
      });

    return () => { // useEffect cleanup call, after the view is switched this function is called immediately after switching
      isCurrent = false;
    };
  }, [userId]);

  const setNoteName = (name: string | null) => { //! useless wrapper - can just be setNoteName in the useState itself
    setNoteNameState(name);
  };

  const setNotesContent = (content: string) => { //! useless wrapper - can just be setNoteName in the useState itself
    setNotesContentState(content);
  };

  const handleNoteClick = (clickedId: string) => {
    const note = notes.find((note) => note.id === clickedId);
    if (!note) {
      throw new Error(`Note not found: ${clickedId}`);
    }

    const childNotes = notes.filter((note) => note.parentId === clickedId);

    setCurrentPath(currentPath + `${note.name}/`);
    setHistory((previousHistory) => [...previousHistory, clickedId]);
    setNavContent(childNotes);
    setNotesContent(note.content);
    setNoteName(note.name);
    setNoteOpened(true);
  };

  const handleNotebookClick = async (clickedId: string) => {
    const notebook = notebooks.find(
      (notebookItem) => notebookItem.id === clickedId,
    );
    if (!notebook) {
      throw new Error(`Note not found: ${clickedId}`);
    }

    try {
      const notebookNotes = await notesApi.getNotebookNotes(clickedId);
      setNotes(notebookNotes);
      setOpenedNotebook({ id: clickedId, notebookName: notebook.name });
      setNavContent(notebookNotes.filter((note) => note.parentId === null));
      setHistory([]);
      setNoteOpened(false);
      setNoteName(null);
      setNotesContent("");
      setErrorMessage(null);
      setCurrentPath(currentPath + `${notebook.name}/`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load notes.",
      );
    }
  };

  const handleBackButtonClick = () => {
    // no opened notes - display notebooks
    if (history.length === 0) {
      setNavContent(notebooks);
      setOpenedNotebook(null);
      setNoteOpened(false);
      setNoteName(null);
      setNotesContent("");
      setCurrentPath("");
      return;
    }

    // there are other notes above the current ones in the hierarchy - display notes
    const lastClickedNoteId = history[history.length - 1];
    const remainingHistory = history.slice(0, -1);
    const lastClickedNote = notes.find((note) => note.id === lastClickedNoteId);

    if (!lastClickedNote) {
      throw new Error(`Note not found: ${lastClickedNoteId}`);
    }

    const parentNote =
      remainingHistory.length > 0
        ? notes.find(
          (note) => note.id === remainingHistory[remainingHistory.length - 1],
        )
        : null;
    const siblingNotes =
      lastClickedNote.parentId === null
        ? notes.filter(
          (note) =>
            note.notebookId === lastClickedNote.notebookId &&
            note.parentId === null,
        )
        : notes.filter((note) => note.parentId === lastClickedNote.parentId);

    setHistory(remainingHistory);
    setNavContent(siblingNotes);
    setNoteOpened(parentNote !== null);
    setNoteName(parentNote?.name ?? null);
    setNotesContent(parentNote?.content ?? "");

    // remove the last / and note name from the path
    setCurrentPath(currentPath.replace(`${noteName}/`, ""));
  };

  const handleCreateButtonClick = () => {
    setIsCreateDialogOpen(true);
  };

  const handleCloseCreateDialog = () => {
    setIsCreateDialogOpen(false);
  };

  const handleCreateNotebook = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); 

    const name = newNotebookName.trim();
    if (!name) {
      return;
    }

    if (!userId) {
      setErrorMessage("Please log in before creating a notebook.");
      return;
    }

    try {
      const createdNotebook = await notebookApi.createNotebook(
        name,
        newNotebookColor,
        userId,
      );
      setNotebooks((currentNotebooks) => [
        ...currentNotebooks,
        createdNotebook,
      ]);
      setNewNotebookName("");
      setNewNotebookColor("#164346");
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
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    const noteToDelete = notes.find((note) => note.id === noteId);
    if (!noteToDelete) {
      throw new Error(`Note not found: ${noteId}`);
    }

    try {
      await notesApi.deleteNote(noteId);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete note.",
      );
      return;
    }

    const deletedNoteIds = new Set([noteId]);
    let hasNewDescendants = true;
    while (hasNewDescendants) {
      hasNewDescendants = false;
      for (const note of notes) {
        if (
          note.parentId !== null &&
          deletedNoteIds.has(note.parentId) &&
          !deletedNoteIds.has(note.id)
        ) {
          deletedNoteIds.add(note.id);
          hasNewDescendants = true;
        }
      }
    }

    setNotes((currentNotes) =>
      currentNotes.filter((note) => !deletedNoteIds.has(note.id)),
    );
    setNavContent(
      notes.filter(
        (note) =>
          note.notebookId === noteToDelete.notebookId &&
          note.parentId === noteToDelete.parentId &&
          !deletedNoteIds.has(note.id),
      ),
    );

    if (history.some((historyNoteId) => deletedNoteIds.has(historyNoteId))) {
      const remainingHistory = history.filter(
        (historyNoteId) => !deletedNoteIds.has(historyNoteId),
      );
      const parentNote =
        remainingHistory.length > 0
          ? (notes.find(
            (note) =>
              note.id === remainingHistory[remainingHistory.length - 1],
          ) ?? null)
          : null;
      const updatedNavigation = parentNote
        ? notes.filter(
          (note) =>
            note.parentId === parentNote.id && !deletedNoteIds.has(note.id),
        )
        : notes.filter(
          (note) =>
            note.notebookId === noteToDelete.notebookId &&
            note.parentId === null &&
            !deletedNoteIds.has(note.id),
        );

      setHistory(remainingHistory);
      setNavContent(updatedNavigation);
      setNoteOpened(parentNote !== null);
      setNoteName(parentNote?.name ?? null);
      setNotesContent(parentNote?.content ?? "");
    }
    setErrorMessage(null);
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
    setNotes((currentNotes) =>
      currentNotes.filter((note) => note.notebookId !== notebookId),
    );
    setNavContent([]);

    if (openedNotebook?.id === notebookId) {
      setOpenedNotebook(null);
      setHistory([]);
      setNoteOpened(false);
      setNoteName(null);
      setNotesContent("");
    }
    setErrorMessage(null);
  };

  const handleEditNotebookButtonClick = (
    notebook: Notebook,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    setEditingItem({ type: "notebook", item: notebook });
    setEditName(notebook.name);
    setEditNotebookColor(notebook.colorHex ?? "#164346");
  };

  const handleEditNoteButtonClick = (
    note: Note,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    setEditingItem({ type: "note", item: note });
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
            "parentId" in item && item.id === updatedNote.id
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

    if (openedNotebook === null) {
      throw new Error("Cannot create a note without an opened notebook.");
    }

    const name = newNoteName.trim();
    if (!name) {
      return;
    }

    const parentId = noteOpened ? (history[history.length - 1] ?? null) : null;
    try {
      const newNote = await notesApi.createNote(
        name,
        openedNotebook.id,
        parentId,
      );
      setNotes((currentNotes) => [...currentNotes, newNote]);
      setHistory((currentHistory) => [...currentHistory, newNote.id]);
      setNavContent([]);
      setNotesContent(newNote.content);
      setNoteName(newNote.name);
      setNoteOpened(true);
      setNewNoteName("");
      setIsCreateDialogOpen(false);
      setErrorMessage(null);
      setCurrentPath(currentPath + `${name}/`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create note.",
      );
    }
  };

  const handleSaveNote = async () => {
    const noteId = history[history.length - 1];
    if (!noteId || noteName === null) {
      return;
    }

    const previousNoteName = notes.find((note) => note.id === noteId)?.name;

    try {
      const updatedNote = await notesApi.updateNote(noteId, {
        name: noteName,
        content: notesContent,
      });
      setNotes((currentNotes) =>
        currentNotes.map((note) => (note.id === noteId ? updatedNote : note)),
      );
      setNavContent((currentContent) =>
        currentContent.map((item): Notebook | Note =>
          "parentId" in item && item.id === noteId ? updatedNote : item,
        ),
      );
      if (previousNoteName) {
        setCurrentPath(
          currentPath.replace(
            `${previousNoteName}/`,
            `${updatedNote.name}/`,
          ),
        );
      }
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
    handleDeleteNote,
    handleDeleteNotebook,
    handleCreateNote,
    handleSaveNote,
    handleEditNotebookButtonClick,
    handleEditNoteButtonClick,
    handleEditItem,
    handleCloseEditDialog,
    isCreateDialogOpen,
    editingItem,
    newNotebookName,
    setNewNotebookName,
    newNoteName,
    setNewNoteName,
    newNotebookColor,
    setNewNotebookColor,
    editName,
    setEditName,
    editNotebookColor,
    setEditNotebookColor,
    openedNotebook,
    noteOpened,
    noteName,
    setNoteName,
    errorMessage:
      errorMessage ??
      (!userId ? "Please log in to load your notebooks." : null),
    currentPath,
  };
}

export type NotesViewModel = ReturnType<typeof useNotesViewModel>;
