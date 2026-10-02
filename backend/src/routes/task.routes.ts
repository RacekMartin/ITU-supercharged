import { Router } from "express";
import * as TaskController from "../controllers/task.controller";

const taskRouter = Router();

taskRouter.post('/', TaskController.handleCreateTask);
taskRouter.get('/:userId', TaskController.handleGetUsersTasks);
taskRouter.delete('/:taskId', TaskController.handleDeleteTask);
taskRouter.patch('/:taskId', TaskController.handleUpdateTask);

export { taskRouter };