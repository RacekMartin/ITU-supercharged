// Martin Raček, xracekm00

import { useEffect, useState } from "react";
import type { Category } from "../models/category";

export type Phase = "idle" | "break" | "focus";

// Default study and break session lengths
const DEFAULT_FOCUS_SEC = 50 * 60;
const DEFAULT_BREAK_SEC = 10 * 60;
// Clock time measurement interval
const TICK_MS = 250;
// Study and break session time options in minutes
const FOCUS_OPTIONS = createMinuteOptions(5, 120, 5);
const BREAK_OPTIONS = createMinuteOptions(5, 30, 5);

// Data for one row in stats bar chart
export interface TimeStat {
  id: string;
  name: string;
  colorHex: string;
  percent: number;
  label: string;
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

/**
 * Calculates how many seconds are left until the time parameter is reached
 *
 * This function is used every TICK_MS miliseconds.
 * When invoked after the pomodoro has ended, returns 0.
 *
 * @param endTime
 * @returns
 */
function secondsLeftUntil(endTime: number): number {
  if (endTime <= Date.now()) {
    return 0;
  }

  const msLeft = endTime - Date.now();
  return Math.ceil(msLeft / 1000);
}

// TEMPORARY
const MOCK_CATEGORIES: Category[] = [
  { id: "1", name: "ISA", colorHex: "#7A3EF0", timeSpentSec: 3600 },
  { id: "2", name: "IIS", colorHex: "#E85D75", timeSpentSec: 10800 },
  { id: "3", name: "ITU", colorHex: "#38BFA7", timeSpentSec: 12000 },
  { id: "4", name: "IMS", colorHex: "#131429", timeSpentSec: 5400 },
  { id: "5", name: "IMP", colorHex: "#c1a506", timeSpentSec: 2700 },
];

export function usePomodoroViewModel() {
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

  const categories = MOCK_CATEGORIES;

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec, endTime, phase]);

  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId,
  );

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

  // Category stat column size depends on time spent
  let maxSec = 1;
  for (const category of categories) {
    if (category.timeSpentSec > maxSec) {
      maxSec = category.timeSpentSec;
    }
  }

  const timeStats: TimeStat[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    colorHex: category.colorHex ?? "#182b30",
    percent: (category.timeSpentSec / maxSec) * 100,
    label: formatDuration(category.timeSpentSec),
  }));

  // Actions invoked by pomodoro view
  function togglePanel() {
    setIsPanelOpen(!isPanelOpen);
  }

  function openPanel() {
    setIsPanelOpen(true);
  }

  function selectCategory(id: string) {
    setSelectedCategoryId(selectedCategoryId === id ? null : id);
  }

  // TEMP
  function logCatTimePatch(seconds: number) {
    if (selectedCategoryId === null || seconds <= 0) {
      return;
    }
    console.log("TODO save", seconds, "s to", selectedCategoryId);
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
    logCatTimePatch(studiedSec);

    setPhase("break");
    setIsPaused(false);
    setRemainingSec(breakDurationSec);
    setEndTime(Date.now() + breakDurationSec * 1000);
  }

  function finishBreak() {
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

  return {
    phase,
    isPanelOpen,
    categories,
    selectedCategoryId,
    selectedCategory,
    timeStats,
    focusText,
    breakText,
    togglePanel,
    openPanel,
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
  };
}
