// Martin Raček, xracekm00

interface TimerSettingsProps {
  focusTime: string;
  breakTime: string;
  locked: boolean;
}

export default function TimerSettings({
  focusTime,
  breakTime,
  locked,
}: TimerSettingsProps) {
  return (
    <section className="settings-panel-section">
      <div className="settings-row">
        <span className="settings-label">Study: </span>
        <input
          type="text"
          className="settings-input"
          defaultValue={focusTime}
          disabled={locked}
        />
      </div>

      <div className="settings-row">
        <span className="settings-label">Break: </span>
        <input
          type="text"
          className="settings-input"
          defaultValue={breakTime}
          disabled={locked}
        />
      </div>
    </section>
  );
}
