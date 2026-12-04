// Martin Raček, xracekm00

export type Phase = "idle" | "break" | "focus";

// Current state of the pomodoro timer
export interface PomodoroSession {
  phase: Phase;
  endTime: number | null;
  remainingSec: number;
  isPaused: boolean;
  lastSessionSec: number;
  selectedCategoryId: string | null;
}

// User preferences of phase lengths
export interface PomodoroSettings {
  focusDurationSec: number;
  breakDurationSec: number;
}