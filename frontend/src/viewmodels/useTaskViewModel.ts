// author: Adam Ivan [xivanad00]

import { useState, useEffect, useMemo } from "react";
import type { Task } from "../models/taskModel.ts";
import type { Category } from "../models/categoryModel.ts";
import type { TaskViewData } from "../models/taskViewDataModel.ts";
import taskApi from "../services/taskApi";
import categoryApi from "../services/categoryApi";
import type { TaskSubsection } from "../types/taskTypes.ts";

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

  // Fetch categories once on load
  useEffect(() => {
    if (!userId) return;
    categoryApi
      .getCategories(userId)
      .then((loadedCategories) => setCategories(loadedCategories))
      .catch(console.error);
  }, [userId]);

  // Fetch tasks dynamically based on all active filters
  useEffect(() => {
    if (!userId) return;

    taskApi
      .getTasks(userId, {
        section: activeSection,
        categoryIds: selectedCategoryFilters,
        isImportant: isImportantFilter,
      })
      .then((loadedTasks) => {
        const todayTime = new Date().setHours(0, 0, 0, 0);
        const mappedTasks = loadedTasks.map((t: Task) => {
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
      const createdTask = await taskApi.createTask(newTaskPayload);

      const newTaskViewData = {
        ...createdTask,
        deadline: createdTask.deadline ? new Date(createdTask.deadline) : null,
        isOverdue: false,
        category:
          categories.find((c) => c.id === createdTask.categoryId) || null,
      };

      setTasks((prev) => [...prev, newTaskViewData]);
      setSelectedTaskId(createdTask.id);

      // Manually override the draft states to clear out the previous task's text
      setDraftTaskName(createdTask.name);
      setDraftTaskDesc(createdTask.description || "");
    } catch (error) {
      console.error("Failed to create task", error);
    }
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      await taskApi.updateTask(id, updates);

      const todayTime = new Date().setHours(0, 0, 0, 0);

      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === id) {
            const updatedCategoryId =
              updates.categoryId !== undefined
                ? updates.categoryId
                : t.categoryId;
            const updatedDeadline =
              updates.deadline !== undefined ? updates.deadline : t.deadline;
            const updatedIsCompleted =
              updates.isCompleted !== undefined
                ? updates.isCompleted
                : t.isCompleted;
            return {
              ...t,
              ...updates,
              isOverdue: updatedDeadline
                ? updatedDeadline.getTime() < todayTime && !updatedIsCompleted
                : false,
              category:
                categories.find((c) => c.id === updatedCategoryId) || null,
            };
          }
          return t;
        }),
      );
    } catch (error) {
      console.error("Failed to update task", error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await taskApi.deleteTask(id);

      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (selectedTaskId === id) setSelectedTaskId(null);
    } catch (error) {
      console.error("Failed to delete task", error);
    }
  };

  const taskSubsections = useMemo<TaskSubsection[]>(() => {
    if (activeSection === "Tomorrow") {
      return [];
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(todayStart.getDate() + 1);

    const dayAfterTomorrowStart = new Date(todayStart);
    dayAfterTomorrowStart.setDate(todayStart.getDate() + 2);

    const next7DaysEnd = new Date(todayStart);
    next7DaysEnd.setDate(todayStart.getDate() + 8);

    const overdue: TaskViewData[] = [];
    const today: TaskViewData[] = [];
    const tomorrow: TaskViewData[] = [];
    const next7Days: TaskViewData[] = [];
    const later: TaskViewData[] = [];
    const noDate: TaskViewData[] = [];

    for (const task of tasks) {
      if (!task.deadline) {
        noDate.push(task);
        continue;
      }

      const deadlineTime = task.deadline.getTime();

      if (deadlineTime < todayStart.getTime()) {
        overdue.push(task);
      } else if (deadlineTime < tomorrowStart.getTime()) {
        today.push(task);
      } else if (activeSection === "Next 7 Days") {
        if (deadlineTime < dayAfterTomorrowStart.getTime()) {
          tomorrow.push(task);
        } else {
          later.push(task);
        }
      } else if (activeSection === "All") {
        if (deadlineTime < next7DaysEnd.getTime()) {
          next7Days.push(task);
        } else {
          later.push(task);
        }
      }
    }

    let grouped: TaskSubsection[];

    if (activeSection === "Today") {
      grouped = [
        { id: "overdue", title: "Overdue", tasks: overdue },
        { id: "today", title: "Today", tasks: today },
      ];
    } else if (activeSection === "Next 7 Days") {
      grouped = [
        { id: "overdue", title: "Overdue", tasks: overdue },
        { id: "today", title: "Today", tasks: today },
        { id: "tomorrow", title: "Tomorrow", tasks: tomorrow },
        { id: "later", title: "Later", tasks: later },
      ];
    } else {
      grouped = [
        { id: "overdue", title: "Overdue", tasks: overdue },
        { id: "today", title: "Today", tasks: today },
        { id: "next-7-days", title: "Next 7 Days", tasks: next7Days },
        { id: "later", title: "Later", tasks: later },
        { id: "no-date", title: "No Date", tasks: noDate },
      ];
    }

    const sortByDeadline = (a: TaskViewData, b: TaskViewData) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.getTime() - b.deadline.getTime();
    };

    return grouped
      .filter((subsection) => subsection.tasks.length > 0)
      .map((subsection) => ({
        ...subsection,
        tasks: [...subsection.tasks].sort(sortByDeadline),
      }));
  }, [tasks, activeSection]);

  const createCategory = async () => {
    const defaultName = "New Category";
    const defaultColor = "#475569";

    const existingEmptyCategory = categories.find(
      (c) => c.name === defaultName && c.colorHex === defaultColor,
    );

    if (existingEmptyCategory) {
      return; // Prevent creating multiple empty categories
    }

    try {
      const createdCategory = await categoryApi.createCategory(
        defaultName,
        defaultColor,
        userId,
      );
      setCategories((prev) => [createdCategory, ...prev]);
    } catch (error) {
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
  };
}
