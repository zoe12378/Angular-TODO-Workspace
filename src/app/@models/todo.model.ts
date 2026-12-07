export interface TODO{
  id: string;
  thing: string;
  completed: boolean;
  editing: boolean;
  notes?: string;
  dueDate?: string | null;
}

export enum todoStatus{
  All= "All",
  Active= "Active",
  Completed= "Completed",
}

