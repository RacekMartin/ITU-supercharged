import { Router } from "express";
import * as NoteController from "../controllers/note.controller"

const noteRouter = Router();

noteRouter.post('/', NoteController.handleCreateNote);
noteRouter.get('/notebook/:notebookId', NoteController.handleGetNotebookNotes);
noteRouter.get('/notebook/:notebookId/deleted', NoteController.handleGetDeletedNotebookNotes);
noteRouter.get('/:noteId', NoteController.handleGetUsersNote);
noteRouter.delete('/:noteId', NoteController.handleDeleteNote);
noteRouter.patch('/:noteId/restore', NoteController.handleRestoreNote);
noteRouter.patch('/:noteId', NoteController.handleUpdateNote);

export { noteRouter }