// css
import '../css/NotesNavigation.css';
//images
import backArrow from '../assets/back-return.svg';
import newNoteIcon from '../assets/new-notebook-icon-badge.png';
import trashIcon from '../assets/trash-icon-lines.svg';
import type { NotesViewModel } from '../viewmodels/useNotesViewModel';
// other

type NotesNavigationProps = {
    viewModel: NotesViewModel;
};

export default function NotesNavigation({ viewModel: noteViewModel }: NotesNavigationProps) {
    return (
        <div className="notes-nav-wrapper">
            <div className='nav-header'>
                <h1>{noteViewModel.openedNotebook === null ? "Your Notebooks" : `${noteViewModel.openedNotebook.notebookName}`}</h1>
                {
                    noteViewModel.openedNotebook !== null &&
                    <div className='back-button'
                        onClick={noteViewModel.handleBackButtonClick}>
                        <img src={backArrow} alt="" />
                    </div>
                }
            </div>
            {
                noteViewModel.currentPath !== '' &&
                <h2 className='current-path'>{noteViewModel.currentPath}</h2>
            }
            <nav className='notes-nav'>
                <section
                    className='notes-nav-item'
                    onClick={noteViewModel.handleCreateButtonClick}
                >
                    <h3>Create New</h3>
                    <img src={newNoteIcon} alt="" />
                </section>
                {
                    noteViewModel.isCreateDialogOpen &&
                    <form
                        id='create-new-item'
                        className='notes-nav-item create-new-item'
                        onSubmit={(event) => {
                            if (noteViewModel.openedNotebook !== null) {
                                noteViewModel.handleCreateNote(event);
                            } else {
                                noteViewModel.handleCreateNotebook(event);
                            }
                        }}>
                        <input
                            type="text"
                            placeholder={`Type ${noteViewModel.openedNotebook !== null ? 'note' : 'notebook'} name here...`}
                            value={noteViewModel.openedNotebook !== null
                                ? noteViewModel.newNoteName
                                : noteViewModel.newNotebookName}
                            onChange={(event) => {
                                if (noteViewModel.openedNotebook !== null) {
                                    noteViewModel.setNewNoteName(event.target.value);
                                } else {
                                    noteViewModel.setNewNotebookName(event.target.value);
                                }
                            }}
                            required
                            aria-label={noteViewModel.openedNotebook !== null ? 'Note name' : 'Notebook name'}
                        />
                        {
                            !noteViewModel.openedNotebook &&
                            <input
                                type="color"
                                value={noteViewModel.newNotebookColor}
                                onChange={(event) => noteViewModel.setNewNotebookColor(event.target.value)}
                                aria-label="Notebook color"
                            />
                        }

                        <button type="submit">Create</button>
                    </form>
                }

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
                                    <button
                                        className='delete-item-button'
                                        type="button"
                                        aria-label={`Delete ${notebook.name}`}
                                        onClick={(event) => noteViewModel.handleDeleteNotebook(notebook.id, event)}>
                                        <img src={trashIcon} alt="" />
                                    </button>
                                </section>
                            ))
                        ) :
                        (
                            noteViewModel.navContent.map((note) => ( // notebook opened - render its direct child notes
                                <section className="notes-nav-item"
                                    key={note.id}
                                    onClick={() => noteViewModel.handleNoteClick(note.id)}>
                                    <h3>{note.name}</h3>
                                    <button
                                        className='delete-item-button'
                                        type="button"
                                        aria-label={`Delete ${note.name}`}
                                        onClick={(event) => noteViewModel.handleDeleteNote(note.id, event)}>
                                        <img src={trashIcon} alt="" />
                                    </button>
                                </section>
                            ))
                        )
                }
            </nav>
        </div >
    );
}