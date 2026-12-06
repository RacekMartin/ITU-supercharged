// author: Juraj Cechvala [xcechvj00]
import type { CalendarEvent } from "../models/calendarModel";
import type { ViewMode } from "../types/calendarTypes";
import {
  getMonthGrid, getWeekDays, isSameDay, monthTitle, toKey, weekTitle,
} from "../utils/dateUtils";
import { textColorFor } from "../utils/eventColors";
import MonthPicker from "./MonthPicker";
import "../css/CalendarGrid.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_VISIBLE = 3; // v mesacnom pohlade; dalsie eventy ako tenky prouzok

interface Props {
  viewMode: ViewMode;
  viewDate: Date;
  today: Date;
  selectedDate: Date | null;
  eventsByDay: Map<string, CalendarEvent[]>;
  onStep: (delta: number) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onPickMonth: (year: number, month: number) => void;
  onToday: () => void;
  onSelectDay: (d: Date) => void;
}

export default function CalendarGrid({
  viewMode, viewDate, today, selectedDate, eventsByDay,
  onStep, onChangeViewMode, onPickMonth, onToday, onSelectDay,
}: Props) {
  const isMonth = viewMode === "month";
  const days = isMonth
    ? getMonthGrid(viewDate.getFullYear(), viewDate.getMonth())
    : getWeekDays(viewDate);
  const label = isMonth ? monthTitle(viewDate) : weekTitle(days);

  return (
    <section className="cal-main">
      <header className="cal-header">
        <MonthPicker label={label} viewDate={viewDate} today={today} onPick={onPickMonth} />
        <div className="cal-nav">
          <div className="cal-toggle" role="group" aria-label="Calendar view">
            {(["month", "week"] as const).map((mode) => (
              <button
                key={mode}
                className={"cal-toggle-btn" + (viewMode === mode ? " cal-toggle-btn--active" : "")}
                aria-pressed={viewMode === mode}
                onClick={() => onChangeViewMode(mode)}
              >
                {mode === "month" ? "Month" : "Week"}
              </button>
            ))}
          </div>
          <button className="cal-btn cal-btn--arrow" onClick={() => onStep(-1)} aria-label={`Previous ${viewMode}`}>◁</button>
          <button className="cal-btn cal-btn--today" onClick={onToday}>Today</button>
          <button className="cal-btn cal-btn--arrow" onClick={() => onStep(1)} aria-label={`Next ${viewMode}`}>▷</button>
        </div>
      </header>

      <div className="cal-weekdays">
        {WEEKDAYS.map((w) => <span key={w}>{w}</span>)}
      </div>

      <div className={"cal-grid" + (isMonth ? "" : " cal-grid--week")}>
        {days.map((d) => {
          const key = toKey(d);
          const events = eventsByDay.get(key) ?? [];
          const visible = isMonth ? events.slice(0, MAX_VISIBLE) : events;
          const hidden = events.length - visible.length;
          const outside = isMonth && d.getMonth() !== viewDate.getMonth();
          const isToday = isSameDay(d, today);
          const isSelected = !!selectedDate && isSameDay(d, selectedDate);

          return (
            <button
              key={key}
              className={
                "cal-cell" +
                (outside ? " cal-cell--outside" : "") +
                (isSelected ? " cal-cell--selected" : "")
              }
              onClick={() => onSelectDay(d)}
            >
              <span className={"cal-daynum" + (isToday ? " cal-daynum--today" : "")}>
                {d.getDate()}
              </span>
              {visible.map((e) => (
                <span
                  key={e.id}
                  className="cal-chip"
                  style={{ background: e.colorHex, color: textColorFor(e.colorHex) }}
                >
                  {isMonth ? e.title : `${e.start} ${e.title}`}
                </span>
              ))}
              {hidden > 0 && <span className="cal-more" title={`+${hidden} more`} />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
