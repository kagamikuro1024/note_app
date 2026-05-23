import { describe, it, expect, beforeEach } from "vitest";
import { db, logHistory, exportBackup, importBackup } from "../src/db/db";
import { Todo, Note } from "../src/types";

describe("Database Configuration & Utility Tests", () => {
  beforeEach(async () => {
    // Clear the database tables before each test to ensure test isolation
    await db.todos.clear();
    await db.notes.clear();
    await db.history.clear();
  });

  it("should initialize database tables correctly", async () => {
    expect(db.name).toBe("VintageDatabase");
    expect(db.todos).toBeDefined();
    expect(db.notes).toBeDefined();
    expect(db.history).toBeDefined();
  });

  it("should log actions to the history table", async () => {
    const todoId = "test-todo-uuid";
    const sampleTodo: Todo = {
      id: todoId,
      title: "Test Task",
      completed: false,
      dueDate: "2026-05-24",
      priority: "medium",
      tags: ["test"],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await logHistory("create", "todo", todoId, sampleTodo);

    const logs = await db.history.toArray();
    expect(logs.length).toBe(1);
    expect(logs[0].actionType).toBe("create");
    expect(logs[0].entityType).toBe("todo");
    expect(logs[0].entityId).toBe(todoId);
    expect(JSON.parse(logs[0].snapshot)).toEqual(sampleTodo);
  });

  it("should limit the number of logs to 500", async () => {
    // Write 510 quick history logs
    for (let i = 0; i < 510; i++) {
      await logHistory("update", "todo", `id-${i}`, { title: `title-${i}` });
    }

    const logsCount = await db.history.count();
    expect(logsCount).toBe(500); // Caps out at 500
  });

  it("should export and import backups successfully", async () => {
    // Seed some data
    const mockTodo: Todo = {
      id: "todo-1",
      title: "Mock Todo",
      completed: false,
      dueDate: "2026-05-24",
      priority: "high",
      tags: ["mock"],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const mockNote: Note = {
      id: "note-1",
      title: "Mock Note",
      content: "# Hello World",
      tags: ["general"],
      folder: "Work",
      isPinned: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await db.todos.add(mockTodo);
    await db.notes.add(mockNote);
    await logHistory("create", "todo", "todo-1", mockTodo);

    // Export the data
    const backupJson = await exportBackup();
    const parsed = JSON.parse(backupJson);

    expect(parsed.version).toBe(1);
    expect(parsed.todos.length).toBe(1);
    expect(parsed.notes.length).toBe(1);
    expect(parsed.history.length).toBe(1);

    // Modify active database to check if import overwrites
    await db.todos.clear();
    await db.notes.clear();
    
    const countBeforeImport = await db.todos.count();
    expect(countBeforeImport).toBe(0);

    // Restore Backup
    const importResult = await importBackup(backupJson);
    expect(importResult.success).toBe(true);

    const restoredTodos = await db.todos.toArray();
    const restoredNotes = await db.notes.toArray();

    expect(restoredTodos.length).toBe(1);
    expect(restoredTodos[0].title).toBe("Mock Todo");
    expect(restoredNotes.length).toBe(1);
    expect(restoredNotes[0].folder).toBe("Work");
  });

  it("should reject invalid backup JSON configurations", async () => {
    const invalidJson = JSON.stringify({ version: 2, data: {} });
    const result = await importBackup(invalidJson);
    expect(result.success).toBe(false);
    expect(result.error).toContain("Invalid backup version");
  });
});
