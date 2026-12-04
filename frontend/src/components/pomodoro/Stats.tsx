// Martin Raček, xracekm00

import type { TimeStat } from "../../viewmodels/usePomodoroViewModel";

interface StatsProps {
  stats: TimeStat[];
}

export default function Stats({ stats }: StatsProps) {
  return (
    <section className="settings-panel-section">
      <h3>Time Spent</h3>
      {stats.length === 0 && (
        <p className="stats-empty">
          No study time yet. Finish a pomodoro to see your stats here.
        </p>
      )}
      <div className="stats-list">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="stats-row"
            title={stat.name + ": " + stat.durationText}
          >
            <span className="stats-label">{stat.name}</span>
            <div className="stats-bar-area">
              <div
                className="stats-bar"
                style={{
                  width: `${stat.percent}%`,
                  backgroundColor: stat.colorHex,
                }}
              >
                {stat.label}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
