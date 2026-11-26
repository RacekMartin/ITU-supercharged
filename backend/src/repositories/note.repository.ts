import type { Note, Prisma } from "../generated/prisma/client";
import { db } from "../../prisma/db";


export const createNote = async (data: Prisma.NoteCreateInput): Promise<Note> => {
    return await db.note.create({ data });
};

export const getNote = async (noteId: string): Promise<Note | null> => {
    return await db.note.findFirst({
        where: {
            id: noteId
        }
    })
};

export const getNotesByNotebook = async (notebookId: string): Promise<Note[]> => {
    return await db.note.findMany({
        where: { notebookId, deleteTime: null },
        orderBy: { name: "asc" }
    });
};

export const getDeletedNotesByNotebook = async (notebookId: string): Promise<Note[]> => {
    return await db.note.findMany({
        where: { notebookId, deleteTime: { not: null } },
        orderBy: { name: "asc" }
    });
};

export const softDeleteNote = async (noteId: string): Promise<Note> => {
    return await db.note.update({
        where: { id: noteId },
        data: { deleteTime: new Date() }
    });
};

export const restoreNote = async (noteId: string): Promise<Note> => {
    return await db.note.update({
        where: { id: noteId },
        data: { deleteTime: null }
    });
};

export const updateNote = async (noteId: string, data: Prisma.NoteUpdateInput): Promise<Note> => {
    return await db.note.update({
        where: {
            id: noteId
        },
        data
    })
}