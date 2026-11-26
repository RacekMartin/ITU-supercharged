import type { Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import * as NoteRepository from "../repositories/note.repository"


export const handleCreateNote = async (req: Request, res: Response): Promise<void> => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        res.status(400).send({ message: "A JSON object is required" });
        return;
    }

    const { name, content, notebookId } = req.body;

    if (typeof name !== "string" || !name.trim() || typeof notebookId !== "string") {
        res.status(400).send({ message: "Fields name and notebookId are required" });
        return;
    }

    const data: Prisma.NoteCreateInput = {
        name: name.trim(),
        content: typeof content === "string" ? content : "",
        notebook: { connect: { id: notebookId } },
        ...(typeof req.body.parentId === "string"
            ? { parentNote: { connect: { id: req.body.parentId } } }
            : {})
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

export const handleGetNotebookNotes = async (req: Request<{ notebookId: string }>, res: Response): Promise<void> => {
    try {
        const notes = await NoteRepository.getNotesByNotebook(req.params.notebookId);
        res.status(200).send({ data: { notes } });
    } catch (error) {
        res.status(500).send({ message: "Unable to load notes" });
    }
};

export const handleGetDeletedNotebookNotes = async (req: Request<{ notebookId: string }>, res: Response): Promise<void> => {
    try {
        const notes = await NoteRepository.getDeletedNotesByNotebook(req.params.notebookId);
        res.status(200).send({ data: { notes } });
    } catch (error) {
        res.status(500).send({ message: "Unable to load deleted notes" });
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
        await NoteRepository.softDeleteNote(req.params.noteId);
        res.status(204).send();
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            res.status(404).send({ message: "Note not found" });
        } else {
            res.status(500).send({ message: "Unable to delete note" });
        }
    }
};

export const handleRestoreNote = async (req: Request<{ noteId: string }>, res: Response): Promise<void> => {
    try {
        const note = await NoteRepository.restoreNote(req.params.noteId);
        res.status(200).send({ data: { note } });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            res.status(404).send({ message: "Note not found" });
        } else {
            res.status(500).send({ message: "Unable to restore note" });
        }
    }
};

export const handleUpdateNote = async (req: Request<{ noteId: string }>, res: Response): Promise<void> => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        res.status(400).send({ message: "A JSON object is required" });
        return;
    }

    const noteId: string = req.params.noteId;
    const data: Prisma.NoteUpdateInput = {};

    if ("name" in req.body) {
        if (typeof req.body.name !== "string" || !req.body.name.trim()) {
            res.status(400).send({ message: "Note name cannot be empty" });
            return;
        }
        data.name = req.body.name.trim();
    }

    if ("content" in req.body) {
        if (typeof req.body.content !== "string") {
            res.status(400).send({ message: "Note content must be a string" });
            return;
        }
        data.content = req.body.content;
    }

    if (Object.keys(req.body).length === 0 || Object.keys(data).length === 0) {
        res.status(400).send({ message: "Provide a note name or content to update" });
        return;
    }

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