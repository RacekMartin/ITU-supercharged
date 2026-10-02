import { Router } from "express";
import * as NoteController from "../controllers/note.controller"

const noteRouter = Router();

noteRouter.post('/', NoteController.handleCreateNote);
noteRouter.get('/:noteId', NoteController.handleGetUsersNote);
noteRouter.delete('/:noteId', NoteController.handleDeleteNote);
noteRouter.patch('/:noteId', NoteController.handleUpdateNote);

export { noteRouter }