// author: Martin Mezei [xmezeim00]
// css
import "../../css/NotesNavigation.css";
//images
import backArrow from "../../assets/back-return.svg";
import newNoteIcon from "../../assets/new-notebook-icon-badge.png";
import trashIcon from "../../assets/trash-icon-lines.svg";
import editIcon from "../../assets/edit-icon.svg";
import type { NotesViewModel } from "../../viewmodels/useNotesViewModel";
import type { Note } from "../../models/noteModel";

type NotesNavigationProps = {
  viewModel: NotesViewModel;
};

export default function NotesNavigation({
  viewModel: noteViewModel,
}: NotesNavigationProps) {
  return (
    <div className="notes-nav-wrapper">
      <div className="notes-nav-header">
        <h1 className="notes-nav-header-title">
          {noteViewModel.navHeading}
        </h1>
        {noteViewModel.openedNotebook !== null && (
          <div
            className="back-button"
            onClick={noteViewModel.handleBackButtonClick}
          >
            <img src={backArrow} alt="" />
          </div>
        )}
      </div>
      <nav className="notes-nav">
        <section
          className="notes-create-button"
          onClick={noteViewModel.handleCreateButtonClick}
        >
          <div className="notes-nav-item-content">
            <h3 className="notes-nav-item-title">
              {noteViewModel.openedNotebook ? "Create Note" : "Create Notebook"}
            </h3>
            <img src={newNoteIcon} alt="" />
          </div>
          {noteViewModel.isCreateDialogOpen && (
            <form
              className="create-edit-item"
              onClick={(event) => event.stopPropagation()}
              onSubmit={(event) => {
                if (noteViewModel.openedNotebook !== null) {
                  noteViewModel.handleCreateNote(event);
                } else {
                  noteViewModel.handleCreateNotebook(event);
                }
              }}
            >
              <input
                type="text"
                placeholder={`Type ${noteViewModel.openedNotebook !== null ? "note" : "notebook"} name here...`}
                value={
                  noteViewModel.openedNotebook !== null
                    ? noteViewModel.newNoteDraft?.name ?? ""
                    : noteViewModel.newNotebookDraft?.name ?? ""
                }
                onChange={(event) => {
                  if (noteViewModel.openedNotebook !== null) {
                    noteViewModel.setNewNoteDraft((draft) =>
                      draft ? { ...draft, name: event.target.value } : draft,
                    );
                  } else {
                    noteViewModel.setNewNotebookDraft((draft) =>
                      draft ? { ...draft, name: event.target.value } : draft,
                    );
                  }
                }}
                required
                aria-label={
                  noteViewModel.openedNotebook !== null
                    ? "Note name"
                    : "Notebook name"
                }
              />
              {!noteViewModel.openedNotebook && (
                <input
                  type="color"
                  value={noteViewModel.newNotebookDraft?.colorHex ?? "#164346"}
                  onChange={(event) =>
                    noteViewModel.setNewNotebookDraft((draft) =>
                      draft
                        ? { ...draft, colorHex: event.target.value }
                        : draft,
                    )
                  }
                  aria-label="Notebook color"
                />
              )}
              <div className="dialog-form-buttons">
                <button className="sumbit-button" type="submit">
                  Create
                </button>
                <button
                  className="close-button"
                  onClick={noteViewModel.handleCloseCreateDialog}
                >
                  Close
                </button>
              </div>
            </form>
          )}
        </section>

        {noteViewModel.openedNotebook === null
          ? noteViewModel.notebooks.map((notebook) => (
            // render notebooks - no notebooks opened right now
            <section
              className="notes-nav-item"
              key={notebook.id}
              style={{
                backgroundColor: notebook.colorHex ?? "transparent",
              }}
            >
              <div className="notes-nav-item-content">
                <h3
                  className="notes-nav-item-title"
                  onClick={() =>
                    noteViewModel.handleNotebookClick(notebook.id)
                  }
                >
                  {notebook.name}
                </h3>
                <button
                  className="nav-item-action"
                  type="button"
                  aria-label={`Delete ${notebook.name}`}
                  onClick={(event) =>
                    noteViewModel.handleDeleteNotebook(notebook.id, event)
                  }
                >
                  <img src={trashIcon} alt="" />
                </button>
                <button
                  className="nav-item-action"
                  type="button"
                  aria-label={`Edit ${notebook.name}`}
                  onClick={(event) =>
                    noteViewModel.handleEditNotebookButtonClick(
                      notebook,
                      event,
                    )
                  }
                >
                  <img src={editIcon} alt="" />
                </button>
              </div>
              {noteViewModel.editingItem?.type === "notebook" &&
                noteViewModel.editingItem.item.id === notebook.id && (
                  <form
                    className="create-edit-item"
                    onClick={(event) => event.stopPropagation()}
                    onSubmit={noteViewModel.handleEditItem}
                  >
                    <input
                      type="text"
                      placeholder="Notebook name"
                      value={noteViewModel.editName}
                      onChange={(event) =>
                        noteViewModel.setEditName(event.target.value)
                      }
                      required
                      aria-label="Notebook name"
                    />
                    <input
                      type="color"
                      value={noteViewModel.editNotebookColor}
                      onChange={(event) =>
                        noteViewModel.setEditNotebookColor(event.target.value)
                      }
                      aria-label="Notebook color"
                    />
                    <div className="dialog-form-buttons">
                      <button type="submit">Edit</button>
                      <button
                        className="close-button"
                        onClick={noteViewModel.handleCloseEditDialog}
                      >
                        Close
                      </button>
                    </div>
                  </form>
                )}
            </section>
          ))
          : noteViewModel.navContent
            .filter((item): item is Note => "notebookId" in item)
            .map((note) => (
              // notebook opened - render its direct child notes
              <section
                className="notes-nav-item"
                key={note.id}
                onClick={() => noteViewModel.handleNoteClick(note.id)}
              >
                <div className="notes-nav-item-content">
                  <h3 className="notes-nav-item-title">{note.name}</h3>
                  <button
                    className="nav-item-action"
                    type="button"
                    aria-label={`Delete ${note.name}`}
                    onClick={(event) =>
                      noteViewModel.handleDeleteNote(note.id, event)
                    }
                  >
                    <img src={trashIcon} alt="" />
                  </button>
                  <button
                    className="nav-item-action"
                    type="button"
                    aria-label={`Edit ${note.name}`}
                    onClick={(event) =>
                      noteViewModel.handleEditNoteButtonClick(note, event)
                    }
                  >
                    <img src={editIcon} alt="" />
                  </button>
                </div>
                {noteViewModel.editingItem?.type === "note" &&
                  noteViewModel.editingItem.item.id === note.id && (
                    <form
                      className="notes-nav-item create-edit-item"
                      onClick={(event) => event.stopPropagation()}
                      onSubmit={noteViewModel.handleEditItem}
                    >
                      <input
                        type="text"
                        placeholder="Note name"
                        value={noteViewModel.editName}
                        onChange={(event) =>
                          noteViewModel.setEditName(event.target.value)
                        }
                        required
                        aria-label="Note name"
                      />
                      <div className="dialog-form-buttons">
                        <button type="submit">Edit</button>
                        <button
                          className="close-button"
                          onClick={noteViewModel.handleCloseEditDialog}
                        >
                          Close
                        </button>
                      </div>
                    </form>
                  )}
              </section>
            ))}
      </nav>
      <div className="trash-header">
        <h1 className="notes-nav-header-title">
          {noteViewModel.openedNotebook ? "Deleted Notes" : "Deleted Notebooks"}
        </h1>
      </div>
      <div className="trash-list">
        {noteViewModel.trashContent.map((trashItem) => (
          <section
            key={trashItem.id}
            className="notes-nav-item deleted-nav-item"
          >
            <div className="notes-nav-item-content">
              <h3 className="notes-nav-item-title">{trashItem.name}</h3>
              <button
                className="nav-item-action"
                type="button"
                aria-label={`Restore ${trashItem.name}`}
                onClick={() =>
                  noteViewModel.openedNotebook
                    ? noteViewModel.handleRestoreNote(trashItem.id)
                    : noteViewModel.handleRestoreNotebook(trashItem.id)
                }
              >
                <img src={backArrow} alt="" />
              </button>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
