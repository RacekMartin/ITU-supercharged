import '../css/NotesPage.css';

import Navigation from "../components/Navigation";
import NotesNavigation from '../components/NotesNavigation';
import NoteTextArea from '../components/NoteTextArea';
import useNotesViewModel from '../viewmodels/useNotesViewModel';


export default function NotesPage() {
    const noteViewModel = useNotesViewModel();

    return (
        <div className="note-page-wrapper">
            <Navigation />
            <NotesNavigation viewModel={noteViewModel} />
            <NoteTextArea viewModel={noteViewModel} />
            {noteViewModel.errorMessage && (
                <div className="notes-status" role="alert">
                    <p>{noteViewModel.errorMessage}</p>
                </div>
            )}
        </div>
    );
}