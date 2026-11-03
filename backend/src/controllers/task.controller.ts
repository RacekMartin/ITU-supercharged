import { type Request, type Response } from "express";
import * as TaskRepository from "../repositories/task.repository";
import { Prisma, type Task } from "../generated/prisma/client";

export const handleCreateTask = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const {
    name,
    description,
    isImportant,
    isCompleted,
    deadline,
    userId,
    categoryId,
  } = req.body;

  const taskData: Prisma.TaskCreateInput = {
    name,
    description,
    isImportant,
    isCompleted,
    deadline: deadline ? new Date(deadline) : null,
    user: { connect: { id: userId } },
  };

  if (categoryId) {
    taskData.category = { connect: { id: categoryId } };
  }

  try {
    const createdTask = await TaskRepository.createTask(taskData);
    res.status(201).send({
      data: {
        task: createdTask,
      },
    });
  } catch (error) {
    res.status(500).send({
      message: "Unable to create new task.",
    });
  }
};

export const handleDeleteTask = async (
  req: Request<{ taskId: string }>,
  res: Response,
): Promise<void> => {
  const taskId: string = req.params.taskId;

  try {
    await TaskRepository.deleteTask(taskId);
    res.status(204).send();
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).send({ message: "Task not found" });
    } else {
      res.status(500).send({ message: "Unable to delete task" });
    }
  }
};

export const handleUpdateTask = async (
  req: Request<{ taskId: string }>,
  res: Response,
): Promise<void> => {
  const taskId: string = req.params.taskId;
  const data: Prisma.TaskUpdateInput = { ...req.body };

  // Change deadline only when specified in request
  if ("deadline" in req.body) {
    data.deadline = req.body.deadline ? new Date(req.body.deadline) : null;
  }

  try {
    const updatedTask = await TaskRepository.updateTask(taskId, data);
    res.status(200).send({
      data: {
        task: updatedTask,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).send({ message: "Task not found" });
    } else {
      res.status(500).send({ message: "Unable to update task" });
    }
  }
};

export const handleGetUsersTasks = async (
  req: Request<
    { userId: string },
    any,
    any,
    { section?: string; categoryIds?: string; isImportant?: string }
  >,
  res: Response,
): Promise<void> => {
  const userId = req.params.userId;
  const { section, categoryIds, isImportant } = req.query;

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000 - 1);

  const startOfTomorrow = new Date(
    startOfToday.getTime() + 24 * 60 * 60 * 1000,
  );
  const endOfTomorrow = new Date(endOfToday.getTime() + 24 * 60 * 60 * 1000);

  const endOfNext7Days = new Date(
    endOfToday.getTime() + 7 * 24 * 60 * 60 * 1000,
  );

  let dateFilter: Prisma.TaskWhereInput = {};

  if (section === "Today") {
    dateFilter = {
      OR: [
        { deadline: { gte: startOfToday, lte: endOfToday } },
        { deadline: { lt: startOfToday }, isCompleted: false },
      ],
    };
  } else if (section === "Tomorrow") {
    dateFilter = {
      deadline: { gte: startOfTomorrow, lte: endOfTomorrow },
    };
  } else if (section === "Next 7 Days") {
    dateFilter = {
      OR: [
        { deadline: { gte: startOfToday, lte: endOfNext7Days } },
        { deadline: { lt: startOfToday }, isCompleted: false },
      ],
    };
  }

  const whereClause: Prisma.TaskWhereInput = {
    userId: userId,
    ...dateFilter,
  };
  if (categoryIds) {
    const idsArray = categoryIds.split(",");
    whereClause.categoryId = { in: idsArray };
  }

  if (isImportant === "true") {
    whereClause.isImportant = true;
  }

  const usersTasks: Task[] = await TaskRepository.getAllUsersTasks(whereClause);

  res.status(200).send({
    data: {
      tasks: usersTasks,
    },
  });
};
