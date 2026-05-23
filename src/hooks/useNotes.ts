import { useLiveQuery } from "dexie-react-hooks";
import { useRef, useCallback } from "react";
import { db, logHistory } from "../db/db";
import { Note } from "../types";

export function useNotes() {
  // Reactively query all notes, ordered by isPinned (descending) and then updatedAt (descending)
  const notes = useLiveQuery(async () => {
    return await db.notes.toArray();
  }, []) || [];

  // Store active debounce timers mapped by note ID
  const debounceTimers = useRef<{ [key: string]: NodeJS.Timeout }>({});

  /**
   * Add a new Note to IndexedDB and log history
   */
  const addNote = async (
    title: string = "Untitled Note",
    content: string = "",
    tags: string[] = [],
    folder: string = "General",
    isPinned: boolean = false
  ): Promise<Note> => {
    const id = crypto.randomUUID();
    const now = Date.now();
    const newNote: Note = {
      id,
      title: title.trim(),
      content,
      tags: tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
      folder: folder.trim() || "General",
      isPinned,
      createdAt: now,
      updatedAt: now,
    };

    await db.notes.add(newNote);
    await logHistory("create", "note", id, newNote);
    return newNote;
  };

  /**
   * Update an existing Note in IndexedDB and log history
   */
  const updateNote = useCallback(async (id: string, updates: Partial<Omit<Note, "id" | "createdAt">>): Promise<void> => {
    // Clear any pending debounced saves for this note since we are executing a direct update
    if (debounceTimers.current[id]) {
      clearTimeout(debounceTimers.current[id]);
      delete debounceTimers.current[id];
    }

    const originalNote = await db.notes.get(id);
    if (!originalNote) throw new Error(`Note with id ${id} not found.`);

    const now = Date.now();
    const updatedNote: Note = {
      ...originalNote,
      ...updates,
      updatedAt: now,
    };

    await db.notes.put(updatedNote);
    await logHistory("update", "note", id, updatedNote);
  }, []);

  /**
   * Debounced save specifically for note content/title during typing
   */
  const debouncedUpdateNote = useCallback((id: string, updates: Partial<Omit<Note, "id" | "createdAt">>) => {
    // Clear the existing timer for this note if it exists
    if (debounceTimers.current[id]) {
      clearTimeout(debounceTimers.current[id]);
    }

    // Set a new timer to execute the database write after 500ms of inactivity
    debounceTimers.current[id] = setTimeout(async () => {
      try {
        const originalNote = await db.notes.get(id);
        if (!originalNote) return;

        const now = Date.now();
        const updatedNote: Note = {
          ...originalNote,
          ...updates,
          updatedAt: now,
        };

        await db.notes.put(updatedNote);
        await logHistory("update", "note", id, updatedNote);
      } catch (error) {
        console.error("Failed to execute debounced save for note:", error);
      } finally {
        delete debounceTimers.current[id];
      }
    }, 500);
  }, []);

  /**
   * Delete a Note and log history
   */
  const deleteNote = async (id: string): Promise<void> => {
    if (debounceTimers.current[id]) {
      clearTimeout(debounceTimers.current[id]);
      delete debounceTimers.current[id];
    }

    const originalNote = await db.notes.get(id);
    if (!originalNote) throw new Error(`Note with id ${id} not found.`);

    await db.notes.delete(id);
    await logHistory("delete", "note", id, originalNote);
  };

  return {
    notes,
    addNote,
    updateNote,
    debouncedUpdateNote,
    deleteNote,
  };
}
