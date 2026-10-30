import '../css/NotesTextArea.css';
import type { NotesViewModel } from '../viewmodels/useNotesViewModel';
import ReactMarkdown from "react-markdown";

// todo: delete later when proper state management is implemented

type NoteTextAreaProps = {
    viewModel: NotesViewModel;
};

export default function NoteTextArea({ viewModel: noteViewModel }: NoteTextAreaProps) {
    return (
        <div className="notes-area-wrapper">
            {
                !noteViewModel.noteOpened &&
                <div className="notes-placeholder">
                    <p>
                        <b>You don't have any notes opened right now.</b>
                    </p>
                    <p>
                        You can find them in the notes navigation.
                    </p>
                </div>
            }
            {
                noteViewModel.noteOpened &&
                (
                    <>
                        <div className="note-toolbar">
                            <input value={noteViewModel.noteName ?? ''}
                                onChange={(event) => noteViewModel.setNoteName(event.target.value)}
                                onBlur={noteViewModel.handleSaveNote}
                                className="note-name-input"
                                aria-label="Note name"
                                placeholder='Note name here' />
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
                                    onBlur={noteViewModel.handleSaveNote}
                                />
                            )}
                        </div>
                    </>
                )
            }

        </div>
    );

}