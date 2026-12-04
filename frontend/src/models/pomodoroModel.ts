// Martin Raček, xracekm00

// Pomodoro timer data types and rules of its functioning.
// Independent of GUI - can be used without React or any view.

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

// Default study and break session lengths
const DEFAULT_FOCUS_SEC = 50 * 60;
const DEFAULT_BREAK_SEC = 10 * 60;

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

// Study and break session time options in minutes
export const FOCUS_OPTIONS = createMinuteOptions(5, 120, 5);
export const BREAK_OPTIONS = createMinuteOptions(5, 30, 5);

// Checks whether chosen study length is one of allowed options
export function isValidFocusMinutes(minutes: number): boolean {
  return FOCUS_OPTIONS.includes(minutes);
}

// Checks whether chosen break length is one of allowed options
export function isValidBreakMinutes(minutes: number): boolean {
  return BREAK_OPTIONS.includes(minutes);
}

// Calculates the moment when a phase of given length ends
export function calculateEndTime(durationSec: number): number {
  return Date.now() + durationSec * 1000;
}

// Calculates how many seconds are left until the time parameter is reached
export function secondsLeftUntil(endTime: number): number {
  if (endTime <= Date.now()) {
    return 0;
  }

  const msLeft = endTime - Date.now();
  return Math.ceil(msLeft / 1000);
}

export function createDefaultSession(): PomodoroSession {
  return {
    phase: "idle",
    endTime: null,
    remainingSec: DEFAULT_FOCUS_SEC,
    isPaused: false,
    lastSessionSec: 0,
    selectedCategoryId: null,
  };
}

export function createDefaultSettings(): PomodoroSettings {
  return {
    focusDurationSec: DEFAULT_FOCUS_SEC,
    breakDurationSec: DEFAULT_BREAK_SEC,
  };
}

export function getRemainingSec(session: PomodoroSession): number {
  // When state of timer is idle or paused, remaining time saved in
  // session is still correct
  if (session.endTime === null) {
    return session.remainingSec;
  }

  // When timer was running, calculate the time again
  return secondsLeftUntil(session.endTime);
}

// Represents remainingSec in currently active phase as a percentage
// Used by the pomodoro timer outline circle
export function getProgress(
  phase: Phase,
  remainingSec: number,
  focusDurationSec: number,
  breakDurationSec: number,
): number {
  if (phase === "focus") {
    return remainingSec / focusDurationSec;
  }

  if (phase === "break") {
    return remainingSec / breakDurationSec;
  }

  return 1;
}

// Time studied in the focus phase that has just ended
export function getStudiedSec(
  focusDurationSec: number,
  remainingSec: number,
): number {
  return focusDurationSec - remainingSec;
}
