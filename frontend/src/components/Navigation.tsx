// author: Martin Mezei [xmezeim00]
// css
import "../css/Navigation.css";
// images
import logo from "../assets/logo-no-text.svg";
// regular icons
import notesIcon from "../assets/notes-icon-spiral.svg";
import todoIcon from "../assets/todo-icon.svg";
import pomodoroIcon from "../assets/pomodoro-icon-tomato.svg";
import calendarIcon from "../assets/calendar-icon-days.svg";
//thin icons
import notesIconThin from "../assets/notes-icon-spiral-thin.svg";
import todoIconThin from "../assets/todo-icon-thin.svg";
import pomodoroIconThin from "../assets/pomodoro-icon-tomato-thin.svg";
import calendarIconThin from "../assets/calendar-icon-days-thin.svg";
// other
import { Link } from "react-router-dom";
// TODO: update link paths later when these pages are actually implemented

const useThinIcons = true; // set this to easily change which version of current icons is used

export default function Navigation() {
  return (
    <div className="nav-wrapper">
      <div className="nav-logo-section">
        <img src={logo} alt="" />
        <p className="moto">
          Your studying, <br />
          <b>supercharged</b>
        </p>
      </div>
      <hr className="breaking-line" />
      <nav>
        <Link className="nav-item" to="/notes">
          <img src={useThinIcons ? notesIconThin : notesIcon} alt="" />
          <span className="nav-link">Notes</span>
        </Link>
        <Link className="nav-item" to="/pomodoro">
          <img src={useThinIcons ? pomodoroIconThin : pomodoroIcon} alt="" />
          <span className="nav-link">Pomodoro</span>
        </Link>
        <Link className="nav-item" to="/task">
          <img src={useThinIcons ? todoIconThin : todoIcon} alt="" />
          <span className="nav-link">To-do List</span>
        </Link>
        <Link className="nav-item" to="/calendar">
          <img src={useThinIcons ? calendarIconThin : calendarIcon} alt="" />
          <span className="nav-link">Calendar</span>
        </Link>
      </nav>
    </div>
  );
}