// css
import '../css/Navigation.css';
// images
import logo from '../assets/logo-no-text.svg';
import notesIcon from '../assets/notes-icon-spiral.svg'
import todoIcon from '../assets/todo-icon.svg';
import pomodoroIcon from '../assets/pomodoro-icon-tomato.svg';
import calendarIcon from '../assets/calendar-icon-days.svg'
// other
import { Link } from 'react-router-dom';
// TODO: update link paths later when these pages are actually implemented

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
                    <img src={notesIcon} alt="" />
                    <Link className='nav-link' to='/notes'>Notes</Link>
                </div>
                <div className='nav-item'>
                    <img src={pomodoroIcon} alt="" />
                    <Link className='nav-link' to='/notes'>Pomodoro</Link>
                </div>
                <div className='nav-item'>
                    <img src={todoIcon} alt="" />
                    <Link className='nav-link' to='/notes'>To-do List</Link>
                </div>
                <div className='nav-item'>
                    <img src={calendarIcon} alt="" />
                    <Link className='nav-link' to='/notes'>Calendar</Link>
                </div>
            </nav>
        </div>

    );
}