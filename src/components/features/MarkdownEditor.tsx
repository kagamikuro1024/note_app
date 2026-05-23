"use client";

import React, { useState, useEffect } from "react";
import { Pin, Folder, Tag, Save, Eye, Edit3, Trash2 } from "lucide-react";
import { Note } from "../../types";
import { Button } from "../atoms/Button";
import { Input } from "../atoms/Input";

interface MarkdownEditorProps {
  note: Note | null;
  onUpdateNote: (id: string, updates: Partial<Note>) => Promise<any>;
  onDebouncedUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => Promise<any>;
  onAddNote: () => Promise<Note>;
}

// A robust custom markdown parser to convert MD text into safe React components
function MarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return <p className="italic text-vintage-muted/50 font-mono text-sm">Write something to see the typewriter output...</p>;
  }

  const lines = content.split("\n");
  let inCodeBlock = false;
  let codeContent: string[] = [];
  const renderedElements: React.JSX.Element[] = [];

  // Parse inline elements (bold, italic, code) using regex
  const parseInline = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let currentIdx = 0;
    
    // Regex for bold (**text**), italic (*text*), inline code (`text`)
    const inlineRegex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
    let match;

    while ((match = inlineRegex.exec(text)) !== null) {
      const matchIdx = match.index;
      
      // Add preceding plain text
      if (matchIdx > currentIdx) {
        parts.push(text.substring(currentIdx, matchIdx));
      }

      if (match[0].startsWith("**")) {
        parts.push(<strong key={matchIdx} className="font-bold">{match[2]}</strong>);
      } else if (match[0].startsWith("*")) {
        parts.push(<em key={matchIdx} className="italic">{match[3]}</em>);
      } else if (match[0].startsWith("`")) {
        parts.push(
          <code key={matchIdx} className="bg-sepia px-1 py-0.5 rounded text-xs font-mono text-terracotta border border-vintage-border/30">
            {match[4]}
          </code>
        );
      }
      
      currentIdx = inlineRegex.lastIndex;
    }

    if (currentIdx < text.length) {
      parts.push(text.substring(currentIdx));
    }

    return parts.length > 0 ? parts : [text];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code block toggle
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        // Close code block
        inCodeBlock = false;
        renderedElements.push(
          <pre key={`code-${i}`} className="bg-sepia text-ink border border-vintage-border/70 p-3 rounded font-mono text-xs overflow-x-auto my-3 leading-relaxed shadow-inner">
            <code>{codeContent.join("\n")}</code>
          </pre>
        );
        codeContent = [];
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent.push(line);
      continue;
    }

    // Headers
    if (line.startsWith("# ")) {
      renderedElements.push(
        <h1 key={i} className="font-serif text-2xl font-bold border-b border-vintage-border/40 pb-1 mt-5 mb-2 text-ink">
          {parseInline(line.substring(2))}
        </h1>
      );
      continue;
    }
    if (line.startsWith("## ")) {
      renderedElements.push(
        <h2 key={i} className="font-serif text-xl font-semibold mt-4 mb-2 text-ink">
          {parseInline(line.substring(3))}
        </h2>
      );
      continue;
    }
    if (line.startsWith("### ")) {
      renderedElements.push(
        <h3 key={i} className="font-serif text-lg font-semibold mt-3 mb-1.5 text-ink">
          {parseInline(line.substring(4))}
        </h3>
      );
      continue;
    }

    // Blockquotes
    if (line.startsWith("> ")) {
      renderedElements.push(
        <blockquote key={i} className="border-l-4 border-terracotta bg-sepia/40 pl-3 py-1.5 my-3 italic text-vintage-muted rounded-r font-mono text-xs">
          {parseInline(line.substring(2))}
        </blockquote>
      );
      continue;
    }

    // List items
    if (line.startsWith("- ") || line.startsWith("* ")) {
      renderedElements.push(
        <li key={i} className="list-disc list-inside ml-4 my-1 text-sm font-mono leading-relaxed">
          {parseInline(line.substring(2))}
        </li>
      );
      continue;
    }

    // Paragraph
    if (line.trim() === "") {
      renderedElements.push(<div key={i} className="h-2" />);
    } else {
      renderedElements.push(
        <p key={i} className="text-sm font-mono leading-relaxed my-1.5 text-ink">
          {parseInline(line)}
        </p>
      );
    }
  }

  return <div className="space-y-1">{renderedElements}</div>;
}

export function MarkdownEditor({
  note,
  onUpdateNote,
  onDebouncedUpdateNote,
  onDeleteNote,
  onAddNote,
}: MarkdownEditorProps) {
  // Local active editing states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [folder, setFolder] = useState("");
  const [tagsString, setTagsString] = useState("");
  const [isPinned, setIsPinned] = useState(false);

  // Tab View for small/medium screen editor vs preview
  const [viewMode, setViewMode] = useState<"edit" | "preview" | "split">("split");

  // Load selected note details
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setFolder(note.folder);
      setTagsString(note.tags.join(", "));
      setIsPinned(note.isPinned);
    } else {
      setTitle("");
      setContent("");
      setFolder("");
      setTagsString("");
      setIsPinned(false);
    }
  }, [note]);

  // Adjust layout modes dynamically on window resizing
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setViewMode("edit");
      } else {
        setViewMode("split");
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-background text-center font-mono">
        <div className="border border-dashed border-vintage-border p-8 bg-cream/50 rounded shadow-md max-w-sm">
          <p className="font-semibold text-vintage-muted">No notebook selected.</p>
          <p className="text-xs text-vintage-muted/60 mt-1 mb-4">
            Select a journal file from the sidebar or type a new card.
          </p>
          <Button onClick={onAddNote} variant="terracotta" size="sm">
            Draft New Note
          </Button>
        </div>
      </div>
    );
  }

  // Handle live inputs (triggers debounced writes to Dexie)
  const handleContentChange = (val: string) => {
    setContent(val);
    onDebouncedUpdateNote(note.id, { content: val });
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    onDebouncedUpdateNote(note.id, { title: val.trim() });
  };

  const handleFolderChange = (val: string) => {
    setFolder(val);
    onDebouncedUpdateNote(note.id, { folder: val.trim() || "General" });
  };

  const handleTagsChange = (val: string) => {
    setTagsString(val);
    const tags = val
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    onDebouncedUpdateNote(note.id, { tags });
  };

  const handleTogglePin = () => {
    const nextPin = !isPinned;
    setIsPinned(nextPin);
    onUpdateNote(note.id, { isPinned: nextPin }); // Save directly
  };

  return (
    <div className="flex-1 flex flex-col bg-background font-mono overflow-hidden">
      {/* Editor Menu Toolbar */}
      <div className="p-4 border-b border-vintage-border flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-cream/40 select-none">
        <div className="flex-1 flex flex-wrap items-center gap-3">
          {/* Note Title Input */}
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Document title..."
            className="flex-1 min-w-[200px] text-lg font-serif font-bold text-ink bg-transparent outline-none placeholder:text-vintage-muted/40"
          />

          {/* Pin Button */}
          <button
            onClick={handleTogglePin}
            title={isPinned ? "Unpin Note" : "Pin Note"}
            className={`p-1.5 border rounded transition-all ${
              isPinned
                ? "bg-amber/20 border-amber text-amber"
                : "border-vintage-border text-vintage-muted hover:text-ink hover:border-vintage-border"
            }`}
          >
            <Pin className={`h-4 w-4 ${isPinned ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Tab View Selection buttons */}
        <div className="flex items-center gap-2">
          {/* Mobile view controls */}
          <div className="flex items-center border border-vintage-border/70 rounded p-0.5 bg-cream/80">
            <button
              onClick={() => setViewMode("edit")}
              className={`p-1 rounded text-xs flex items-center gap-1 ${
                viewMode === "edit" ? "bg-sepia text-terracotta" : "text-vintage-muted"
              }`}
            >
              <Edit3 className="h-3 w-3" />
              <span className="hidden sm:inline">Editor</span>
            </button>
            <button
              onClick={() => setViewMode("preview")}
              className={`p-1 rounded text-xs flex items-center gap-1 ${
                viewMode === "preview" ? "bg-sepia text-terracotta" : "text-vintage-muted"
              }`}
            >
              <Eye className="h-3 w-3" />
              <span className="hidden sm:inline">Preview</span>
            </button>
            <button
              onClick={() => setViewMode("split")}
              className={`hidden lg:flex p-1 rounded text-xs items-center gap-1 ${
                viewMode === "split" ? "bg-sepia text-terracotta" : "text-vintage-muted"
              }`}
            >
              <span>Split</span>
            </button>
          </div>

          {/* Delete Action */}
          <button
            onClick={() => onDeleteNote(note.id)}
            title="Delete Document"
            className="p-1.5 border border-vintage-border text-vintage-muted/60 hover:text-terracotta hover:bg-terracotta/10 hover:border-terracotta/40 rounded transition-all"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Metadata Editing Drawer */}
      <div className="px-4 py-2 border-b border-vintage-border bg-sepia/20 flex flex-wrap gap-4 text-xs select-none">
        <div className="flex items-center gap-1.5">
          <Folder className="h-3.5 w-3.5 text-vintage-muted/50" />
          <span className="text-vintage-muted">Folder:</span>
          <input
            type="text"
            value={folder}
            onChange={(e) => handleFolderChange(e.target.value)}
            placeholder="General"
            className="bg-transparent text-ink border-b border-transparent hover:border-vintage-border/50 focus:border-terracotta font-semibold outline-none py-0.5"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-vintage-muted/50" />
          <span className="text-vintage-muted">Tags:</span>
          <input
            type="text"
            value={tagsString}
            onChange={(e) => handleTagsChange(e.target.value)}
            placeholder="comma, separated"
            className="bg-transparent text-ink border-b border-transparent hover:border-vintage-border/50 focus:border-terracotta font-semibold outline-none py-0.5 w-44"
          />
        </div>

        <div className="ml-auto text-[10px] text-vintage-muted/60 flex items-center gap-1.5">
          <Save className="h-3 w-3 text-sage" />
          <span>Auto-saving (500ms delay)</span>
        </div>
      </div>

      {/* Dual Pane Layout (Editor & Preview) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor Pane */}
        {(viewMode === "edit" || viewMode === "split") && (
          <div className="flex-1 h-full border-r border-vintage-border/40">
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start drafting details... # Heading, - list, **bold**, `code`"
              className="w-full h-full p-6 bg-cream/15 text-ink font-mono text-sm leading-relaxed outline-none resize-none focus:bg-cream/25 transition-colors placeholder:text-vintage-muted/30"
            />
          </div>
        )}

        {/* Preview Pane */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div className="flex-1 h-full p-6 overflow-y-auto bg-cream/10 select-text selection:bg-amber selection:text-ink">
            <div className="max-w-2xl prose prose-sm dark:prose-invert">
              <MarkdownPreview content={content} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
