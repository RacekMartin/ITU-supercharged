import { useCallback, useMemo, useState } from "react";
import type { CalendarEvent } from "../models/calendarModel";
import type { EventDraft, PanelMode } from "../types/calendarTypes";
import { pad, toKey, timeToMinutes } from "../utils/dateUtils";

/**
 * DOCASNY viewmodel: stav je len v pamati a eventy su mock.
 */
const MOCK: CalendarEvent[] = [
  { id: "1", title: "Task 1", date: "2026-10-05", start: "01:30", end: "05:00", description: "" },
  { id: "2", title: "Task 2", date: "2026-10-05", start: "07:00", end: "08:30", description: "" },
  { id: "3", title: "Task 3", date: "2026-10-05", start: "07:00", end: "09:30", description: "" },
  { id: "4", title: "Task", date: "2026-10-14", start: "10:00", end: "11:00", description: "" },
];

export function useCalendarViewModel() {
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [panel, setPanel] = useState<PanelMode>({ type: "empty" });
  const [events, setEvents] = useState<CalendarEvent[]>(MOCK);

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
    [selectedDate]
  );

  const editEvent = useCallback((e: CalendarEvent) => {
    setPanel({ type: "event", draft: { ...e } });
  }, []);

  const backToDay = useCallback(() => setPanel({ type: "day" }), []);

  const goToMonth = useCallback((year: number, month: number) => {
    setViewDate(new Date(year, month, 1));
  }, []);

  const saveEvent = useCallback((draft: EventDraft) => {
    setEvents((prev) =>
      draft.id
        ? prev.map((e) => (e.id === draft.id ? ({ ...draft } as CalendarEvent) : e))
        : [...prev, { ...draft, id: crypto.randomUUID() }]
    );
    setPanel({ type: "day" });
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setPanel({ type: "day" });
  }, []);

  return {
    today, viewDate, selectedDate, panel, eventsByDay,
    changeMonth, goToMonth, goToToday, selectDay,
    startNewEvent, editEvent, backToDay, saveEvent, deleteEvent,
  };
}
