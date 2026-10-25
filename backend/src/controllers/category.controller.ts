// Martin Raček, xracekm00

import type { Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import * as CategoryRepository from "../repositories/category.repository";

function isNotFoundError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
}

export const handleCreateCategory = async (req: Request, res: Response): Promise<void> => {
    const { name, colorHex, userId } = req.body;

    if (!name || !userId) {
        res.status(400).send({ message: "Fields name and userId are requiered" });
        return;
    }

    const data: Prisma.CategoryCreateInput = {
        name: name,
        colorHex: colorHex,
        user: { connect: { id: userId } }
    }

    try {
        const category = await CategoryRepository.createCategory(data);
        res.status(201).send({ data: { category } });
    } catch (error) {
        res.status(500).send({ message: "Unable to create category" });
    }
}

export const handleGetUsersCategories = async (req: Request<{ userId: string }>, res: Response): Promise<void> => {
    try {
        const categories = await CategoryRepository.getAllUsersCategories(req.params.userId);
        res.status(200).send({ data: { categories } });
    } catch (error) {
        res.status(500).send({ message: "Unable to load categories" });
    }
}

export const handleUpdateCategory = async (req: Request<{ categoryId: string}>, res: Response): Promise<void> => {
    const { name, colorHex} = req.body
    const data: Prisma.CategoryUpdateInput = {
        name: name,
        colorHex: colorHex
    }

    if ("name" in req.body && !name) {
        res.status(400).send({ message: "Field name cannot be left empty when modifying category"});
        return;
    }

    try {
        const category = await CategoryRepository.updateCategory(req.params.categoryId, data);
        res.status(200).send({ data: { category } });
    } catch (error) {
        if (isNotFoundError(error)) {
            res.status(404).send({ message: "Category not found" });
        } else {
            res.status(500).send({ message: "Unable to update category" });
        }
    }
}

export const handleDeleteCategory = async (req: Request<{ categoryId: string }>, res: Response): Promise<void> => {
    try {
        await CategoryRepository.deleteCategory(req.params.categoryId);
        res.status(204).send();
    } catch (error) {
        if(isNotFoundError(error)){
            res.status(404).send({ message: "Category not found" });
        } else {
            res.status(500).send({ message: "Unable to delete category" });
        }
    }
}

export const handleAddTimeSpent = async (req: Request<{categoryId: string}>, res: Response): Promise<void> => {
    const seconds = Number(req.body.seconds);

    if(!Number.isInteger(seconds) || seconds <= 0) {
        res.status(400).send({ message: "Field seconds must be a positive integer" });
        return;
    }

    try {
        const category = await CategoryRepository.addTimeSpent(req.params.categoryId, seconds);
        res.status(200).send({ data: { category } });
    } catch (error) {
        if(isNotFoundError(error)){
            res.status(404).send({ message: "Category not found" });
        } else {
            res.status(500).send({ message: "Unable to update time" });
        }
    }
}