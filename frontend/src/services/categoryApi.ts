// Team work - merge of two branches
// Martin Raček, xracekm00
// Adam Ivan, xivanad00

import type { Category } from "../models/categoryModel";
import { ApiError } from "../errors/errors";

const baseUrl: string = "http://localhost:3000/category";

// GET ../category/:userId
async function getCategories(userId: string): Promise<Category[]> {
  const response = await fetch(`${baseUrl}/${userId}`);

  if (!response.ok) {
    throw new ApiError("Loading categories failed", response.status);
  }

  const json = await response.json();
  return json.data.categories;
}

// POST ../category
async function createCategory(
  name: string,
  colorHex: string,
  userId: string,
): Promise<Category> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, colorHex, userId }),
  });

  if (!response.ok) {
    throw new ApiError("Creating category failed", response.status);
  }

  const json = await response.json();
  return json.data.category;
}

// PATCH ../category/:categoryId
async function updateCategory(
  categoryId: string,
  updates: Partial<Category>,
): Promise<Category> {
  const response = await fetch(`${baseUrl}/${categoryId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new ApiError("Updating category failed", response.status);
  }

  const json = await response.json();
  return json.data.category;
}

// DELETE ../category/:categoryId
async function deleteCategory(categoryId: string): Promise<void> {
  const response = await fetch(`${baseUrl}/${categoryId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new ApiError("Deleting category failed", response.status);
  }

  // There's no need to parse empty response body
}

// PATCH ../category/:categoryId/time
async function addTimeSpent(
  categoryId: string,
  seconds: number,
): Promise<Category> {
  const response = await fetch(`${baseUrl}/${categoryId}/time`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seconds }),
  });

  if (!response.ok) {
    throw new ApiError("Saving time failed", response.status);
  }

  const json = await response.json();
  return json.data.category;
}

export default {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  addTimeSpent,
};
