import { Router } from "express";
import { userRouter } from "./user.routes";
import { taskRouter } from "./task.routes";
import { noteRouter } from "./note.routes";
import { categoryRouter } from "./category.routes";

const mainRouter = Router();

mainRouter.use('/user', userRouter);
mainRouter.use('/task', taskRouter);
mainRouter.use('/note', noteRouter);
mainRouter.use('/category', categoryRouter)

export { mainRouter }