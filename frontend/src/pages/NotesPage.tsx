import '../css/NotesPage.css';

import Navigation from "../components/Navigation";
import NotesNavigation from '../components/NotesNavigation';
import NoteTextArea from '../components/NoteTextArea';


export default function NotesPage() {
    return (
        <div className="note-page-wrapper">
            <Navigation />
            <NotesNavigation />
            <NoteTextArea />
        </div>
    );
}