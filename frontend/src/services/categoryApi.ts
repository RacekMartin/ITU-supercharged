// Martin Raček, xracekm00

import type { Category } from "../models/category";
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

// PATCH ../category/:categoryId/time
async function addTimeSpent(categoryId: string, seconds: number): Promise<Category> {
    const response = await fetch(baseUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seconds })
    });

    if (!response.ok) {
        throw new ApiError("Saving time failed", response.status);
    }

    const json = await response.json();
    return json.data.category;
}

export default { getCategories, createCategory, addTimeSpent };
