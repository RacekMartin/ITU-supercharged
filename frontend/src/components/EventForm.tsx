// author: Juraj Cechvala [xcechvj00]
import { useState } from "react";
import type { EventDraft } from "../types/calendarTypes";
import { formatDate, fromKey, weekdayName } from "../utils/dateUtils";
import "../css/EventForm.css";

interface Props {
  initial: EventDraft;
  onSave: (draft: EventDraft) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export default function EventForm({
  initial,
  onSave,
  onDelete,
  onBack,
}: Props) {
  const [draft, setDraft] = useState(initial);
  const date = fromKey(draft.date);
  const timeInvalid = draft.end <= draft.start;
  const set = <K extends keyof EventDraft>(k: K, v: EventDraft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div className="event-form">
      <div className="event-topbar">
        <button className="event-back" onClick={onBack} aria-label="Back">
          ‹
        </button>
        <button
          className="event-save"
          disabled={timeInvalid}
          onClick={() =>
            onSave({ ...draft, title: draft.title.trim() || "Untitled" })
          }
        >
          Save
        </button>
      </div>

      <input
        className="event-name"
        placeholder="Add name"
        value={draft.title}
        onChange={(e) => set("title", e.target.value)}
        autoFocus
      />

      <div className="event-body">
        <div className="event-date">
          <h2>{formatDate(date)}</h2>
          <span>{weekdayName(date)}</span>
        </div>

        <label className="event-row">
          <span>From</span>
          <input
            type="time"
            value={draft.start}
            onChange={(e) => set("start", e.target.value)}
          />
        </label>
        <label className="event-row">
          <span>Until</span>
          <input
            type="time"
            value={draft.end}
            onChange={(e) => set("end", e.target.value)}
          />
        </label>
        {timeInvalid && (
          <p className="event-error">End time must be after start time.</p>
        )}

        <label className="event-desc">
          <span>Description</span>
          <textarea
            value={draft.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </label>

        {draft.id && (
          <button className="event-delete" onClick={() => onDelete(draft.id!)}>
            Delete task
          </button>
        )}
      </div>
    </div>
  );
}
