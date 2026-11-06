// author: Juraj Cechvala [xcechvj00]
import { useEffect, useRef, useState } from "react";
import { monthTitle } from "../utils/dateUtils";
import "../css/MonthPicker.css";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MIN_YEAR = 1900;
const MAX_YEAR = 2100;
const clampYear = (y: number) => Math.min(MAX_YEAR, Math.max(MIN_YEAR, y));

interface Props {
  viewDate: Date;
  today: Date;
  onPick: (year: number, month: number) => void;
}

/** Nadpis "October 2026", po kliknuti otvori vyber mesiaca a roku. */
export default function MonthPicker({ viewDate, today, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const [yearText, setYearText] = useState(String(viewDate.getFullYear()));
  const wrapRef = useRef<HTMLDivElement>(null);

  // zatvorenie pri kliku mimo a pri Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) setYearText(String(viewDate.getFullYear())); // vzdy zacni od zobrazeneho roka
    setOpen((o) => !o);
  };

  const shownYear = clampYear(parseInt(yearText, 10) || viewDate.getFullYear());
  const stepYear = (d: number) => setYearText(String(clampYear(shownYear + d)));

  return (
    <div className="mp" ref={wrapRef}>
      <button
        className="mp-trigger"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {monthTitle(viewDate)} <span className="mp-caret">▾</span>
      </button>

      {open && (
        <div
          className="mp-popover"
          role="dialog"
          aria-label="Choose month and year"
        >
          <div className="mp-year">
            <button onClick={() => stepYear(-1)} aria-label="Previous year">
              ◁
            </button>
            <input
              type="number"
              min={MIN_YEAR}
              max={MAX_YEAR}
              value={yearText}
              onChange={(e) => setYearText(e.target.value)}
              onBlur={() => setYearText(String(shownYear))}
              aria-label="Year"
            />
            <button onClick={() => stepYear(1)} aria-label="Next year">
              ▷
            </button>
          </div>

          <div className="mp-months">
            {MONTHS.map((name, m) => {
              const isCurrent =
                shownYear === viewDate.getFullYear() &&
                m === viewDate.getMonth();
              const isToday =
                shownYear === today.getFullYear() && m === today.getMonth();
              return (
                <button
                  key={name}
                  className={
                    "mp-month" +
                    (isCurrent ? " mp-month--current" : "") +
                    (isToday ? " mp-month--today" : "")
                  }
                  onClick={() => {
                    onPick(shownYear, m);
                    setOpen(false);
                  }}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
