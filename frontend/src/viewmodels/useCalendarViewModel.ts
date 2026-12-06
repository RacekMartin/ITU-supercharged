// author: Juraj Cechvala [xcechvj00]
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CalendarEvent } from "../models/calendarModel";
import type { PanelMode, ViewMode } from "../types/calendarTypes";
import calendarApi from "../services/calendarApi";
import { ApiError } from "../errors/errors";
import {
  addDays, firstOfMonth, pad, startOfWeek, timeToMinutes, toKey,
} from "../utils/dateUtils";
import { DEFAULT_EVENT_COLOR } from "../utils/eventColors";

const DEFAULT_EVENT_NAME = "New event";

function errorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.statusCode === 400) return "The event data is not valid.";
    if (error.statusCode === 404) return "This event no longer exists.";
    if (error.statusCode >= 500) return "Sorry, there was an error on our server.";
  }
  return fallback;
}

export function useCalendarViewModel(userId: string) {
  const today = useMemo(() => new Date(), []);
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  // mesiac: 1. den mesiaca, tyzden: pondelok zobrazeneho tyzdna
  const [viewDate, setViewDate] = useState(firstOfMonth(today));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [panel, setPanel] = useState<PanelMode>({ type: "empty" });
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const creatingRef = useRef(false); // ochrana proti dvojkliku na +

  // nacitaj vsetky eventy pouzivatela
  useEffect(() => {
    if (!userId) {
      setErrorMessage("You need to be logged in to see your events.");
      return;
    }
    let cancelled = false;
    calendarApi
      .getEvents(userId)
      .then((loaded) => {
        if (!cancelled) setEvents(loaded);
      })
      .catch((error) => {
        if (!cancelled) setErrorMessage(errorText(error, "Unable to load events."));
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      map.set(e.date, [...(map.get(e.date) ?? []), e]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
    }
    return map;
  }, [events]);

  const editingEvent = useMemo(
    () => (panel.type === "event" ? events.find((e) => e.id === panel.eventId) ?? null : null),
    [panel, events]
  );

  // ---------- navigacia (mesiac / tyzden) ----------

  /** delta = -1 / +1: o mesiac alebo o tyzden podla aktualneho zobrazenia */
  const step = useCallback(
    (delta: number) => {
      setViewDate((d) =>
        viewMode === "month"
          ? new Date(d.getFullYear(), d.getMonth() + delta, 1)
          : addDays(d, 7 * delta)
      );
    },
    [viewMode]
  );

  const changeViewMode = useCallback(
    (mode: ViewMode) => {
      if (mode === viewMode) return;
      if (mode === "week") {
        // tyzden s vybranym dnom, inak s dneskom, inak prvy tyzden zobrazeneho mesiaca
        const inMonth = (d: Date | null) =>
          !!d && d.getFullYear() === viewDate.getFullYear() && d.getMonth() === viewDate.getMonth();
        const anchor = inMonth(selectedDate) ? selectedDate! : inMonth(today) ? today : viewDate;
        setViewDate(startOfWeek(anchor));
      } else {
        setViewDate(firstOfMonth(addDays(viewDate, 3))); // mesiac, do ktoreho tyzden patri
      }
      setViewMode(mode);
    },
    [viewMode, viewDate, selectedDate, today]
  );

  const goToMonth = useCallback(
    (year: number, month: number) => {
      const first = new Date(year, month, 1);
      setViewDate(viewMode === "month" ? first : startOfWeek(first));
    },
    [viewMode]
  );

  const goToToday = useCallback(() => {
    setViewDate(viewMode === "month" ? firstOfMonth(today) : startOfWeek(today));
    setSelectedDate(today);
    setPanel({ type: "day" });
  }, [today, viewMode]);

  const selectDay = useCallback((d: Date) => {
    setSelectedDate(d);
    setPanel({ type: "day" });
  }, []);

  // ---------- eventy ----------

  /** Event sa vytvori hned s predvolenym menom a otvori sa na upravu. */
  const startNewEvent = useCallback(
    async (startHour = 16) => {
      if (!selectedDate || creatingRef.current) return;
      if (!userId) {
        setErrorMessage("You need to be logged in to create events.");
        return;
      }
      const h = Math.min(startHour, 22);
      creatingRef.current = true;
      try {
        const created = await calendarApi.createEvent(userId, {
          title: DEFAULT_EVENT_NAME,
          date: toKey(selectedDate),
          start: `${pad(h)}:00`,
          end: `${pad(h + 1)}:00`,
          description: "",
          colorHex: DEFAULT_EVENT_COLOR,
        });
        setEvents((prev) => [...prev, created]);
        setPanel({ type: "event", eventId: created.id });
      } catch (error) {
        setErrorMessage(errorText(error, "Unable to create the event."));
      } finally {
        creatingRef.current = false;
      }
    },
    [selectedDate, userId]
  );

  const editEvent = useCallback((e: CalendarEvent) => {
    setPanel({ type: "event", eventId: e.id });
  }, []);

  const backToDay = useCallback(() => setPanel({ type: "day" }), []);

  /** Zmeny sa zobrazia hned a na pozadi sa ulozia na server. */
  const updateEvent = useCallback(async (updated: CalendarEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    try {
      await calendarApi.updateEvent(updated);
    } catch (error) {
      setErrorMessage(errorText(error, "Unable to save the changes."));
    }
  }, []);

  const deleteEvent = useCallback(async (id: string) => {
    try {
      await calendarApi.deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      setPanel({ type: "day" });
    } catch (error) {
      setErrorMessage(errorText(error, "Unable to delete the event."));
    }
  }, []);

  const clearError = useCallback(() => setErrorMessage(null), []);

  return {
    today, viewMode, viewDate, selectedDate, panel, eventsByDay, editingEvent, errorMessage,
    step, changeViewMode, goToMonth, goToToday, selectDay,
    startNewEvent, editEvent, backToDay, updateEvent, deleteEvent, clearError,
  };
}