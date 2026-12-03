// author: Juraj Cechvala [xcechvj00]
import type { CalendarEvent } from "../models/calendarModel";

export type EventDraft = Omit<CalendarEvent, "id"> & { id?: string };

export type ViewMode = "month" | "week";

/** Co sa prave zobrazuje v pravom paneli. */
export type PanelMode =
  | { type: "empty" }
  | { type: "day" }
  | { type: "event"; eventId: string };