// Martin Raček, xracekm00

import "../css/PomodoroPage.css";
import Navigation from "../components/Navigation";
import TimerCircle from "../components/pomodoro/TimerCircle";
import TimerSettings from "../components/pomodoro/TimerSettings";
import Stats from "../components/pomodoro/Stats";
import { CategorySelectionList } from "../components/CategorySelectionList";
import settingsIcon from "../assets/settings-icon.svg";
import { usePomodoroViewModel } from "../viewmodels/usePomodoroViewModel";
import ErrorPopup from "../components/ErrorPopup";

export default function PomodoroPage() {
  const userId = sessionStorage.getItem("userId");
  const vm = usePomodoroViewModel(userId ?? "");

  if (!userId) {
    return (
      <div className="pomodoro-page">
        Please log in to use the pomodoro timer.
      </div>
    );
  }

  const categoryName = vm.selectedCategory ? vm.selectedCategory.name : "none";

  return (
    <div className="pomodoro-page">
      <Navigation />
      {vm.errorMessage !== null && <ErrorPopup errorMsg={vm.errorMessage} />}

      <main className="timer-area">
        <TimerCircle
          phase={vm.phase}
          focusTime={vm.focusText}
          breakTime={vm.breakText}
          isPaused={vm.isPaused}
          progress={vm.progress}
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
          <section className="settings-panel-section assign-time-section">
            <h3>Assign Time</h3>
            <input
              type="text"
              className="category-search"
              placeholder="Search category"
              value={vm.searchText}
              onChange={(e) => vm.changeSearchText(e.target.value)}
            />
            <CategorySelectionList
              categories={vm.filteredCategories}
              selectedCategoryId={vm.selectedCategoryId}
              onSelectCategory={vm.selectCategory}
              onCreateCategory={vm.createCategory}
              onUpdateCategory={vm.updateCategory}
              onDeleteCategory={vm.deleteCategory}
              isLocked={vm.phase !== "idle"}
            />
          </section>
        </div>
      </aside>
    </div>
  );
}
