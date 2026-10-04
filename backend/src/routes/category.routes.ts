// Martin Raček, xracekm00

import { Router } from "express";
import * as CategoryController from "../controllers/category.controller";

const categoryRouter = Router();

categoryRouter.post("/", CategoryController.handleCreateCategory);
categoryRouter.get("/:userId", CategoryController.handleGetUsersCategories);
categoryRouter.patch("/:categoryId", CategoryController.handleUpdateCategory);
categoryRouter.patch("/:categoryId/time", CategoryController.handleAddTimeSpent);
categoryRouter.delete("/:categoryId", CategoryController.handleDeleteCategory);

export{ categoryRouter };