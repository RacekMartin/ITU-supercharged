// css
import '../css/Navigation.css';
// images
import logo from '../assets/logo-no-text.svg';
// regular icons
import notesIcon from '../assets/notes-icon-spiral.svg'
import todoIcon from '../assets/todo-icon.svg';
import pomodoroIcon from '../assets/pomodoro-icon-tomato.svg';
import calendarIcon from '../assets/calendar-icon-days.svg'
//thin icons
import notesIconThin from '../assets/notes-icon-spiral-thin.svg'
import todoIconThin from '../assets/todo-icon-thin.svg';
import pomodoroIconThin from '../assets/pomodoro-icon-tomato-thin.svg';
import calendarIconThin from '../assets/calendar-icon-days-thin.svg'
// other
import { Link } from 'react-router-dom';
// TODO: update link paths later when these pages are actually implemented

const useThinIcons = true; // set this to easily change which version of current icons is used

export default function Navigation() {

    return (
        <div className="nav-wrapper">
            <div className="nav-logo-section">
                <img src={logo} alt="" />
                <p className='moto'>Your studying, <br />
                    <b>supercharged</b>
                </p>
            </div>
            <hr className='breaking-line'></hr>
            <nav>
                <div className='nav-item'>
                    <img src={useThinIcons ? notesIconThin : notesIcon} alt="" />
                    <Link className='nav-link' to='/notes'>Notes</Link>
                </div>
                <div className='nav-item'>
                    <img src={useThinIcons ? pomodoroIconThin : pomodoroIcon} alt="" />
                    <Link className='nav-link' to='/notes'>Pomodoro</Link>
                </div>
                <div className='nav-item'>
                    <img src={useThinIcons ? todoIconThin : todoIcon} alt="" />
                    <Link className='nav-link' to='/notes'>To-do List</Link>
                </div>
                <div className='nav-item'>
                    <img src={useThinIcons ? calendarIconThin : calendarIcon} alt="" />
                    <Link className='nav-link' to='/notes'>Calendar</Link>
                </div>
            </nav>
        </div>

    );
}