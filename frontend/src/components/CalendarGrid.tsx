// author: Juraj Cechvala [xcechvj00]
import type { CalendarEvent } from "../models/calendarModel";
import { getMonthGrid, isSameDay, toKey } from "../utils/dateUtils";
import "../css/CalendarGrid.css";
import MonthPicker from "./MonthPicker";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_VISIBLE = 2; // dalsie eventy sa zobrazia ako tenky prouzok

interface Props {
  viewDate: Date;
  today: Date;
  selectedDate: Date | null;
  eventsByDay: Map<string, CalendarEvent[]>;
  onChangeMonth: (delta: number) => void;
  onToday: () => void;
  onSelectDay: (d: Date) => void;
  onPickMonth: (year: number, month: number) => void;
}

export default function CalendarGrid({
  viewDate,
  today,
  selectedDate,
  eventsByDay,
  onChangeMonth,
  onToday,
  onSelectDay,
  onPickMonth,
}: Props) {
  const days = getMonthGrid(viewDate.getFullYear(), viewDate.getMonth());

  return (
    <section className="cal-main">
      <header className="cal-header">
        <MonthPicker viewDate={viewDate} today={today} onPick={onPickMonth} />
        <div className="cal-nav">
          <button
            className="cal-btn cal-btn--arrow"
            onClick={() => onChangeMonth(-1)}
            aria-label="Previous month"
          >
            ◁
          </button>
          <button className="cal-btn cal-btn--today" onClick={onToday}>
            Today
          </button>
          <button
            className="cal-btn cal-btn--arrow"
            onClick={() => onChangeMonth(1)}
            aria-label="Next month"
          >
            ▷
          </button>
        </div>
      </header>

      <div className="cal-weekdays">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <div className="cal-grid">
        {days.map((d) => {
          const key = toKey(d);
          const events = eventsByDay.get(key) ?? [];
          const outside = d.getMonth() !== viewDate.getMonth();
          const isToday = isSameDay(d, today);
          const isSelected = !!selectedDate && isSameDay(d, selectedDate);
          const hidden = events.length - MAX_VISIBLE;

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
              <span
                className={"cal-daynum" + (isToday ? " cal-daynum--today" : "")}
              >
                {d.getDate()}
              </span>
              {events.slice(0, MAX_VISIBLE).map((e) => (
                <span key={e.id} className="cal-chip">
                  {e.title}
                </span>
              ))}
              {hidden > 0 && (
                <span className="cal-more" title={`+${hidden} more`} />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
