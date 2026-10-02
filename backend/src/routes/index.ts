import { Router } from "express";
import { userRouter } from "./user.routes";
import { taskRouter } from "./task.routes";

const mainRouter = Router();

mainRouter.use('/user', userRouter);
mainRouter.use('/task', taskRouter);

export { mainRouter }