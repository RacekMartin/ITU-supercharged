// Martin Raček, xracekm00

/**
 * I did not connect viewmodels with backend yet, so I use
 * seeded data in this module. Those are marked as TEMPORARY.
 */

import { useState } from "react";
import type { Category } from "../models/category";

export type Phase = "idle" | "break" | "focus";

export interface TimeStat {
  id: string;
  name: string;
  colorHex: string;
  percent: number;
  label: string;
}

export function formatDuration(totalSec: number): string {
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const result = String(hours) + "h " + String(minutes) + "m";

  return result;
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
  // Upon changing these values, view be re-rendered
  const [phase, setPhase] = useState<Phase>("idle");
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  // TEMPORARY
  const categories = MOCK_CATEGORIES;
  const focusText = "50:00";
  const breakText = "10:00";

  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId,
  );

  // Categories column sizes will scale in comparison to the one with the most timespent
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

  // TEMPORARY
  function startFocus() {
    setPhase("focus");
  }

  function startBreak() {
    setPhase("break");
  }

  function finishBreak() {
    setPhase("idle");
  }

  // Can be used by view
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
  };
}
