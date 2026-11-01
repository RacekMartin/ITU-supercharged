// Martin Raček, xracekm00

interface TimerSettingsProps {
  focusMinutes: number;
  breakMinutes: number;
  focusOptions: number[];
  breakOptions: number[];
  locked: boolean;
  onFocusChange: (value: string) => void;
  onBreakChange: (value: string) => void;
}

export default function TimerSettings({
  focusMinutes,
  breakMinutes,
  focusOptions,
  breakOptions,
  locked,
  onFocusChange,
  onBreakChange,
}: TimerSettingsProps) {
  return (
    <section className="settings-panel-section">
      <div className="settings-row">
        <span className="settings-label">Study: </span>
        <div className="settings-field">
          <select
            className="settings-input"
            value={focusMinutes}
            disabled={locked}
            onChange={(e) => onFocusChange(e.target.value)}
          >
            {focusOptions.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes}
              </option>
            ))}
          </select>
          <span className="settings-unit">min</span>
        </div>
      </div>

      <div className="settings-row">
        <span className="settings-label">Break: </span>
        <div className="settings-field">
          <select
            className="settings-input"
            value={breakMinutes}
            disabled={locked}
            onChange={(e) => onBreakChange(e.target.value)}
          >
            {breakOptions.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes}
              </option>
            ))}
          </select>
          <span className="settings-unit">min</span>
        </div>
      </div>
    </section>
  );
}
