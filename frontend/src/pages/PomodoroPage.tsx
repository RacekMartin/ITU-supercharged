// Martin Raček, xracekm00

import "../css/PomodoroPage.css";
import Navigation from "../components/Navigation";
import TimerCircle from "../components/pomodoro/TimerCircle";
import TimerSettings from "../components/pomodoro/TimerSettings";
import Stats from "../components/pomodoro/Stats";
import CategoryPicker from "../components/pomodoro/CategoryPicker";
import settingsIcon from "../assets/settings-icon.svg";
import { usePomodoroViewModel } from "../viewmodels/usePomodoroViewModel";

export default function PomodoroPage() {
  const vm = usePomodoroViewModel();

  const categoryName = vm.selectedCategory ? vm.selectedCategory.name : "none";

  return (
    <div className="pomodoro-page">
      <Navigation />

      <main className="timer-area">
        <TimerCircle
          phase={vm.phase}
          focusTime={vm.focusText}
          breakTime={vm.breakText}
          isPaused={vm.isPaused}
          onPause={vm.togglePause}
          onBreak={vm.startBreak}
          onContinue={vm.finishBreak}
        />

        {vm.phase === "idle" && (
          <button className="btn-primary" onClick={vm.startFocus}>
            Start
          </button>
        )}
        {vm.phase === "idle" && (
          <span className="session-info">Category: {categoryName}</span>
        )}

        {vm.phase === "focus" && (
          <button className="btn-small" onClick={vm.togglePanel}>
            Change Category
          </button>
        )}

        {vm.phase === "break" && (
          <span className="session-note" onClick={vm.togglePanel}>
            {vm.lastSessionText} ➜ {categoryName}
          </span>
        )}
      </main>

      <aside
        className={
          vm.isPanelOpen
            ? "settings-panel settings-panel-open"
            : "settings-panel"
        }
      >
        <div className="settings-panel-header">
          <button className="settings-panel-toggle" onClick={vm.togglePanel}>
            <img src={settingsIcon} alt="Settings" />
          </button>
          <h2 className="settings-panel-title">Settings</h2>
        </div>

        <div className="settings-panel-content">
          <TimerSettings
            focusMinutes={vm.focusMinutes}
            breakMinutes={vm.breakMinutes}
            focusOptions={vm.focusOptions}
            breakOptions={vm.breakOptions}
            locked={vm.phase !== "idle"}
            onFocusChange={vm.changeFocusMinutes}
            onBreakChange={vm.changeBreakMinutes}
          />
          <Stats stats={vm.timeStats} />
          <CategoryPicker
            categories={vm.categories}
            selectedId={vm.selectedCategoryId}
            onSelect={vm.selectCategory}
          />
        </div>
      </aside>
    </div>
  );
}
