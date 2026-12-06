// Martin Raček, xracekm00

import type {
  PomodoroSession,
  PomodoroSettings,
} from "../models/pomodoroModel";

// Each user has it's own pomodoro session key within local storage 
function getPomoSessionKey(userId: string): string {
  return "pomodoro-session-" + userId;
}

// Each user has it's own settings key within local storage
function getSettingsKey(userId: string): string {
  return "pomodoro-settings-" + userId;
}

function loadSession(userId: string): PomodoroSession | null {
  const sessionAsText = localStorage.getItem(getPomoSessionKey(userId));
  if (sessionAsText === null) {
    return null;
  }

  try {
    const session: PomodoroSession = JSON.parse(sessionAsText);
    return session;
  } catch {
    // Saved text is not valid JSON format
    return null;
  }
}

function saveSession(userId: string, session: PomodoroSession): void {
  localStorage.setItem(getPomoSessionKey(userId), JSON.stringify(session));
}

function loadSettings(userId: string): PomodoroSettings | null {
  const settingsAsText = localStorage.getItem(getSettingsKey(userId));
  if (settingsAsText === null) {
    return null;
  }

  try {
    const settings: PomodoroSettings = JSON.parse(settingsAsText);
    return settings;
  } catch {
    // Saved text is not valid JSON format
    return null;
  }
}

function saveSettings(userId: string, settings: PomodoroSettings): void {
  localStorage.setItem(getSettingsKey(userId), JSON.stringify(settings));
}

export default {
  loadSession,
  saveSession,
  loadSettings,
  saveSettings,
};