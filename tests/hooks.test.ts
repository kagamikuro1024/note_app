import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTodos } from "../src/hooks/useTodos";
import { useNotes } from "../src/hooks/useNotes";
import { db } from "../src/db/db";

describe("Custom Data Hooks Tests", () => {
  beforeEach(async () => {
    await db.todos.clear();
    await db.notes.clear();
    await db.history.clear();
  });

  describe("useTodos Hook", () => {
    it("should add, toggle, and delete todos reactively", async () => {
      const { result } = renderHook(() => useTodos());

      // Initial state is empty
      expect(result.current.todos).toEqual([]);

      let newTodo: any;
      await act(async () => {
        newTodo = await result.current.addTodo("My Test Todo", "2026-05-24", "high", ["test"]);
      });

      expect(newTodo.title).toBe("My Test Todo");
      expect(newTodo.completed).toBe(false);

      // Verify db insertion directly
      const allTodos = await db.todos.toArray();
      expect(allTodos.length).toBe(1);
      expect(allTodos[0].title).toBe("My Test Todo");

      // Toggle Todo completion status
      await act(async () => {
        await result.current.toggleTodo(newTodo.id);
      });

      const updatedTodo = await db.todos.get(newTodo.id);
      expect(updatedTodo?.completed).toBe(true);

      // Delete Todo
      await act(async () => {
        await result.current.deleteTodo(newTodo.id);
      });

      const deletedCheck = await db.todos.get(newTodo.id);
      expect(deletedCheck).toBeUndefined();
    });
  });

  describe("useNotes Hook", () => {
    it("should perform note CRUD operations and handle debounced auto-save", async () => {
      const { result } = renderHook(() => useNotes());

      let newNote: any;
      await act(async () => {
        newNote = await result.current.addNote("My Markdown Note", "# Hello Title", ["notes"], "Journal", true);
      });

      expect(newNote.title).toBe("My Markdown Note");
      expect(newNote.folder).toBe("Journal");

      // Verify database
      const dbNote = await db.notes.get(newNote.id);
      expect(dbNote?.content).toBe("# Hello Title");

      // Test regular update (direct save)
      await act(async () => {
        await result.current.updateNote(newNote.id, { title: "Direct Edited Title" });
      });

      const dbNoteAfterDirect = await db.notes.get(newNote.id);
      expect(dbNoteAfterDirect?.title).toBe("Direct Edited Title");

      // Test debounced update (delayed save)
      await act(async () => {
        result.current.debouncedUpdateNote(newNote.id, { content: "Debounced Edited Content" });
      });

      // Assert content is NOT written to database immediately
      const noteImmediately = await db.notes.get(newNote.id);
      expect(noteImmediately?.content).toBe("# Hello Title"); // Still old content

      // Wait 600ms in real time for debounce timer & Dexie write
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
      });

      // Now assert content has been written
      const noteAfterTimer = await db.notes.get(newNote.id);
      expect(noteAfterTimer?.content).toBe("Debounced Edited Content");

      // Delete Note
      await act(async () => {
        await result.current.deleteNote(newNote.id);
      });

      const deletedCheck = await db.notes.get(newNote.id);
      expect(deletedCheck).toBeUndefined();
    });
  });
});
