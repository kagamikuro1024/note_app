"use client";

import React, { useState, useEffect } from "react";
import { useTodos } from "../hooks/useTodos";
import { useNotes } from "../hooks/useNotes";
import { Sidebar } from "../components/features/Sidebar";
import { TodoBoard } from "../components/features/TodoBoard";
import { MarkdownEditor } from "../components/features/MarkdownEditor";
import { CommandPalette } from "../components/features/CommandPalette";
import { FileText, Plus, Pin, ArrowLeft, PenTool } from "lucide-react";
import { Note, Todo } from "../types";
import { formatDate } from "../utils/helpers";

export default function DeskDashboard() {
  const { todos, addTodo, updateTodo, toggleTodo, deleteTodo } = useTodos();
  const { notes, addNote, updateNote, debouncedUpdateNote, deleteNote } = useNotes();

  // Tab State: "todos" | "notes"
  const [currentTab, setCurrentTab] = useState<"todos" | "notes">("todos");
  
  // Note specific states
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "editor">("list");

  // Get dynamic list of folder names from notes database
  const noteFolders = Array.from(new Set(notes.map((n) => n.folder))).filter(Boolean);

  // Auto-select the first note if none is active on desktop
  useEffect(() => {
    if (currentTab === "notes" && notes.length > 0 && !activeNoteId) {
      // Find first note matching folder filter
      const folderNotes = selectedFolder
        ? notes.filter((n) => n.folder === selectedFolder)
        : notes;
      
      const sorted = [...folderNotes].sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.updatedAt - a.updatedAt;
      });

      if (sorted.length > 0) {
        setActiveNoteId(sorted[0].id);
      }
    }
  }, [currentTab, notes, selectedFolder, activeNoteId]);

  // Find the active note object
  const activeNote = notes.find((n) => n.id === activeNoteId) || null;

  // Handle Command Palette selections
  const handleSelectNoteFromPalette = (note: Note) => {
    setCurrentTab("notes");
    setSelectedFolder(null); // Clear folder filter to ensure note is visible
    setActiveNoteId(note.id);
    setMobileView("editor");
  };

  const handleSelectTodoFromPalette = (todo: Todo) => {
    setCurrentTab("todos");
  };

  // Add new note draft
  const handleCreateNewNote = async (): Promise<Note> => {
    const defaultFolder = selectedFolder || "General";
    const newNote = await addNote("Untitled Note", "", [], defaultFolder, false);
    setActiveNoteId(newNote.id);
    setMobileView("editor");
    return newNote;
  };

  // Filter notes by folder
  const filteredNotes = selectedFolder
    ? notes.filter((n) => n.folder === selectedFolder)
    : notes;

  // Sort notes: Pinned first, then sorted by updatedAt descending
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return b.updatedAt - a.updatedAt;
  });

  return (
    <div className="flex-1 flex flex-col md:flex-row h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          setMobileView("list");
        }}
        noteFolders={noteFolders}
        selectedFolder={selectedFolder}
        onSelectFolder={(folder) => {
          setSelectedFolder(folder);
          setActiveNoteId(null); // Reset active note to let auto-selection trigger
          setMobileView("list");
        }}
      />

      {/* Main Board Pane */}
      <main className="flex-1 flex overflow-hidden bg-[#FBF9F4]/40 dark:bg-black/10">
        {currentTab === "todos" ? (
          <TodoBoard
            todos={todos}
            onAddTodo={addTodo}
            onUpdateTodo={updateTodo}
            onToggleTodo={toggleTodo}
            onDeleteTodo={deleteTodo}
          />
        ) : (
          /* Notebooks layout: 2-column or Mobile stack */
          <div className="flex-1 flex h-full overflow-hidden">
            
            {/* Notes List Column */}
            {/* Show on desktop, or on mobile if mobileView is "list" */}
            <div
              className={`w-full md:w-80 border-r border-vintage-border bg-cream/20 flex flex-col shrink-0 ${
                mobileView === "editor" ? "hidden md:flex" : "flex"
              }`}
            >
              {/* List Header */}
              <div className="p-4 border-b border-vintage-border flex items-center justify-between bg-cream/10 select-none">
                <span className="text-xs font-bold uppercase tracking-wider text-vintage-muted">
                  {selectedFolder || "All Journals"} ({sortedNotes.length})
                </span>
                <button
                  onClick={handleCreateNewNote}
                  title="New Note"
                  className="p-1 border border-vintage-border rounded bg-cream hover:bg-sepia text-vintage-muted hover:text-vintage-accent transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Note Cards List */}
              <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
                {sortedNotes.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-4 text-center select-none">
                    <PenTool className="h-8 w-8 text-vintage-muted/30 mb-2" />
                    <p className="text-xs text-vintage-muted font-semibold">No notes in folder.</p>
                    <button
                      onClick={handleCreateNewNote}
                      className="text-[10px] text-terracotta underline font-semibold mt-1"
                    >
                      Draft one now
                    </button>
                  </div>
                ) : (
                  sortedNotes.map((note) => {
                    const isActive = note.id === activeNoteId;
                    return (
                      <div
                        key={note.id}
                        onClick={() => {
                          setActiveNoteId(note.id);
                          setMobileView("editor");
                        }}
                        className={`p-3.5 border rounded cursor-pointer transition-all select-none relative group ${
                          isActive
                            ? "bg-cream border-vintage-accent shadow-[0_4px_12px_rgba(194,89,63,0.06)]"
                            : "bg-cream/40 border-vintage-border/70 hover:bg-sepia/20"
                        }`}
                      >
                        {/* Pinned star */}
                        {note.isPinned && (
                          <Pin className="h-3 w-3 text-amber fill-current absolute top-3.5 right-3.5" />
                        )}

                        <h3 className={`text-sm font-semibold truncate font-serif pr-5 ${isActive ? "text-terracotta" : "text-ink"}`}>
                          {note.title || "Untitled Note"}
                        </h3>
                        
                        <p className="text-xs text-vintage-muted/80 truncate mt-1">
                          {note.content ? note.content.replace(/[#*`_-]/g, "") : "Empty content..."}
                        </p>

                        <div className="flex items-center justify-between mt-3 text-[9px] text-vintage-muted/60">
                          <span>{formatDate(note.updatedAt)}</span>
                          <span className="uppercase tracking-wider px-1 border border-vintage-border/40 rounded bg-[#FBF9F4]">
                            {note.folder}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Note Editor Column */}
            {/* Show on desktop, or on mobile if mobileView is "editor" */}
            <div
              className={`flex-1 flex flex-col h-full ${
                mobileView === "list" ? "hidden md:flex" : "flex"
              }`}
            >
              {/* Mobile Back Button */}
              {mobileView === "editor" && (
                <div className="p-3 border-b border-vintage-border flex md:hidden items-center bg-cream select-none shrink-0">
                  <button
                    onClick={() => setMobileView("list")}
                    className="flex items-center gap-2 text-xs font-semibold text-vintage-muted hover:text-ink"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to list</span>
                  </button>
                </div>
              )}

              <MarkdownEditor
                note={activeNote}
                onUpdateNote={updateNote}
                onDebouncedUpdateNote={debouncedUpdateNote}
                onDeleteNote={async (id) => {
                  if (confirm("Are you sure you want to delete this note?")) {
                    await deleteNote(id);
                    setActiveNoteId(null);
                    setMobileView("list");
                  }
                }}
                onAddNote={handleCreateNewNote}
              />
            </div>

          </div>
        )}
      </main>

      {/* Global Command Palette */}
      <CommandPalette
        todos={todos}
        notes={notes}
        onSelectTodo={handleSelectTodoFromPalette}
        onSelectNote={handleSelectNoteFromPalette}
      />
    </div>
  );
}
