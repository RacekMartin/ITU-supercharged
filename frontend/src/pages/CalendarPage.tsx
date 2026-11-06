// author: Juraj Cechvala [xcechvj00]
import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import CalendarGrid from "../components/CalendarGrid";
import DayPanel from "../components/DayPanel";
import EventForm from "../components/EventForm";
import { useCalendarViewModel } from "../viewmodels/useCalendarViewModel";
import { toKey } from "../utils/dateUtils";
import "../css/CalendarPage.css";
import Navigation from "../components/Navigation";

const MIN_PCT = 20;
const MAX_PCT = 50;
const clampPct = (p: number) => Math.min(MAX_PCT, Math.max(MIN_PCT, p));

export default function CalendarPage() {
  const currentUserId = sessionStorage.getItem("userId");
  const vm = useCalendarViewModel(currentUserId ?? "");
  //const vm = useCalendarViewModel();
  const [sidePct, setSidePct] = useState(28); // sirka praveho panela v % stranky
  const pageRef = useRef<HTMLDivElement>(null);

  const startResize = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const onMove = (ev: globalThis.PointerEvent) => {
      const rect = pageRef.current?.getBoundingClientRect();
      if (!rect) return;
      setSidePct(clampPct(((rect.right - ev.clientX) / rect.width) * 100));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const onResizerKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") setSidePct((p) => clampPct(p + 2));
    if (e.key === "ArrowRight") setSidePct((p) => clampPct(p - 2));
  };

  return (
    <div className="calendar-layout">
      <Navigation />
      <div
        className="calendar-page"
        ref={pageRef}
        style={{
          gridTemplateColumns: `minmax(0, 1fr) 6px max(240px, ${sidePct}%)`,
        }}
      >
        <CalendarGrid
          viewDate={vm.viewDate}
          today={vm.today}
          selectedDate={vm.selectedDate}
          eventsByDay={vm.eventsByDay}
          onChangeMonth={vm.changeMonth}
          onPickMonth={vm.goToMonth}
          onToday={vm.goToToday}
          onSelectDay={vm.selectDay}
        />

        <div
          className="cal-resizer"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize side panel"
          aria-valuenow={Math.round(sidePct)}
          aria-valuemin={MIN_PCT}
          aria-valuemax={MAX_PCT}
          tabIndex={0}
          onPointerDown={startResize}
          onKeyDown={onResizerKey}
        />

        <aside className="cal-side">
          {vm.panel.type === "day" && vm.selectedDate && (
            <DayPanel
              key={toKey(vm.selectedDate)}
              date={vm.selectedDate}
              events={vm.eventsByDay.get(toKey(vm.selectedDate)) ?? []}
              onAdd={vm.startNewEvent}
              onEdit={vm.editEvent}
            />
          )}
          {vm.panel.type === "event" && (
            <EventForm
              key={vm.panel.draft.id ?? "new"}
              initial={vm.panel.draft}
              onSave={vm.saveEvent}
              onDelete={vm.deleteEvent}
              onBack={vm.backToDay}
            />
          )}
        </aside>
      </div>
      {vm.errorMessage && (
        <div className="cal-error" role="alert">
          {vm.errorMessage}
          <button onClick={vm.clearError} aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
