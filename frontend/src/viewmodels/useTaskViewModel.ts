// author: Adam Ivan [xivanad00]

import { useState, useEffect, useMemo } from "react";
import {
  type Task,
  type DeadlineBucket,
  createDefaultTask,
  isBlankTask,
  isValidTaskName,
  getDeadlineBucket,
  compareByDeadline,
} from "../models/taskModel.ts";
import {
  type Category,
  DEFAULT_CATEGORY_NAME,
  DEFAULT_CATEGORY_COLOR,
  isDefaultCategory,
} from "../models/categoryModel.ts";
import type { TaskViewData } from "../types/taskTypes.ts";
import taskApi from "../services/taskApi";
import categoryApi from "../services/categoryApi";
import type { TaskSubsection } from "../types/taskTypes.ts";

// How long an error message stays visible
const ERROR_TIME_MS = 3000;

type SubsectionLayout = {
  id: string;
  title: string;
  buckets: DeadlineBucket[];
};

// Presentation config: which deadline buckets each section shows and how they're titled
const SECTION_LAYOUT: Record<string, SubsectionLayout[]> = {
  All: [
    { id: "overdue", title: "Overdue", buckets: ["overdue"] },
    { id: "today", title: "Today", buckets: ["today"] },
    {
      id: "next-7-days",
      title: "Next 7 Days",
      buckets: ["tomorrow", "next7Days"],
    },
    { id: "later", title: "Later", buckets: ["later"] },
    { id: "no-date", title: "No Date", buckets: ["noDate"] },
  ],
  Today: [
    { id: "overdue", title: "Overdue", buckets: ["overdue"] },
    { id: "today", title: "Today", buckets: ["today"] },
  ],
  Tomorrow: [],
  "Next 7 Days": [
    { id: "overdue", title: "Overdue", buckets: ["overdue"] },
    { id: "today", title: "Today", buckets: ["today"] },
    { id: "tomorrow", title: "Tomorrow", buckets: ["tomorrow"] },
    { id: "later", title: "Later", buckets: ["next7Days", "later"] },
  ],
};

// Builds the view representation of a task (display flags + joined category)
function toTaskViewData(
  task: Task,
  categories: Category[],
  now: Date = new Date(),
): TaskViewData {
  return {
    ...task,
    // Display rule: completed tasks are never highlighted as overdue
    isOverdue:
      !task.isCompleted && getDeadlineBucket(task.deadline, now) === "overdue",
    category: categories.find((c) => c.id === task.categoryId) || null,
  };
}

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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const sections = ["All", "Today", "Tomorrow", "Next 7 Days"];

  // Fetch categories once on load
  useEffect(() => {
    if (!userId) return;
    categoryApi
      .getCategories(userId)
      .then((loadedCategories) => setCategories(loadedCategories))
      .catch(() => setErrorMessage("Unable to load categories."));
  }, [userId]);

  // Fetch tasks dynamically based on all active filters
  // (also refetches when categories change so category tags stay up to date)
  useEffect(() => {
    if (!userId) return;

    taskApi
      .getTasks(userId, {
        section: activeSection,
        categoryIds: selectedCategoryFilters,
        isImportant: isImportantFilter,
      })
      .then((loadedTasks) => {
        const now = new Date();
        setTasks(loadedTasks.map((t) => toTaskViewData(t, categories, now)));
      })
      .catch(() => setErrorMessage("Unable to load tasks."));
  }, [
    userId,
    activeSection,
    selectedCategoryFilters,
    isImportantFilter,
    categories,
  ]);

  // Hide error message after specified time
  useEffect(() => {
    if (errorMessage === null) return;

    const timeoutId = setTimeout(() => {
      setErrorMessage(null);
    }, ERROR_TIME_MS);

    return () => clearTimeout(timeoutId);
  }, [errorMessage]);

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

    if (!isValidTaskName(draftTaskName)) {
      setDraftTaskName(task.name); // Revert to original if left blank
    } else if (draftTaskName !== task.name) {
      updates.name = draftTaskName;
    }

    if (draftTaskDesc !== (task.description || "")) {
      updates.description = draftTaskDesc;
    }

    if (Object.keys(updates).length > 0) {
      updateTask(selectedTaskId, updates);
    }
  };

  const createTask = async () => {
    // Reuse an untouched new task instead of creating another one
    const existingBlankTask = tasks.find(isBlankTask);
    if (existingBlankTask) {
      selectTask(existingBlankTask.id);
      return;
    }

    try {
      const createdTask = await taskApi.createTask(createDefaultTask(userId));

      setTasks((prev) => [...prev, toTaskViewData(createdTask, categories)]);
      setSelectedTaskId(createdTask.id);

      // Manually override the draft states to clear out the previous task's text
      setDraftTaskName(createdTask.name);
      setDraftTaskDesc(createdTask.description || "");
    } catch (error) {
      setErrorMessage("Failed to create task");
      console.error("Failed to create task", error);
    }
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      await taskApi.updateTask(id, updates);

      const now = new Date();
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? toTaskViewData({ ...t, ...updates }, categories, now)
            : t,
        ),
      );
    } catch (error) {
      setErrorMessage("Failed to update task");
      console.error("Failed to update task", error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await taskApi.deleteTask(id);

      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (selectedTaskId === id) setSelectedTaskId(null);
    } catch (error) {
      setErrorMessage("Failed to delete task");
      console.error("Failed to delete task", error);
    }
  };

  const taskSubsections = useMemo<TaskSubsection[]>(() => {
    const layout = SECTION_LAYOUT[activeSection] ?? [];
    if (layout.length === 0) return [];

    const now = new Date();
    const tasksByBucket = new Map<DeadlineBucket, TaskViewData[]>();

    for (const task of tasks) {
      const bucket = getDeadlineBucket(task.deadline, now);
      const bucketTasks = tasksByBucket.get(bucket);
      if (bucketTasks) {
        bucketTasks.push(task);
      } else {
        tasksByBucket.set(bucket, [task]);
      }
    }

    return layout
      .map(({ id, title, buckets }) => ({
        id,
        title,
        tasks: buckets
          .flatMap((bucket) => tasksByBucket.get(bucket) ?? [])
          .sort(compareByDeadline),
      }))
      .filter((subsection) => subsection.tasks.length > 0);
  }, [tasks, activeSection]);

  const createCategory = async () => {
    // Prevent creating multiple empty categories
    if (categories.some(isDefaultCategory)) return;

    try {
      const createdCategory = await categoryApi.createCategory(
        DEFAULT_CATEGORY_NAME,
        DEFAULT_CATEGORY_COLOR,
        userId,
      );
      setCategories((prev) => [createdCategory, ...prev]);
    } catch (error) {
      setErrorMessage("Failed to create category");
      console.error("Failed to create category", error);
    }
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    try {
      const updatedCategory = await categoryApi.updateCategory(id, updates);

      setCategories((prev) =>
        prev.map((c) => (c.id === id ? updatedCategory : c)),
      );
    } catch (error) {
      setErrorMessage("Failed to update category");
      console.error("Failed to update category", error);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await categoryApi.deleteCategory(id);

      setCategories((prev) => prev.filter((c) => c.id !== id));
      // Clear the category from any tasks currently using it
      setTasks((prev) =>
        prev.map((t) =>
          t.categoryId === id ? { ...t, categoryId: null, category: null } : t,
        ),
      );
    } catch (error) {
      setErrorMessage("Failed to delete category");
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
    taskSubsections,
    categories,
    createCategory,
    updateCategory,
    deleteCategory,
    errorMessage,
  };
}
