// Martin Raček, xracekm00

import type { Phase } from "../../viewmodels/usePomodoroViewModel";

interface TimerCircleProps {
  phase: Phase;
  focusTime: string;
  breakTime: string;
  onBreak: () => void;
  onContinue: () => void;
}

export default function TimerCircle({
  phase,
  focusTime,
  breakTime,
  onBreak,
  onContinue,
}: TimerCircleProps) {
  return (
    <div className={`timer-circle timer-${phase}`}>
      {phase !== "break" && (
        <div className="timer-section">
          <span className="timer-label">Focus</span>
          <span className="timer-time">{focusTime}</span>
        </div>
      )}

      {phase !== "focus" && (
        <div
          className={
            phase === "idle"
              ? "timer-section timer-section-small"
              : "timer-section"
          }
        >
          <span className="timer-label">Break</span>
          <span className="timer-time">{breakTime}</span>
        </div>
      )}

      {phase === "focus" && (
        <div className="timer-buttons">
          <button className="btn-small">Pause</button>
          <button className="btn-small" onClick={onBreak}>
            Break
          </button>
        </div>
      )}

      {phase === "break" && (
        <div className="timer-buttons">
          <button className="btn-small" onClick={onContinue}>
            Continue
          </button>
        </div>
      )}
    </div>
  );
}
