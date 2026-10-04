import type { Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import * as NoteRepository from "../repositories/note.repository"


export const handleCreateNote = async (req: Request, res: Response): Promise<void> => {
    const { name, content, notebookId } = req.body;

    const data: Prisma.NoteCreateInput = {
        name,
        content,
        notebook: { connect: { id: notebookId } }
    };

    try {
        const createdNote = await NoteRepository.createNote(data);
        res.status(201).send({
            data: {
                note: createdNote
            }
        });
    } catch (error) {
        res.status(500).send({
            message: "Unable to create note"
        });
    }
};

export const handleGetUsersNote = async (req: Request<{ noteId: string }>, res: Response): Promise<void> => {
    const note = await NoteRepository.getNote(req.params.noteId)

    if (!note) {
        res.status(404).send({
            message: "Note not found"
        });
        return;
    }

    res.status(200).send({
        data: {
            note
        }
    })
};

export const handleDeleteNote = async (req: Request<{ noteId: string }>, res: Response): Promise<void> => {
    try {
        await NoteRepository.deleteNote(req.params.noteId);
        res.status(204).send();
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            res.status(404).send({ message: "Note not found" });
        } else {
            res.status(500).send({ message: "Unable to delete note" });
        }
    }
}

export const handleUpdateNote = async (req: Request<{ noteId: string }>, res: Response): Promise<void> => {
    const noteId: string = req.params.noteId;
    const data: Prisma.NoteUpdateInput = req.body;

    try {
        const updatedNote = await NoteRepository.updateNote(noteId, data);
        res.status(200).send({
            data: {
                note: updatedNote
            }
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            res.status(404).send({ message: "Note not found" });
        } else {
            res.status(500).send({ message: "Unable to update note" });
        }
    }
}