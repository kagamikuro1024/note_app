import { useLiveQuery } from "dexie-react-hooks";
import { db, logHistory } from "../db/db";
import { Todo, Priority } from "../types";

export function useTodos() {
  // Reactively query all todos from IndexedDB
  const todos = useLiveQuery(async () => {
    return await db.todos.orderBy("createdAt").reverse().toArray();
  }, []) || [];

  /**
   * Add a new Todo item to IndexedDB and log it in history
   */
  const addTodo = async (
    title: string,
    dueDate: string,
    priority: Priority,
    tags: string[] = []
  ): Promise<Todo> => {
    const id = crypto.randomUUID();
    const now = Date.now();
    const newTodo: Todo = {
      id,
      title: title.trim(),
      completed: false,
      dueDate,
      priority,
      tags: tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
      createdAt: now,
      updatedAt: now,
    };

    await db.todos.add(newTodo);
    await logHistory("create", "todo", id, newTodo);
    return newTodo;
  };

  /**
   * Update an existing Todo in IndexedDB and log history
   */
  const updateTodo = async (id: string, updates: Partial<Omit<Todo, "id" | "createdAt">>): Promise<void> => {
    const originalTodo = await db.todos.get(id);
    if (!originalTodo) throw new Error(`Todo with id ${id} not found.`);

    const now = Date.now();
    const updatedTodo: Todo = {
      ...originalTodo,
      ...updates,
      updatedAt: now,
    };

    await db.todos.put(updatedTodo);
    await logHistory("update", "todo", id, updatedTodo);
  };

  /**
   * Toggle the completion status of a Todo
   */
  const toggleTodo = async (id: string): Promise<void> => {
    const originalTodo = await db.todos.get(id);
    if (!originalTodo) throw new Error(`Todo with id ${id} not found.`);

    await updateTodo(id, { completed: !originalTodo.completed });
  };

  /**
   * Delete a Todo item and log history
   */
  const deleteTodo = async (id: string): Promise<void> => {
    const originalTodo = await db.todos.get(id);
    if (!originalTodo) throw new Error(`Todo with id ${id} not found.`);

    await db.todos.delete(id);
    await logHistory("delete", "todo", id, originalTodo);
  };

  return {
    todos,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
  };
}
