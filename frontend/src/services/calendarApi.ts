// author: Juraj Cechvala [xcechvj00]
import { ApiError } from "../errors/errors";
import type { CalendarEvent } from "../models/calendarModel";
import type { EventDraft } from "../types/calendarTypes";
import { fromKey, pad, toKey } from "../utils/dateUtils";
import { DEFAULT_EVENT_COLOR } from "../utils/eventColors";

const baseUrl = "http://localhost:3000/event";

/** Tvar eventu tak, ako ho vracia backend (Prisma model Event). */
type BackendEvent = {
  id: string;
  name: string;
  description: string | null;
  dateStart: string; // ISO
  dateEnd: string | null; // ISO
  colorHex: string | null;
  userId: string;
};

type EventsResponse = { data: { events: BackendEvent[] } };
type EventResponse = { data: { event: BackendEvent } };

const toLocalTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** "2026-10-05" + "07:30" (lokalny cas) -> ISO retazec pre backend */
function toIso(date: string, time: string): string {
  const [hh, mm] = time.split(":").map(Number);
  const d = fromKey(date);
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}

/** Backend -> tvar, s ktorym pracuje UI */
function fromBackend(e: BackendEvent): CalendarEvent {
  const start = new Date(e.dateStart);
  // dateEnd je na backende volitelny; ked chyba, event trva hodinu
  const end = e.dateEnd ? new Date(e.dateEnd) : new Date(start.getTime() + 60 * 60 * 1000);
  return {
    id: e.id,
    title: e.name,
    date: toKey(start),
    start: toLocalTime(start),
    // UI zatial nepodporuje eventy cez polnoc -> orezeme na koniec dna
    end: toKey(end) === toKey(start) ? toLocalTime(end) : "23:59",
    description: e.description ?? "",
    colorHex: e.colorHex ?? DEFAULT_EVENT_COLOR,
  };
}

/** UI -> telo poziadavky pre backend */
function toBody(draft: EventDraft) {
  return {
    name: draft.title,
    description: draft.description || null,
    dateStart: toIso(draft.date, draft.start),
    dateEnd: toIso(draft.date, draft.end),
    colorHex: draft.colorHex,
  };
}

// Backend zatial nema filter podla mesiaca, nacitaju sa vsetky eventy pouzivatela.
async function getEvents(userId: string): Promise<CalendarEvent[]> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(userId)}`);
  if (!response.ok) {
    throw new ApiError("Unable to load events.", response.status);
  }
  const result = (await response.json()) as EventsResponse;
  return result.data.events.map(fromBackend);
}

async function createEvent(userId: string, draft: EventDraft): Promise<CalendarEvent> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...toBody(draft), userId }),
  });
  if (!response.ok) {
    throw new ApiError("Unable to create event.", response.status);
  }
  const result = (await response.json()) as EventResponse;
  return fromBackend(result.data.event);
}

async function updateEvent(event: CalendarEvent): Promise<CalendarEvent> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(event.id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toBody(event)),
  });
  if (!response.ok) {
    throw new ApiError("Unable to update event.", response.status);
  }
  const result = (await response.json()) as EventResponse;
  return fromBackend(result.data.event);
}

async function deleteEvent(eventId: string): Promise<void> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(eventId)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new ApiError("Unable to delete event.", response.status);
  }
}

export default { getEvents, createEvent, updateEvent, deleteEvent };