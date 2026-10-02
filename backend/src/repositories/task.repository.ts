import { db } from "../../prisma/db";
import type { Prisma, Task } from "../generated/prisma/client";

export type UpdateableTaskData = {
    name?: string,
    details?: string,
    isImportant?: boolean,
    isCompleted?: boolean,
    deadline?: Date,
};


export const createTask = async (data: Prisma.TaskCreateInput): Promise<Task | null> => {
    return db.task.create({
        data
    });
};

export const deleteTask = async (taskId: string): Promise<void> => {
    await db.task.delete({
        where: {
            id: taskId
        }
    })
};

export const updateTask = async (taskId: string, data: UpdateableTaskData): Promise<Task> => {
    return await db.task.update({
        where: {
            id: taskId
        },
        data
    })
}

export const getAllUsersTasks = async (userId: string): Promise<Task[]> => {
    return db.task.findMany({
        where: {
            userId
        }
    });
}
