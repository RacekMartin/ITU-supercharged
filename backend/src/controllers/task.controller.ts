import { type Request, type Response } from "express";
import * as TaskRepository from "../repositories/task.repository";
import type { Prisma, Task } from "../generated/prisma/client";

export const handleCreateTask = async (req: Request, res: Response): Promise<void> => {
    const { name, details, isImportant, isCompleted, deadline, userId, categoryId } = req.body;

    const taskData: Prisma.TaskCreateInput = {
        name,
        details,
        isImportant,
        isCompleted,
        deadline: deadline ? new Date(deadline) : null,
        user: { connect: { id: userId } },
    };

    if (categoryId) {
        taskData.category = { connect: { id: categoryId } };
    }

    const createdTask = await TaskRepository.createTask(taskData);

    if (!createdTask) {
        res.status(500).send({
            message: "Unable to create new task."
        });
    }

    res.status(201).send({
        data: {
            task: createdTask
        }
    });
};

export const handleDeleteTask = async (req: Request<{ taskId: string }>, res: Response): Promise<void> => {
    const taskId: string = req.params.taskId;

    try {
        await TaskRepository.deleteTask(taskId);
        res.status(204).send();
    } catch (error) {
        res.status(404).send({
            message: "Task not found"
        });
    }
};

export const handleUpdateTask = async (req: Request<{ taskId: string }>, res: Response): Promise<void> => {
    const taskId: string = req.params.taskId;
    const data: TaskRepository.UpdateableTaskData = req.body;

    try {
        const task = await TaskRepository.updateTask(taskId, data);
        res.status(200).send({
            data: {
                task
            }
        });
    } catch (error) {
        res.status(404).send({
            message: "Task not found"
        });
    }
}

export const handleGetUsersTasks = async (req: Request<{ userId: string }>, res: Response): Promise<void> => {
    const userId = req.params.userId;
    const usersTasks: Task[] = await TaskRepository.getAllUsersTasks(userId);

    res.status(200).send({
        data: {
            tasks: usersTasks
        }
    })
};