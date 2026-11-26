// author: Martin Mezei [xmezeim00]
import "../css/NotesPage.css";

import Navigation from "../components/Navigation";
import ErrorPopup from "../components/ErrorPopup";
import NotesNavigation from "../components/notes/NotesNavigation";
import NoteTextArea from "../components/notes/NoteTextArea";
import useNotesViewModel from "../viewmodels/useNotesViewModel";

export default function NotesPage() {
  const noteViewModel = useNotesViewModel();

  return (
    <div className="note-page-wrapper">
      <Navigation />
      <NotesNavigation viewModel={noteViewModel} />
      <NoteTextArea viewModel={noteViewModel} />
      {noteViewModel.errorMessage !== null && (
        <ErrorPopup errorMsg={noteViewModel.errorMessage} />
      )}
    </div>
  );
}
