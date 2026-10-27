import '../css/NotesPage.css';

import Navigation from "../components/Navigation";
import NotesNavigation from '../components/NotesNavigation';
import NoteTextArea from '../components/NoteTextArea';
import ErrorPopup from '../components/ErrorPopup';
import useNotesViewModel from '../viewmodels/useNotesViewModel';


export default function NotesPage() {
    const noteViewModel = useNotesViewModel();

    return (
        <div className="note-page-wrapper">
            <Navigation />
            <div className="notes-status" aria-live="polite">
                {noteViewModel.notebooksLoading && <p>Loading notebooks...</p>}
                {noteViewModel.errorMessage && <p role="alert">{noteViewModel.errorMessage}</p>}
            </div>
            <NotesNavigation viewModel={noteViewModel} />
            <NoteTextArea viewModel={noteViewModel} />
            {noteViewModel.errorMessage &&
                <ErrorPopup errorMsg={`${noteViewModel.errorMessage}`} />}
        </div>
    );
}