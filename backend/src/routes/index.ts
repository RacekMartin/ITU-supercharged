import { Router } from "express";
import { userRouter } from "./user.routes";
import { taskRouter } from "./task.routes";
import { noteRouter } from "./note.routes";
import { categoryRouter } from "./category.routes";
import { eventRouter } from "./event.routes";
import { notebookRouter } from "./notebook.routes";

const mainRouter = Router();

mainRouter.use('/user', userRouter);
mainRouter.use('/task', taskRouter);
mainRouter.use('/note', noteRouter);
mainRouter.use('/category', categoryRouter)
mainRouter.use('/event', eventRouter)
mainRouter.use('/notebook', notebookRouter)

export { mainRouter }