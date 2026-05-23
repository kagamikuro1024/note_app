export type Priority = "low" | "medium" | "high";

export interface Todo {
  id: string; // UUID
  title: string;
  completed: boolean;
  dueDate: string; // ISO string
  priority: Priority;
  tags: string[];
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
}

export interface Note {
  id: string; // UUID
  title: string;
  content: string; // Markdown text
  tags: string[];
  folder: string; // Category or folder name
  isPinned: boolean;
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
}

export interface HistoryLog {
  id?: string; // Optional auto-generated UUID
  actionType: "create" | "update" | "delete";
  entityType: "todo" | "note";
  entityId: string;
  timestamp: number;
  snapshot: string; // JSON string of the state
}

export interface BackupData {
  version: number;
  todos: Todo[];
  notes: Note[];
  history: HistoryLog[];
}
