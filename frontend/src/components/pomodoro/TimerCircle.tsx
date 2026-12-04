// Martin Raček, xracekm00

import type { Phase } from "../../models/pomodoroModel";

// Outline progress ring geometry in SVG units (whole SVG is 100 x 100)
const RING_RADIUS = 48.5;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

interface TimerCircleProps {
  phase: Phase;
  focusTime: string;
  breakTime: string;
  isPaused: boolean;
  progress: number;
  onPause: () => void;
  onBreak: () => void;
  onContinue: () => void;
}

export default function TimerCircle({
  phase,
  focusTime,
  breakTime,
  isPaused,
  progress,
  onPause,
  onBreak,
  onContinue,
}: TimerCircleProps) {
  return (
    <div className={`timer-circle timer-${phase}`}>
      <svg className="timer-ring" viewBox="0 0 100 100">
        <circle
          className="timer-ring-progress"
          cx="50"
          cy="50"
          r={RING_RADIUS}
          /*
          strokeDasharray with one parameter means that the line and space have the same lenth.
          In this case the line and space size is set to the ring circumference.
          strokeDashoffset moves this huge pattern to one or another side based on its parameter.
          */
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={-RING_LENGTH * (1 - progress)}
        />
      </svg>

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
          <button className="btn-small" onClick={onPause}>
            {isPaused ? "Resume" : "Pause"}
          </button>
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
