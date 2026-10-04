// Martin Raček, xracekm00

import { Router } from "express";
import * as EventController from "../controllers/event.controller";

const eventRouter = Router();

eventRouter.post("/", EventController.handleCreateEvent);
eventRouter.get("/:userId", EventController.handleGetUsersEvents);
eventRouter.patch("/:eventId", EventController.handleUpdateEvent);
eventRouter.delete("/:eventId", EventController.handleDeleteEvent);

export{ eventRouter };