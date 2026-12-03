// author: Juraj Cechvala [xcechvj00]
import { useEffect, useRef } from "react";
import type { CalendarEvent } from "../models/calendarModel";
import {
  formatDate,
  pad,
  timeToMinutes,
  weekdayName,
} from "../utils/dateUtils";
import "../css/DayPanel.css";
import { textColorFor } from "../utils/eventColors";

const HOUR_PX = 34;
const HOURS = Array.from({ length: 24 }, (_, i) => i);

interface Props {
  date: Date;
  events: CalendarEvent[];
  onAdd: (startHour?: number) => void;
  onEdit: (e: CalendarEvent) => void;
}

/** Prideli kazdemu eventu stlpec, aby sa prekryvajuce zobrazili vedla seba. */
function layout(events: CalendarEvent[]) {
  type Placed = { e: CalendarEvent; col: number; cols: number };
  const placed: Placed[] = [];
  let group: Placed[] = [];
  let groupEnd = -1;

  const flush = () => {
    const cols = Math.max(1, ...group.map((g) => g.col + 1));
    group.forEach((g) => (g.cols = cols));
    placed.push(...group);
    group = [];
  };

  for (const e of events) {
    // uz zoradene podla startu
    const s = timeToMinutes(e.start);
    const end = Math.max(timeToMinutes(e.end), s + 30);
    if (group.length && s >= groupEnd) {
      flush();
      groupEnd = -1;
    }
    const used = group
      .filter(
        (g) =>
          Math.max(timeToMinutes(g.e.end), timeToMinutes(g.e.start) + 30) > s,
      )
      .map((g) => g.col);
    let col = 0;
    while (used.includes(col)) col++;
    group.push({ e, col, cols: 1 });
    groupEnd = Math.max(groupEnd, end);
  }
  flush();
  return placed;
}

export default function DayPanel({ date, events, onAdd, onEdit }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Po otvoreni dna odroluj na prvy event (alebo na 7:00, ak je den prazdny).
  useEffect(() => {
    const firstMin = events.length ? timeToMinutes(events[0].start) : 7 * 60;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = Math.max(
        0,
        (firstMin / 60 - 0.5) * HOUR_PX,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="day-panel">
      <header className="day-header">
        <h2>{formatDate(date)}</h2>
        <span>{weekdayName(date)}</span>
      </header>

      <div className="day-scroll" ref={scrollRef}>
        <div
          className="day-timeline"
          style={{ height: HOURS.length * HOUR_PX }}
        >
          {HOURS.map((h) => (
            <button
              key={h}
              className="day-hour"
              style={{ top: h * HOUR_PX, height: HOUR_PX }}
              onClick={() => onAdd(h)}
              aria-label={`Add task at ${pad(h)}:00`}
            >
              <span className="day-hour-label">{pad(h)}:00</span>
            </button>
          ))}

          <div className="day-events">
            {layout(events).map(({ e, col, cols }) => {
              const s = timeToMinutes(e.start);
              const len = Math.max(timeToMinutes(e.end) - s, 30);
              const label = e.title || "(untitled)";
              const heightPx = (len / 60) * HOUR_PX;
              const maxLines = Math.max(1, Math.floor((heightPx - 4) / 13.2));
              return (
                <button
                  key={e.id}
                  className="day-event"
                  title={label}
                  style={{
                    top: (s / 60) * HOUR_PX,
                    height: (len / 60) * HOUR_PX,
                    left: `${(col / cols) * 100}%`,
                    width: `${100 / cols}%`,
                    background: e.colorHex,
                    color: textColorFor(e.colorHex),
                    "--lines": maxLines,
                  }as React.CSSProperties}
                  onClick={() => onEdit(e)}
                >
                  <span className="day-event-title">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <button className="fab" onClick={() => onAdd()} aria-label="Add task">
        +
      </button>
    </div>
  );
}
