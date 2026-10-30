import { useEffect, useState, type FormEvent, type MouseEvent } from "react";

type Notebook = {
    id: string;
    name: string;
    colorHex: string | null;
    deleteTime: string | null;
    userId: string;
};

type Note = {
    id: string;
    name: string;
    content: string;
    notebookId: string;
    parentId: string | null;
};

type OpenedNotebookInfo = {
    id: string;
    notebookName: string;
}

const mockNotebooks: Notebook[] = [
    {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Personal',
        colorHex: '#7C3AED',
        deleteTime: null,
        userId: '550e8400-e29b-41d4-a716-446655440000',
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440002',
        name: 'School',
        colorHex: '#2563EB',
        deleteTime: null,
        userId: '550e8400-e29b-41d4-a716-446655440000',
    },
];

const mockNotes: Note[] = [
    {
        id: '550e8400-e29b-41d4-a716-446655440101',
        name: 'Project notes',
        content: 'Notes for the current project',
        notebookId: '550e8400-e29b-41d4-a716-446655440002',
        parentId: null,
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440102',
        name: 'Math',
        content: 'Math notes',
        notebookId: '550e8400-e29b-41d4-a716-446655440002',
        parentId: null,
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440103',
        name: 'Complex numbers',
        content: 'Notes about complex numbers',
        notebookId: '550e8400-e29b-41d4-a716-446655440002',
        parentId: '550e8400-e29b-41d4-a716-446655440102',
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440104',
        name: 'Real numbers',
        content: 'Notes about real numbers',
        notebookId: '550e8400-e29b-41d4-a716-446655440002',
        parentId: '550e8400-e29b-41d4-a716-446655440102',
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440105',
        name: 'Random notes',
        content: 'Miscellaneous notes',
        notebookId: '550e8400-e29b-41d4-a716-446655440001',
        parentId: null,
    },
];

export default function useNotesViewModel() {

    const [preview, setPreview] = useState(true);
    const [notesContent, setNotesContent] = useState('');
    const [notebooks, setNotebooks] = useState<Notebook[]>(mockNotebooks);
    const [notes, setNotes] = useState<Note[]>(mockNotes);
    const [navContent, setNavContent] = useState<Note[] | Notebook[]>([]);
    const [history, setHistory] = useState<string[]>([]);
    const [openedNotebook, setOpenedNotebook] = useState<null | OpenedNotebookInfo>(null);
    const [noteOpened, setNoteOpened] = useState(false);
    const [noteName, setNoteName] = useState<string | null>(null);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [newNotebookName, setNewNotebookName] = useState('');
    const [newNoteName, setNewNoteName] = useState('');
    const [newNotebookColor, setNewNotebookColor] = useState('#164346');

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

        setOpenedNotebook({id: clickedId, notebookName: notebook.name});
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

    useEffect(() => {
        if (!isCreateDialogOpen) {
            return;
        }

        const handleClickOutsideCreateDialog = (event: globalThis.MouseEvent) => {
            const target = event.target;
            if (!(target instanceof Element) || !target.closest('#create-new-item')) {
                setIsCreateDialogOpen(false);
            }
        };

        document.addEventListener('click', handleClickOutsideCreateDialog, true);
        return () => document.removeEventListener('click', handleClickOutsideCreateDialog, true);
    }, [isCreateDialogOpen]);

    const handleCreateNotebook = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const name = newNotebookName.trim();
        if (!name) {
            return;
        }

        const newNotebook: Notebook = {
            id: crypto.randomUUID(),
            name,
            colorHex: newNotebookColor,
            deleteTime: null,
            userId: mockNotebooks[0].userId,
        };

        setNotebooks((currentNotebooks) => [...currentNotebooks, newNotebook]);
        setNewNotebookName('');
        setNewNotebookColor('#164346');
        setIsCreateDialogOpen(false);
    };

    const handleDeleteNote = (noteId: string, event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();

        const noteToDelete = notes.find((note) => note.id === noteId);
        if (!noteToDelete) {
            throw new Error(`Note not found: ${noteId}`);
        }

        const deletedNoteIds = new Set([noteId]);
        let hasNewDescendants = true;
        while (hasNewDescendants) {
            hasNewDescendants = false;
            for (const note of notes) {
                if (note.parentId !== null && deletedNoteIds.has(note.parentId) && !deletedNoteIds.has(note.id)) {
                    deletedNoteIds.add(note.id);
                    hasNewDescendants = true;
                }
            }
        }

        setNotes((currentNotes) => currentNotes.filter((note) => !deletedNoteIds.has(note.id)));
        setNavContent(notes.filter((note) =>
            note.notebookId === noteToDelete.notebookId &&
            note.parentId === noteToDelete.parentId &&
            !deletedNoteIds.has(note.id)
        ));

        if (history.some((historyNoteId) => deletedNoteIds.has(historyNoteId))) {
            const remainingHistory = history.filter((historyNoteId) => !deletedNoteIds.has(historyNoteId));
            const parentNote = remainingHistory.length > 0
                ? notes.find((note) => note.id === remainingHistory[remainingHistory.length - 1]) ?? null
                : null;
            const updatedNavigation = parentNote
                ? notes.filter((note) => note.parentId === parentNote.id && !deletedNoteIds.has(note.id))
                : notes.filter((note) =>
                    note.notebookId === noteToDelete.notebookId &&
                    note.parentId === null &&
                    !deletedNoteIds.has(note.id)
                );

            setHistory(remainingHistory);
            setNavContent(updatedNavigation);
            setNoteOpened(parentNote !== null);
            setNoteName(parentNote?.name ?? null);
            setNotesContent(parentNote?.content ?? '');
        }
    };

    const handleDeleteNotebook = (notebookId: string, event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();

        const notebookToDelete = notebooks.find((notebook) => notebook.id === notebookId);
        if (!notebookToDelete) {
            throw new Error(`Notebook not found: ${notebookId}`);
        }

        setNotebooks((currentNotebooks) =>
            currentNotebooks.filter((notebook) => notebook.id !== notebookId)
        );
        setNotes((currentNotes) =>
            currentNotes.filter((note) => note.notebookId !== notebookId)
        );
        setNavContent([]);

        if (openedNotebook?.id === notebookId) {
            setOpenedNotebook(null);
            setHistory([]);
            setNoteOpened(false);
            setNoteName(null);
            setNotesContent('');
        }
    };

    const handleCreateNote = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (openedNotebook === null) {
            throw new Error('Cannot create a note without an opened notebook.');
        }

        const name = newNoteName.trim();
        if (!name) {
            return;
        }

        const parentId = noteOpened ? history[history.length - 1] ?? null : null;
        const newNote: Note = {
            id: crypto.randomUUID(),
            name,
            content: '',
            notebookId: openedNotebook.id,
            parentId,
        };

        setNotes((currentNotes) => [...currentNotes, newNote]);
        setHistory((currentHistory) => [...currentHistory, newNote.id]);
        setNavContent([]);
        setNotesContent(newNote.content);
        setNoteName(newNote.name);
        setNoteOpened(true);
        setNewNoteName('');
        setIsCreateDialogOpen(false);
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
        isCreateDialogOpen,
        newNotebookName,
        setNewNotebookName,
        newNoteName,
        setNewNoteName,
        newNotebookColor,
        setNewNotebookColor,
        openedNotebook,
        noteOpened,
        noteName,
        setNoteName
    };
}

export type NotesViewModel = ReturnType<typeof useNotesViewModel>;