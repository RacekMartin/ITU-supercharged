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
        where: { notebookId },
        orderBy: { name: "asc" }
    });
};

export const deleteNote = async (noteId: string): Promise<void> => {
    await db.note.delete({
        where: {
            id: noteId
        }
    })
};

export const updateNote = async (noteId: string, data: Prisma.NoteUpdateInput): Promise<Note> => {
    return await db.note.update({
        where: {
            id: noteId
        },
        data
    })
}