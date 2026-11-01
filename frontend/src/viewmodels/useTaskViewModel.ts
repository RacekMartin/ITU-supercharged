import { useState, useEffect } from "react";
import type { Task } from "../models/taskModel.ts";
import type { Category } from "../models/categoryModel.ts";
import type { TaskViewData } from "../models/taskViewDataModel.ts";

export function useTaskViewModel(userId: string) {
  const [tasks, setTasks] = useState<TaskViewData[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeSection, setActiveSection] = useState<string>("All");
  const [selectedCategoryFilters, setSelectedCategoryFilters] = useState<
    string[]
  >([]);
  const [isImportantFilter, setIsImportantFilter] = useState<boolean>(false);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [draftTaskName, setDraftTaskName] = useState("");
  const [draftTaskDesc, setDraftTaskDesc] = useState("");
  const sections = ["All", "Today", "Tomorrow", "Next 7 Days"];

  const API_BASE = "http://localhost:3000";

  // Fetch categories once on load
  useEffect(() => {
    if (!userId) return;
    fetch(`${API_BASE}/category/${userId}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.categories) setCategories(json.data.categories);
      })
      .catch(console.error);
  }, [userId]);

  // Fetch tasks dynamically based on all active filters
  useEffect(() => {
    if (!userId) return;

    const params = new URLSearchParams();
    params.append("section", activeSection);

    if (selectedCategoryFilters.length > 0) {
      params.append("categoryIds", selectedCategoryFilters.join(","));
    }

    if (isImportantFilter) {
      params.append("isImportant", "true");
    }

    fetch(`${API_BASE}/task/${userId}?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.tasks) {
          const todayTime = new Date().setHours(0, 0, 0, 0);
          const mappedTasks = json.data.tasks.map((t: Task) => {
            const deadline = t.deadline ? new Date(t.deadline) : null;
            return {
              ...t,
              deadline,
              isOverdue: deadline
                ? deadline.getTime() < todayTime && !t.isCompleted
                : false,
              category: categories.find((c) => c.id === t.categoryId) || null,
            };
          });
          setTasks(mappedTasks);
        }
      })
      .catch(console.error);
  }, [
    userId,
    activeSection,
    selectedCategoryFilters,
    isImportantFilter,
    categories,
  ]);

  const toggleCategoryFilter = (categoryId: string) => {
    setSelectedCategoryFilters((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  };

  // Replaces direct calls to setSelectedTaskId
  const selectTask = (id: string | null) => {
    setSelectedTaskId(id);
    if (id) {
      const task = tasks.find((t) => t.id === id);
      if (task) {
        setDraftTaskName(task.name);
        setDraftTaskDesc(task.description || "");
      }
    }
  };

  const handleSaveTaskDetails = () => {
    if (!selectedTaskId) return;
    const task = tasks.find((t) => t.id === selectedTaskId);
    if (!task) return;

    const updates: Partial<Task> = {};

    if (draftTaskName !== task.name && draftTaskName.trim() !== "") {
      updates.name = draftTaskName;
    } else if (draftTaskName.trim() === "") {
      setDraftTaskName(task.name); // Revert to original if left blank
    }

    if (draftTaskDesc !== (task.description || "")) {
      updates.description = draftTaskDesc;
    }

    if (Object.keys(updates).length > 0) {
      updateTask(selectedTaskId, updates);
    }
  };

  const createTask = async () => {
    const defaultName = "New Task";

    const existingEmptyTask = tasks.find(
      (t) =>
        t.name === defaultName &&
        !t.description &&
        !t.deadline &&
        !t.isCompleted,
    );

    if (existingEmptyTask) {
      selectTask(existingEmptyTask.id);
      return;
    }

    const newTaskPayload = {
      name: defaultName,
      description: null,
      isImportant: false,
      isCompleted: false,
      deadline: null,
      userId: userId,
      categoryId: null,
    };

    try {
      const res = await fetch(`${API_BASE}/task`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTaskPayload),
      });

      if (res.ok) {
        const json = await res.json();
        const createdTask = json.data.task;

        const newTaskViewData = {
          ...createdTask,
          deadline: createdTask.deadline
            ? new Date(createdTask.deadline)
            : null,
          isOverdue: false,
          category:
            categories.find((c) => c.id === createdTask.categoryId) || null,
        };

        setTasks((prev) => [...prev, newTaskViewData]);
        setSelectedTaskId(createdTask.id);

        // Manually override the draft states to clear out the previous task's text
        setDraftTaskName(createdTask.name);
        setDraftTaskDesc(createdTask.description || "");
      }
    } catch (error) {
      console.error("Failed to create task", error);
    }
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const res = await fetch(`${API_BASE}/task/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        setTasks((prev) =>
          prev.map((t) => {
            if (t.id === id) {
              const updatedCategoryId =
                updates.categoryId !== undefined
                  ? updates.categoryId
                  : t.categoryId;
              return {
                ...t,
                ...updates,
                category:
                  categories.find((c) => c.id === updatedCategoryId) || null,
              };
            }
            return t;
          }),
        );
      }
    } catch (error) {
      console.error("Failed to update task", error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/task/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        if (selectedTaskId === id) setSelectedTaskId(null);
      }
    } catch (error) {
      console.error("Failed to delete task", error);
    }
  };

  const createCategory = async () => {
    const defaultName = "New Category";
    const defaultColor = "#475569";

    const existingEmptyCategory = categories.find(
      (c) => c.name === defaultName && c.colorHex === defaultColor,
    );

    if (existingEmptyCategory) {
      return; // Prevent creating multiple empty categories
    }

    const newCategoryPayload = {
      name: defaultName,
      colorHex: defaultColor,
      userId: userId,
    };

    try {
      const res = await fetch(`${API_BASE}/category`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCategoryPayload),
      });

      if (res.ok) {
        const json = await res.json();
        setCategories((prev) => [...prev, json.data.category]);
      }
    } catch (error) {
      console.error("Failed to create category", error);
    }
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    try {
      const res = await fetch(`${API_BASE}/category/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        setCategories((prev) =>
          prev.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        );
      }
    } catch (error) {
      console.error("Failed to update category", error);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/category/${id}`, {
        method: "DELETE",
      });

      if (res.ok || res.status === 204) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        // Clear the category from any tasks currently using it
        setTasks((prev) =>
          prev.map((t) =>
            t.categoryId === id
              ? { ...t, categoryId: null, category: null }
              : t,
          ),
        );
      }
    } catch (error) {
      console.error("Failed to delete category", error);
    }
  };

  const selectedTask = tasks.find((task) => task.id === selectedTaskId) || null;

  return {
    sections,
    activeSection,
    setActiveSection,
    selectedCategoryFilters,
    toggleCategoryFilter,
    isImportantFilter,
    setIsImportantFilter,
    processedTasks: tasks,
    selectedTask,
    selectTask,
    draftTaskName,
    setDraftTaskName,
    draftTaskDesc,
    setDraftTaskDesc,
    handleSaveTaskDetails,
    createTask,
    updateTask,
    deleteTask,
    categories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
