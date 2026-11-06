// author: Juraj Cechvala [xcechvj00]
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CalendarEvent } from "../models/calendarModel";
import type { EventDraft, PanelMode } from "../types/calendarTypes";
import calendarApi from "../services/calendarApi";
import { ApiError } from "../errors/errors";
import { pad, toKey, timeToMinutes } from "../utils/dateUtils";

function errorText(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.statusCode === 400) return "The event data is not valid.";
    if (error.statusCode === 404) return "This event no longer exists.";
    if (error.statusCode >= 500)
      return "Sorry, there was an error on our server.";
  }
  return fallback;
}

export function useCalendarViewModel(userId: string) {
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [panel, setPanel] = useState<PanelMode>({ type: "empty" });
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // nacitaj vsetky eventy pouzivatela
  useEffect(() => {
    if (!userId) {
      return;
    }
    let cancelled = false;
    calendarApi
      .getEvents(userId)
      .then((loaded) => {
        if (!cancelled) setEvents(loaded);
      })
      .catch((error) => {
        if (!cancelled)
          setErrorMessage(errorText(error, "Unable to load events."));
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

  const changeMonth = useCallback((delta: number) => {
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }, []);

  const goToMonth = useCallback((year: number, month: number) => {
    setViewDate(new Date(year, month, 1));
  }, []);

  const goToToday = useCallback(() => {
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(today);
    setPanel({ type: "day" });
  }, [today]);

  const selectDay = useCallback((d: Date) => {
    setSelectedDate(d);
    setPanel({ type: "day" });
  }, []);

  const startNewEvent = useCallback(
    (startHour = 16) => {
      if (!selectedDate) return;
      const h = Math.min(startHour, 22);
      setPanel({
        type: "event",
        draft: {
          title: "",
          date: toKey(selectedDate),
          start: `${pad(h)}:00`,
          end: `${pad(h + 1)}:00`,
          description: "",
        },
      });
    },
    [selectedDate],
  );

  const editEvent = useCallback((e: CalendarEvent) => {
    setPanel({ type: "event", draft: { ...e } });
  }, []);

  const backToDay = useCallback(() => setPanel({ type: "day" }), []);

  // Pri chybe zostane formular otvoreny, aby pouzivatel neprisiel o zadane udaje.
  const saveEvent = useCallback(
    async (draft: EventDraft) => {
      if (!userId) {
        setErrorMessage("You need to be logged in to save events.");
        return;
      }
      try {
        const saved = draft.id
          ? await calendarApi.updateEvent(draft as CalendarEvent)
          : await calendarApi.createEvent(userId, draft);

        setEvents((prev) =>
          draft.id
            ? prev.map((e) => (e.id === saved.id ? saved : e))
            : [...prev, saved],
        );
        setPanel({ type: "day" });
      } catch (error) {
        setErrorMessage(errorText(error, "Unable to save the event."));
      }
    },
    [userId],
  );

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
    today,
    viewDate,
    selectedDate,
    panel,
    eventsByDay,
    errorMessage,
    changeMonth,
    goToMonth,
    goToToday,
    selectDay,
    startNewEvent,
    editEvent,
    backToDay,
    saveEvent,
    deleteEvent,
    clearError,
  };
}
