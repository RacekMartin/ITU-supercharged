// Martin Mezei xmezeim00
export type Note = {
  id: string;
  name: string;
  content: string;
  notebookId: string;
  parentId: string | null;
  deleteTime: string | null;
};
