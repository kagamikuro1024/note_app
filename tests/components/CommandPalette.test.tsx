import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import { CommandPalette } from "../../src/components/features/CommandPalette";
import { Todo, Note } from "../../src/types";

describe("CommandPalette Component", () => {
  const mockTodos: Todo[] = [
    {
      id: "todo-1",
      title: "Clean the room",
      completed: false,
      dueDate: "2026-05-24",
      priority: "low",
      tags: ["chores"],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ];

  const mockNotes: Note[] = [
    {
      id: "note-1",
      title: "Recipes book",
      content: "# Pancakes\nUse flour, eggs, and milk.",
      tags: ["food"],
      folder: "Kitchen",
      isPinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ];

  const onSelectTodo = vi.fn();
  const onSelectNote = vi.fn();

  beforeEach(() => {
    onSelectTodo.mockClear();
    onSelectNote.mockClear();
  });

  it("should not display the palette by default", () => {
    render(
      <CommandPalette
        todos={mockTodos}
        notes={mockNotes}
        onSelectTodo={onSelectTodo}
        onSelectNote={onSelectNote}
      />
    );
    expect(screen.queryByPlaceholderText(/Type to search/i)).not.toBeInTheDocument();
  });

  it("should open command palette on Ctrl+K keyboard shortcut", () => {
    render(
      <CommandPalette
        todos={mockTodos}
        notes={mockNotes}
        onSelectTodo={onSelectTodo}
        onSelectNote={onSelectNote}
      />
    );

    // Simulate pressing Ctrl+K
    act(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "k",
          ctrlKey: true,
          bubbles: true,
        })
      );
    });

    expect(screen.getByPlaceholderText(/Type to search/i)).toBeInTheDocument();
  });

  it("should search and rank items correctly on typing", async () => {
    render(
      <CommandPalette
        todos={mockTodos}
        notes={mockNotes}
        onSelectTodo={onSelectTodo}
        onSelectNote={onSelectNote}
      />
    );

    // Open palette
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
    });

    const input = screen.getByPlaceholderText(/Type to search/i);
    
    // Type a query that matches the note
    fireEvent.change(input, { target: { value: "recipe" } });

    // Verify search results contain note item
    expect(screen.getByText("Recipes book")).toBeInTheDocument();
    expect(screen.queryByText("Clean the room")).not.toBeInTheDocument();
  });

  it("should trigger selection handlers when item is selected", async () => {
    render(
      <CommandPalette
        todos={mockTodos}
        notes={mockNotes}
        onSelectTodo={onSelectTodo}
        onSelectNote={onSelectNote}
      />
    );

    // Open palette
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
    });

    const input = screen.getByPlaceholderText(/Type to search/i);
    fireEvent.change(input, { target: { value: "recipe" } });

    const resultItem = screen.getByText("Recipes book");
    fireEvent.click(resultItem);

    expect(onSelectNote).toHaveBeenCalledWith(mockNotes[0]);
    await waitFor(() => {
      expect(screen.queryByPlaceholderText(/Type to search/i)).not.toBeInTheDocument();
    });
  });
});
