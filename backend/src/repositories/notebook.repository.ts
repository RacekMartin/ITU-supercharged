// Martin Raček, xracekm00

import { db } from "../../prisma/db"
import type { Notebook, Prisma } from "../generated/prisma/client"

export const createNotebook = async (data: Prisma.NotebookCreateInput): Promise<Notebook> => {
    return await db.notebook.create({ data })
}

export const getAllUsersActiveNotebooks = async (userId: string): Promise<Notebook[]> => {
    return await db.notebook.findMany({
        where: {userId: userId, deleteTime: null},
        orderBy: {name: "asc"}
    })
}

export const getAllUsersDeletedNotebooks = async (userId: string): Promise<Notebook[]> => {
    return await db.notebook.findMany({
        where: {userId: userId, deleteTime: { not: null } },
        orderBy: {name: "asc"}
    })
}

export const updateNotebook = async (notebookId: string, data: Prisma.NotebookUpdateInput): Promise<Notebook> => {
    return await db.notebook.update({
        where: {id: notebookId},
        data: data
    })
}

export const softDeleteNotebook = async (notebookId: string): Promise<Notebook> => {
    return await db.notebook.update({
        where: { id: notebookId },
        data: { deleteTime: new Date() }
    })
}

export const restoreNotebook = async (notebookId: string): Promise<Notebook> => {
    return await db.notebook.update({
        where: { id: notebookId },
        data: { deleteTime: null}
    })
}