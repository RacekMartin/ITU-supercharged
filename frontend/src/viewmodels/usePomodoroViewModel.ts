// Martin Raček, xracekm00

import { useEffect, useState } from "react";
import type { Category } from "../models/categoryModel";
import categoryApi from "../services/categoryApi";

export type Phase = "idle" | "break" | "focus";

// Default study and break session lengths
const DEFAULT_FOCUS_SEC = 50 * 60;
const DEFAULT_BREAK_SEC = 10 * 60;
// Clock time measurement interval
const TICK_MS = 250;
// Study and break session time options in minutes
const FOCUS_OPTIONS = createMinuteOptions(5, 120, 5);
const BREAK_OPTIONS = createMinuteOptions(5, 30, 5);
// Number of categories shown in stats chart
const STATS_LIMIT = 5;
// How long an error message stays visible
const ERROR_TIME_MS = 3000;
// Time label is hidden in stats chart for categorries with less than 15 min of focus
const MIN_LABEL_SEC = 15 * 60;

// Data for one row in stats bar chart
export interface TimeStat {
  id: string;
  name: string;
  colorHex: string;
  percent: number;
  label: string;
  durationText: string;
}

function createMinuteOptions(
  start: number,
  end: number,
  step: number,
): number[] {
  const options: number[] = [];
  for (let min = start; min <= end; min += step) {
    options.push(min);
  }
  return options;
}

// Formats time within stats bar
export function formatDuration(totalSec: number): string {
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const result = String(hours) + "h " + String(minutes) + "m";

  return result;
}

// Formats time within timer
export function formatClock(totalSec: number): string {
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;

  const minutesStr = minutes < 10 ? "0" + String(minutes) : String(minutes);
  const secondsStr = seconds < 10 ? "0" + String(seconds) : String(seconds);

  return minutesStr + ":" + secondsStr;
}

// Calculates how many seconds are left until the time parameter is reached
function secondsLeftUntil(endTime: number): number {
  if (endTime <= Date.now()) {
    return 0;
  }

  const msLeft = endTime - Date.now();
  return Math.ceil(msLeft / 1000);
}

function lastStudiedAtMs(category: Category): number {
  if (category.lastStudiedAt === null) {
    return 0;
  }

  const dateFormat = new Date(category.lastStudiedAt);
  const msFormat = dateFormat.getTime();

  return msFormat;
}

export function usePomodoroViewModel(userId: string) {
  // View will be re-rendered when change of these values occures
  const [phase, setPhase] = useState<Phase>("idle");
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [focusDurationSec, setFocusDurationSec] =
    useState<number>(DEFAULT_FOCUS_SEC);
  const [breakDurationSec, setBreakDurationSec] =
    useState<number>(DEFAULT_BREAK_SEC);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(DEFAULT_FOCUS_SEC);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [lastSessionSec, setLastSessionSec] = useState<number>(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchText, setSearchText] = useState<string>("");

  // While active updates time of pomodoro timer
  useEffect(() => {
    if (endTime === null) {
      return;
    }

    const intervalId = setInterval(() => {
      setRemainingSec(secondsLeftUntil(endTime));
    }, TICK_MS);

    return () => clearInterval(intervalId);
  }, [endTime]);

  // When time runs out progress to the next phase automatically
  useEffect(() => {
    if (endTime === null || remainingSec > 0) {
      return;
    }

    if (phase === "focus") {
      startBreak();
    } else if (phase === "break") {
      finishBreak();
    }
  }, [remainingSec, endTime, phase]);

  // Loads users categories when page is opend
  useEffect(() => {
    if (userId === "") {
      return;
    }

    async function loadCategories() {
      try {
        const loaded = await categoryApi.getCategories(userId);
        setCategories(loaded);
      } catch {
        setErrorMessage("Unable to load categories.");
      }
    }

    loadCategories();
  }, [userId]);

  // Hide error message after specified time since pomodoro uses effect hook constantly
  useEffect(() => {
    if (errorMessage === null) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setErrorMessage(null);
    }, ERROR_TIME_MS);

    return () => clearTimeout(timeoutId);
  }, [errorMessage]);

  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId,
  );

  const filteredCategories = categories.filter((category) => {
    const catName = category.name.toLowerCase();
    const searchValue = searchText.trim().toLowerCase();

    return catName.includes(searchValue);
  });

  const focusText = formatClock(
    phase === "focus" ? remainingSec : focusDurationSec,
  );

  const breakText = formatClock(
    phase === "break" ? remainingSec : breakDurationSec,
  );

  const lastSessionText =
    "+" + String(Math.round(lastSessionSec / 60)) + " min";

  const focusMinutes = focusDurationSec / 60;
  const breakMinutes = breakDurationSec / 60;

  const recentCategories = categories
    .filter((category) => category.lastStudiedAt !== null)
    .sort((a, b) => lastStudiedAtMs(b) - lastStudiedAtMs(a))
    .slice(0, STATS_LIMIT);

  // Category stat column size depends on time spent
  let maxSec = 1;
  for (const category of recentCategories) {
    if (category.timeSpentSec > maxSec) {
      maxSec = category.timeSpentSec;
    }
  }

  const timeStats: TimeStat[] = recentCategories.map((category) => ({
    id: category.id,
    name: category.name,
    colorHex: category.colorHex ?? "#182b30",
    percent: (category.timeSpentSec / maxSec) * 100,
    durationText: formatDuration(category.timeSpentSec),
    label:
      category.timeSpentSec < MIN_LABEL_SEC
        ? ""
        : formatDuration(category.timeSpentSec),
  }));

  // Actions invoked by pomodoro view
  function togglePanel() {
    setIsPanelOpen(!isPanelOpen);
  }

  function selectCategory(categoryId: string | null) {
    setSelectedCategoryId(categoryId);
  }

  function startFocus() {
    setPhase("focus");
    setIsPaused(false);
    setRemainingSec(focusDurationSec);
    setEndTime(Date.now() + focusDurationSec * 1000);
  }

  function togglePause() {
    if (phase !== "focus") {
      return;
    }

    if (isPaused) {
      setEndTime(Date.now() + remainingSec * 1000);
      setIsPaused(false);
    } else {
      // endTime is never null in this branch but TS requires check
      if (endTime === null) {
        return;
      }

      setRemainingSec(secondsLeftUntil(endTime));
      setEndTime(null);
      setIsPaused(true);
    }
  }

  function startBreak() {
    const studiedSec = focusDurationSec - remainingSec;
    setLastSessionSec(studiedSec);

    setPhase("break");
    setIsPaused(false);
    setRemainingSec(breakDurationSec);
    setEndTime(Date.now() + breakDurationSec * 1000);
  }

  function finishBreak() {
    saveStudiedTime(lastSessionSec);
    setPhase("idle");
    setIsPaused(false);
    setEndTime(null);
    setRemainingSec(focusDurationSec);
  }

  function changeFocusMinutes(value: string) {
    const minutes = Number(value);

    // Make sure user passed valid time value
    if (!FOCUS_OPTIONS.includes(minutes)) {
      return;
    }
    setFocusDurationSec(minutes * 60);
  }

  function changeBreakMinutes(value: string) {
    const minutes = Number(value);

    // Make sure user passed valid time value
    if (!BREAK_OPTIONS.includes(minutes)) {
      return;
    }
    setBreakDurationSec(minutes * 60);
  }

  function changeSearchText(text: string) {
    setSearchText(text);
  }

  function replaceCategory(updated: Category) {
    setCategories((previousCategories) =>
      previousCategories.map((category) =>
        category.id === updated.id ? updated : category,
      ),
    );
  }

  async function saveStudiedTime(seconds: number) {
    if (selectedCategoryId === null || seconds <= 0) {
      return;
    }

    try {
      const updated = await categoryApi.addTimeSpent(
        selectedCategoryId,
        seconds,
      );
      replaceCategory(updated);
    } catch {
      setErrorMessage("Unable to save studied time.");
    }
  }

  async function createCategory() {
    try {
      const newCat = await categoryApi.createCategory(
        "New category",
        "#164346",
        userId,
      );
      setCategories((previous) => [newCat, ...previous]);
      setSelectedCategoryId(newCat.id);
    } catch {
      setErrorMessage("Unable to create category");
    }
  }

  async function updateCategory(
    categoryId: string,
    updates: Partial<Category>,
  ) {
    try {
      const updated = await categoryApi.updateCategory(categoryId, updates);
      replaceCategory(updated);
    } catch {
      setErrorMessage("Unable to update category");
    }
  }

  async function deleteCategory(categoryId: string) {
    if (phase !== "idle") {
      setErrorMessage(
        "Categories cannot be deleted while the timer is running",
      );
      return;
    }

    try {
      await categoryApi.deleteCategory(categoryId);
      setCategories((previous) =>
        previous.filter((category) => category.id !== categoryId),
      );
      if (selectedCategoryId === categoryId) {
        setSelectedCategoryId(null);
      }
    } catch {
      setErrorMessage("Unable to delete category");
    }
  }

  return {
    phase,
    isPanelOpen,
    selectedCategoryId,
    selectedCategory,
    timeStats,
    focusText,
    breakText,
    togglePanel,
    selectCategory,
    startFocus,
    startBreak,
    finishBreak,
    isPaused,
    lastSessionText,
    togglePause,
    focusMinutes,
    breakMinutes,
    focusOptions: FOCUS_OPTIONS,
    breakOptions: BREAK_OPTIONS,
    changeFocusMinutes,
    changeBreakMinutes,
    filteredCategories,
    searchText,
    errorMessage,
    changeSearchText,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
