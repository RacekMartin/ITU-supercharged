// author Adam Ivan [xivanad00]

export type Task = {
  id: string;
  name: string;
  description: string | null;
  isImportant: boolean;
  isCompleted: boolean;
  deadline: Date | null;
  categoryId: string | null;
};
