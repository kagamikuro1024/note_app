import Dexie, { type Table } from "dexie";
import { Todo, Note, HistoryLog, BackupData } from "../types";

export class VintageDatabase extends Dexie {
  todos!: Table<Todo, string>;
  notes!: Table<Note, string>;
  history!: Table<HistoryLog, string>;

  constructor() {
    super("VintageDatabase");
    this.version(1).stores({
      todos: "id, completed, dueDate, priority, *tags, createdAt",
      notes: "id, folder, isPinned, *tags, updatedAt",
      history: "id, actionType, entityType, entityId, timestamp",
    });
  }
}

export const db = new VintageDatabase();

/**
 * Log a change action to the history table for audit / rollback capabilities
 */
export async function logHistory(
  actionType: "create" | "update" | "delete",
  entityType: "todo" | "note",
  entityId: string,
  snapshot: any
): Promise<void> {
  const historyEntry: HistoryLog = {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
    actionType,
    entityType,
    entityId,
    timestamp: Date.now(),
    snapshot: JSON.stringify(snapshot),
  };
  
  await db.history.add(historyEntry);

  // Maintain max 500 history entries to save quota
  const count = await db.history.count();
  if (count > 500) {
    const oldest = await db.history.orderBy("timestamp").limit(count - 500).toArray();
    const idsToDelete = oldest.map((h) => h.id).filter((id): id is string => !!id);
    if (idsToDelete.length > 0) {
      await db.history.bulkDelete(idsToDelete);
    }
  }
}

/**
 * Serializes all IndexedDB stores into a structured BackupData JSON object
 */
export async function exportBackup(): Promise<string> {
  const todos = await db.todos.toArray();
  const notes = await db.notes.toArray();
  const history = await db.history.toArray();

  const backup: BackupData = {
    version: 1,
    todos,
    notes,
    history,
  };

  return JSON.stringify(backup, null, 2);
}

/**
 * Parses and restores a JSON backup into IndexedDB.
 * Clears current tables inside a transaction and inserts the backed up data.
 */
export async function importBackup(jsonString: string): Promise<{ success: boolean; error?: string }> {
  try {
    const parsed = JSON.parse(jsonString) as Partial<BackupData>;
    
    // Validation
    if (!parsed || parsed.version !== 1) {
      return { success: false, error: "Invalid backup version. Expected version 1." };
    }
    if (!Array.isArray(parsed.todos) || !Array.isArray(parsed.notes) || !Array.isArray(parsed.history)) {
      return { success: false, error: "Invalid backup file structure. Missing required tables." };
    }

    const todosData = parsed.todos;
    const notesData = parsed.notes;
    const historyData = parsed.history;

    // Execute in a transaction to ensure database consistency
    await db.transaction("rw", [db.todos, db.notes, db.history], async () => {
      await db.todos.clear();
      await db.notes.clear();
      await db.history.clear();

      if (todosData.length > 0) await db.todos.bulkAdd(todosData);
      if (notesData.length > 0) await db.notes.bulkAdd(notesData);
      if (historyData.length > 0) await db.history.bulkAdd(historyData);
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to parse backup JSON." };
  }
}
