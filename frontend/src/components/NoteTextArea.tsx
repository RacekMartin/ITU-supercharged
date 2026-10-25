import '../css/NotesTextArea.css';
import useNotesViewModel from '../viewmodels/useNotesViewModel';
import ReactMarkdown from "react-markdown";

// todo: delete later when proper state management is implemented
const noteOpened = true;

export default function NoteTextArea() {

    const noteViewModel = useNotesViewModel();

    return (
        <div className="notes-area-wrapper">
            {
                noteOpened && (
                    <div className="note-toolbar">
                        <input className="note-name-input" aria-label="Note name" />
                        <div className="note-mode-buttons" aria-label="Note editing mode">
                            <button
                                type="button"
                                aria-pressed={!noteViewModel.preview}
                                className={!noteViewModel.preview ? 'active' : ''}
                                onClick={() => noteViewModel.setPreview(false)}
                            >
                                Write
                            </button>
                            <button
                                type="button"
                                aria-pressed={noteViewModel.preview}
                                className={noteViewModel.preview ? 'active' : ''}
                                onClick={() => noteViewModel.setPreview(true)}
                            >
                                Preview
                            </button>
                        </div>
                    </div>
                )
            }
            {
                !noteOpened &&
                <div className="notes-placeholder">
                    <span>
                        You don't have any notes opened right now. <br />
                        You can find them in the notes navigation.
                    </span>
                </div>
            }
            <div className="text-area-wrapper">
                {noteViewModel.preview ? (
                    <div className="markdown-preview">
                        <ReactMarkdown>{noteViewModel.notesContent}</ReactMarkdown>
                    </div>
                ) : (
                    <textarea
                        name="note-content"
                        aria-label="Note content"
                        value={noteViewModel.notesContent}
                        onChange={(event) => noteViewModel.setNotesContent(event.target.value)}
                    />
                )}
            </div>
        </div>
    );

}