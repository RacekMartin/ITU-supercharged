import { useState } from "react";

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
    const [openedNotebook, setOpenedNotebook] = useState<null | string>(null);
    const [noteOpened, setNoteOpened] = useState(false);
    const [noteName, setNoteName] = useState<string | null>(null);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

    // todo: update to fetch the real db data leter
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

    const handleCreateNotebook = (name: string) => {
        const newNotebook: Notebook = {
            id: crypto.randomUUID(),
            name,
            colorHex: null,
            deleteTime: null,
            userId: mockNotebooks[0].userId,
        };

        setNotebooks((currentNotebooks) => [...currentNotebooks, newNotebook]);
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
        openedNotebook,
        noteOpened,
        noteName,
        setNoteName
    };
}

export type NotesViewModel = ReturnType<typeof useNotesViewModel>;