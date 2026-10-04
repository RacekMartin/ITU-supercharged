// Martin Raček, xracekm00

import type { Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import * as NotebookRepository from "../repositories/notebook.repository";

function isNotFoundError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
}

export const handleCreateNotebook = async(req: Request, res: Response): Promise<void> => {
    const { name, colorHex, userId } = req.body

    if (!name || !userId) {
        res.status(400).send({ message: "Fields name and userId are required" });
        return;
    }

    const data: Prisma.NotebookCreateInput = {
        name: name,
        colorHex: colorHex,
        user: { connect: {id: userId}}
    }

    try {
        const notebook = await NotebookRepository.createNotebook(data);
        res.status(201).send({ data: { notebook } });
    } catch (error) {
        res.status(500).send({ message: "Unable to create notebook" });
    }
}

export const handleGetAllUsersActiveNotebooks = async(req: Request<{userId: string}>, res: Response): Promise<void> => {
    try {
        const notebooks = await NotebookRepository.getAllUsersActiveNotebooks(req.params.userId);
        res.status(200).send({ data: { notebooks } });
    } catch (error) {
        res.status(500).send({ message: "Unable to load notebooks" });
    }
}

export const handleGetAllUsersDeletedNotebooks = async(req: Request<{userId: string}>, res: Response): Promise<void> => {
    try {
        const notebooks = await NotebookRepository.getAllUsersDeletedNotebooks(req.params.userId);
        res.status(200).send({ message: { notebooks } });
    } catch (error) {
        res.status(500).send({ message: "Unable to load notebooks" });
    }
}

export const handleUpdateNotebook = async(req: Request<{ notebookId: string }>, res: Response): Promise<void> => {
    const { name, colorHex } = req.body
    const data: Prisma.NotebookUpdateInput = {
        name: name,
        colorHex: colorHex
    }

    if ("name" in req.body && !name) {
        res.status(400).send({ message: "Field name cannot be left empty when modifying notebook"})
        return;
    }

    try {
        const notebook = await NotebookRepository.updateNotebook(req.params.notebookId, data);
        res.status(200).send({ data: { notebook } });
    } catch (error) {
        if (isNotFoundError(error)) {
            res.status(404).send({ message: "Notebook not found" });
        } else {
            res.status(500).send({ message: "Unable to update Notebook" });
        }
    }
}

export const handleDeleteNotebook = async (req: Request<{ notebookId: string }>, res: Response): Promise<void> => {
    try {
        await NotebookRepository.softDeleteNotebook(req.params.notebookId);
        res.status(204).send();
    } catch (error) {
        if(isNotFoundError(error)){
            res.status(404).send({ message: "Notebook not found" });
        } else {
            res.status(500).send({ message: "Unable to delete notebook" });
        }
    }
}

export const handleRestoreNotebook = async (req: Request<{ notebookId: string }>, res: Response): Promise<void> => {
    try {
        const notebook = await NotebookRepository.restoreNotebook(req.params.notebookId);
        res.status(200).send({ data: { notebook } })
    } catch (error) {
        if (isNotFoundError(error)) {
            res.status(404).send({ message: "Notebook not found" })
        } else {
            res.status(500).send({ message: "Unable to restore notebook" })
        }
    }
}