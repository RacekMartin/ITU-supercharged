// author: Juraj Cechvala [xcechvj00]
import { useEffect, useRef, useState } from "react";
import type { CalendarEvent } from "../models/calendarModel";
import { formatDate, fromKey, weekdayName } from "../utils/dateUtils";
import { EVENT_COLORS } from "../utils/eventColors";
import "../css/EventForm.css";

const SAVE_DELAY_MS = 500;
const TIME_RE = /^\d{2}:\d{2}$/;
const timesOk = (e: CalendarEvent) =>
  TIME_RE.test(e.start) && TIME_RE.test(e.end) && e.end > e.start;

interface Props {
  event: CalendarEvent;
  onChange: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

/**
 * Detail udalosti bez tlacidla Save: zmeny sa ukladaju automaticky
 * (po 500 ms od poslednej zmeny a pri odchode z formulara).
 */
export default function EventForm({ event, onChange, onDelete, onBack }: Props) {
  const [draft, setDraft] = useState(event);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<CalendarEvent | null>(null);
  const skipFlush = useRef(false);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // pri odchode z formulara (spat, iny den, ...) uloz, co este caka
  useEffect(() => {
    return () => {
      window.clearTimeout(timer.current);
      if (pending.current && !skipFlush.current) onChangeRef.current(pending.current);
    };
  }, []);

  const date = fromKey(draft.date);
  const nameEmpty = draft.title.trim() === "";
  const timeInvalid = !timesOk(draft);

  const flush = () => {
    if (!pending.current) return;
    onChangeRef.current(pending.current);
    pending.current = null;
    setStatus("saved");
  };

  const update = (patch: Partial<CalendarEvent>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (next.title.trim() === "" || !timesOk(next)) return; // neplatny stav sa neuklada
    window.clearTimeout(timer.current);
    pending.current = { ...next, title: next.title.trim() };
    setStatus("saving");
    timer.current = window.setTimeout(flush, SAVE_DELAY_MS);
  };

  const handleDelete = () => {
    skipFlush.current = true;
    window.clearTimeout(timer.current);
    onDelete(draft.id);
  };

  return (
    <div className="event-form">
      <div className="event-topbar">
        <button className="event-back" onClick={onBack} aria-label="Back">‹</button>
        <span className="event-status" aria-live="polite">
          {status === "saving" ? "Saving…" : status === "saved" ? "Saved" : ""}
        </span>
      </div>

      <input
        className={"event-name" + (nameEmpty ? " event-name--invalid" : "")}
        placeholder="Add name"
        maxLength={255}
        value={draft.title}
        onChange={(e) => update({ title: e.target.value })}
        onFocus={(e) => e.target.select()}
        autoFocus
      />

      <div className="event-body">
        {nameEmpty && <p className="event-error">The name can’t be empty. Changes aren’t saved until you add one.</p>}

        <div className="event-date">
          <h2>{formatDate(date)}</h2>
          <span>{weekdayName(date)}</span>
        </div>

        <label className="event-row">
          <span>From</span>
          <input type="time" value={draft.start} onChange={(e) => update({ start: e.target.value })} />
        </label>
        <label className="event-row">
          <span>Until</span>
          <input type="time" value={draft.end} onChange={(e) => update({ end: e.target.value })} />
        </label>
        {timeInvalid && <p className="event-error">End time must be after start time. Changes aren’t saved until it is.</p>}

        <div className="event-color">
          <span>Color</span>
          <div className="event-swatches" role="radiogroup" aria-label="Event color">
            {EVENT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={draft.colorHex === c}
                aria-label={c}
                className={"event-swatch" + (draft.colorHex === c ? " event-swatch--active" : "")}
                style={{ background: c }}
                onClick={() => update({ colorHex: c })}
              />
            ))}
            <input
              type="color"
              className="event-color-custom"
              value={draft.colorHex}
              onChange={(e) => update({ colorHex: e.target.value })}
              aria-label="Custom color"
            />
          </div>
        </div>

        <label className="event-desc">
          <span>Description</span>
          <textarea
            maxLength={500}
            value={draft.description}
            onChange={(e) => update({ description: e.target.value })}
          />
        </label>

        <button className="event-delete" onClick={handleDelete}>Delete event</button>
      </div>
    </div>
  );
}
