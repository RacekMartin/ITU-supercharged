// Martin Mezei xmezeim00
export type Note = {
  id: string;
  name: string;
  content: string;
  notebookId: string;
  parentId: string | null;
  deleteTime: string | null;
};

export type NoteDraft = {
  name: string;
  content: string;
  notebookId: string;
};

export function createNoteDraft(notebookId: string): NoteDraft {
  return {
    name: "New Note",
    content: "",
    notebookId,
  };
}
