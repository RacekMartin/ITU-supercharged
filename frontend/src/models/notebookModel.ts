// author: Martin Mezei xmezeim00
export type Notebook = {
  id: string;
  name: string;
  colorHex: string | null;
  deleteTime: string | null;
  userId: string;
};

export type NotebookDraft = {
  name: string;
  colorHex: string;
  userId: string;
};

export function createNotebookDraft(userId: string): NotebookDraft {
  return {
    name: "New notebook",
    colorHex: "#164346",
    userId,
  };
}
