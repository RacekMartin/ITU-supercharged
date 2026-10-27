import { useEffect, useState } from "react";
import notebookApi, { type Notebook } from "../services/notebookApi";

type Note = {
    id: string;
    name: string;
    content: string;
    notebookId: string;
    parentId: string | null;
};

export default function useNotesViewModel() {

    const [preview, setPreview] = useState(true);
    const [notesContent, setNotesContent] = useState('');
    const [notebooks, setNotebooks] = useState<Notebook[]>([]);
    const [notes, setNotes] = useState<Note[]>([]); // todo: update 
    const [navContent, setNavContent] = useState<Note[] | Notebook[]>([]);
    const [history, setHistory] = useState<string[]>([]);
    const [openedNotebook, setOpenedNotebook] = useState<null | string>(null);
    const [noteOpened, setNoteOpened] = useState(false);
    const [noteName, setNoteName] = useState<string | null>(null);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [notebooksLoading, setNotebooksLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // fetch users notebooks based on their id upon mounting the notes page
    useEffect(() => {
        let isMounted = true; // when false the notes view ignores the fetched data and does not update the view itself

        const loadNotebooks = async () => {
            const userId = sessionStorage.getItem('userId');
            if (!userId) {
                if (isMounted) {
                    setErrorMessage('Your user session was not found. Please log in again.');
                    setNotebooksLoading(false);
                }
                return;
            }

            try {
                const loadedNotebooks = await notebookApi.getActiveNotebooks(userId);
                if (isMounted) {
                    setNotebooks(loadedNotebooks);
                    setNavContent(loadedNotebooks);
                }
            } catch (error) {
                if (isMounted) {
                    setErrorMessage(error instanceof Error ? error.message : 'Unable to load notebooks.');
                }
            } finally {
                if (isMounted) {
                    setNotebooksLoading(false);
                }
            }
        };

        void loadNotebooks();
        return () => { // runs everytime the page is unmounted - change page via navigation
            isMounted = false;
        };
    }, []);

    const handleNoteClick = (clickedId: string) => {
        const note = notes.find((mockNote) => mockNote.id === clickedId);
        if (!note) {
            throw new Error(`Note not found: ${clickedId}`);
        }

        const childNotes = notes.filter(
            (mockNote) => mockNote.parentId === clickedId
        );

        setHistory((previousHistory) => [...previousHistory, clickedId]);
        setNavContent(childNotes);
        setNotesContent(note.content);
        setNoteName(note.name);
        setNoteOpened(true);
    }

    const handleNotebookClick = (clickedId: string) => {
        const notebook = notebooks.find((mockNoteBook) => mockNoteBook.id === clickedId);
        if (!notebook) {
            throw new Error(`Note not found: ${clickedId}`);
        }

        const notebookNotes = notes.filter(
            (mockNoteBook) =>
                mockNoteBook.notebookId === clickedId &&
                mockNoteBook.parentId === null
        );

        setOpenedNotebook(clickedId);
        setNavContent(notebookNotes);
        setHistory([]);
        setNoteOpened(false);
    }

    const handleBackButtonClick = () => {
        // no opened notes - display notebooks
        if (history.length === 0) {
            setNavContent(notebooks);
            setOpenedNotebook(null);
            setNoteOpened(false);
            return;
        }

        // there are other notes above the current ones in the hierarchy - display notes
        const lastClickedNoteId = history[history.length - 1];
        const remainingHistory = history.slice(0, -1);
        const lastClickedNote = notes.find((mockNote) => mockNote.id === lastClickedNoteId);

        if (!lastClickedNote) {
            throw new Error(`Note not found: ${lastClickedNoteId}`);
        }

        const parentNote = remainingHistory.length > 0
            ? notes.find((mockNote) => mockNote.id === remainingHistory[remainingHistory.length - 1])
            : null;
        const siblingNotes = lastClickedNote.parentId === null
            ? notes.filter((mockNote) => mockNote.notebookId === lastClickedNote.notebookId && mockNote.parentId === null)
            : notes.filter((mockNote) => mockNote.parentId === lastClickedNote.parentId);

        setHistory(remainingHistory);
        setNavContent(siblingNotes);
        setNoteOpened(parentNote !== null);
        setNoteName(parentNote?.name ?? null);
        setNotesContent(parentNote?.content ?? '');
    };

    const handleCreateButtonClick = () => {
        setIsCreateDialogOpen(true);
    };

    const handleCloseCreateDialog = () => {
        setIsCreateDialogOpen(false);
    };

    const handleCreateNotebook = async (name: string): Promise<boolean> => {
        const userId = sessionStorage.getItem('userId');
        if (!userId) {
            setErrorMessage('Your user session was not found. Please log in again.');
            return false;
        }

        try {
            const createdNotebook = await notebookApi.createNotebook(name, userId);
            setNotebooks((currentNotebooks) => [...currentNotebooks, createdNotebook]);
            setErrorMessage(null);
            return true;
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Unable to create notebook.');
            return false;
        }
    };

    const handleCreateNote = (name: string) => {
        if (openedNotebook === null) {
            throw new Error('Cannot create a note without an opened notebook.');
        }

        const parentId = noteOpened ? history[history.length - 1] ?? null : null;
        const newNote: Note = {
            id: crypto.randomUUID(),
            name,
            content: '',
            notebookId: openedNotebook,
            parentId,
        };

        setNotes((currentNotes) => [...currentNotes, newNote]);
        setHistory((currentHistory) => [...currentHistory, newNote.id]);
        setNavContent([]);
        setNotesContent(newNote.content);
        setNoteName(newNote.name);
        setNoteOpened(true);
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
        handleCreateNote,
        isCreateDialogOpen,
        notebooksLoading,
        errorMessage,
        openedNotebook,
        noteOpened,
        noteName,
        setNoteName
    };
}

export type NotesViewModel = ReturnType<typeof useNotesViewModel>;