// Martin Raček, xracekm00

import { db } from "../../prisma/db";
import type { Category, Prisma } from "../generated/prisma/client";

export const createCategory = async (
  data: Prisma.CategoryCreateInput,
): Promise<Category> => {
  return await db.category.create({ data });
};

export const getAllUsersCategories = async (
  userId: string,
): Promise<Category[]> => {
  return await db.category.findMany({
    where: { userId: userId },
    orderBy: { name: "asc" },
  });
};

export const updateCategory = async (
  categoryId: string,
  data: Prisma.CategoryUpdateInput,
): Promise<Category> => {
  return await db.category.update({
    where: { id: categoryId },
    data: data,
  });
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  await db.category.delete({
    where: { id: categoryId },
  });
};

export const addTimeSpent = async (
  categoryId: string,
  seconds: number,
): Promise<Category> => {
  return await db.category.update({
    where: { id: categoryId },
    data: { timeSpentSec: { increment: seconds }, lastStudietAt: new Date() },
  });
};
