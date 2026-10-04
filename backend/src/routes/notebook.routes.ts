// Martin Raček, xracekm00

import { Router } from "express";
import * as NotebookController from "../controllers/notebook.controller";

const notebookRouter = Router();

notebookRouter.post("/", NotebookController.handleCreateNotebook);
notebookRouter.get("/:userId/active", NotebookController.handleGetAllUsersActiveNotebooks);
notebookRouter.get("/:userId/deleted", NotebookController.handleGetAllUsersDeletedNotebooks);
notebookRouter.patch("/:notebookId", NotebookController.handleUpdateNotebook);
notebookRouter.patch("/:notebookId/restore", NotebookController.handleRestoreNotebook);
notebookRouter.delete("/:notebookId", NotebookController.handleDeleteNotebook);

export{ notebookRouter };