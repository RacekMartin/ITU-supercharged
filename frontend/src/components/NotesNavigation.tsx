// css
import '../css/NotesNavigation.css';
//images
import backArrow from '../assets/back-return.svg';
import newNoteIcon from '../assets/new-notebook-icon-badge.png';
import CreateItemDialog from './CreateItemDialog';
import type { NotesViewModel } from '../viewmodels/useNotesViewModel';
// other

type NotesNavigationProps = {
    viewModel: NotesViewModel;
};

export default function NotesNavigation({ viewModel: noteViewModel }: NotesNavigationProps) {
    return (
        <div className="notes-nav-wrapper">
            <div className='nav-header'>
                <h2>{noteViewModel.openedNotebook === null ? "Notebooks" : "Notes"}</h2>
                {
                    noteViewModel.openedNotebook !== null &&
                    <div className='back-button'
                        onClick={noteViewModel.handleBackButtonClick}>
                        <img src={backArrow} alt="" />
                    </div>
                }
                {
                    <button
                        className='create-new-btn'
                        type="button"
                        aria-label={`Create a new ${noteViewModel.openedNotebook === null ? 'notebook' : 'note'}`}
                        onClick={noteViewModel.handleCreateButtonClick}
                    >
                        <img src={newNoteIcon} alt="" />
                    </button>
                }
            </div>
            <nav className='notes-nav'>
                {
                    noteViewModel.openedNotebook === null ?
                        (
                            noteViewModel.notebooks.map((notebook) => ( // render notebooks - no notebooks opened right now
                                <section className="notes-nav-item"
                                    key={notebook.id}
                                    style={{
                                        backgroundColor: notebook.colorHex ?? 'transparent',
                                    }}
                                    onClick={() => noteViewModel.handleNotebookClick(notebook.id)}>
                                    <h3>{notebook.name}</h3>
                                    <p onClick={() => { }}>...</p>
                                </section>
                            ))
                        ) :
                        (
                            noteViewModel.navContent.map((note) => ( // notebook opened - render its direct child notes
                                <section className="notes-nav-item"
                                    key={note.id}
                                    onClick={() => noteViewModel.handleNoteClick(note.id)}>
                                    <h3>{note.name}</h3>
                                </section>
                            ))
                        )
                }
            </nav>
            {noteViewModel.isCreateDialogOpen && noteViewModel.openedNotebook === null && (
                <CreateItemDialog
                    itemType="notebook"
                    onClose={noteViewModel.handleCloseCreateDialog}
                    onCreate={noteViewModel.handleCreateNotebook}
                />
            )}
            {noteViewModel.isCreateDialogOpen && noteViewModel.openedNotebook !== null && (
                <CreateItemDialog
                    itemType="note"
                    onClose={noteViewModel.handleCloseCreateDialog}
                    onCreate={noteViewModel.handleCreateNote}
                />
            )}
        </div >
    );
}