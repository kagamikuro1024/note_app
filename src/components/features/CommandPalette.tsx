"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, FileText, CheckCircle, Clock, Tag } from "lucide-react";
import { Todo, Note } from "../../types";
import { performGlobalSearch, SearchResult } from "../../utils/helpers";

interface CommandPaletteProps {
  todos: Todo[];
  notes: Note[];
  onSelectTodo: (todo: Todo) => void;
  onSelectNote: (note: Note) => void;
}

export function CommandPalette({
  todos,
  notes,
  onSelectTodo,
  onSelectNote,
}: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Global Ctrl+K trigger and Escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Update search results when query changes
  useEffect(() => {
    const matched = performGlobalSearch(todos, notes, query);
    setResults(matched);
    setSelectedIndex(0);
  }, [query, todos, notes]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery("");
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Keyboard navigation through results
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  // Scroll active item into view
  useEffect(() => {
    if (resultsContainerRef.current) {
      const container = resultsContainerRef.current;
      const activeItem = container.children[selectedIndex] as HTMLElement;
      if (activeItem) {
        const containerTop = container.scrollTop;
        const containerBottom = containerTop + container.clientHeight;
        const elemTop = activeItem.offsetTop;
        const elemBottom = elemTop + activeItem.clientHeight;

        if (elemTop < containerTop) {
          container.scrollTop = elemTop;
        } else if (elemBottom > containerBottom) {
          container.scrollTop = elemBottom - container.clientHeight;
        }
      }
    }
  }, [selectedIndex]);

  const handleSelect = (result: SearchResult) => {
    if (result.type === "todo") {
      onSelectTodo(result.original as Todo);
    } else {
      onSelectNote(result.original as Note);
    }
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-[#1A1A18]/40 backdrop-blur-md dark:bg-black/60"
          />

          {/* Floating Command Box */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="relative w-full max-w-xl overflow-hidden border border-vintage-border bg-cream text-ink shadow-[0_10px_30px_rgba(0,0,0,0.15)] dark:bg-cream dark:text-ink md:rounded-lg"
          >
            {/* Vintage Journal Header Accent */}
            <div className="h-1.5 w-full bg-gradient-to-r from-terracotta via-amber to-sage" />

            {/* Input Bar */}
            <div className="flex items-center border-b border-vintage-border px-4 py-3">
              <Search className="mr-3 h-5 w-5 text-vintage-muted" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Type to search todos or notes... (Esc to close)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent font-mono text-base outline-none placeholder:text-vintage-muted/50"
              />
              <span className="rounded border border-vintage-border px-1.5 py-0.5 text-xs text-vintage-muted/60 font-sans shadow-sm select-none">
                ESC
              </span>
            </div>

            {/* Results */}
            <div className="max-h-[350px] overflow-y-auto p-2" ref={resultsContainerRef}>
              {results.length > 0 ? (
                results.map((result, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <div
                      key={result.id}
                      onClick={() => handleSelect(result)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`flex items-start gap-3 cursor-pointer rounded px-3 py-2.5 transition-colors font-mono select-none ${
                        isSelected
                          ? "bg-sepia text-vintage-accent border border-vintage-accent/20"
                          : "border border-transparent"
                      }`}
                    >
                      <div className="mt-0.5">
                        {result.type === "todo" ? (
                          <CheckCircle className="h-4.5 w-4.5 text-sage" />
                        ) : (
                          <FileText className="h-4.5 w-4.5 text-vintage-accent" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm font-semibold truncate ${isSelected ? "text-terracotta" : "text-ink"}`}>
                            {result.title}
                          </p>
                          <span className="text-[10px] uppercase tracking-wider font-sans border border-vintage-border/50 px-1 rounded bg-[#FBF9F4] text-vintage-muted">
                            {result.type}
                          </span>
                        </div>
                        {result.subtitle && (
                          <p className="text-xs text-vintage-muted truncate mt-0.5">
                            {result.subtitle}
                          </p>
                        )}
                        {result.tags && result.tags.length > 0 && (
                          <div className="flex gap-1.5 mt-1.5 flex-wrap">
                            {result.tags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center text-[10px] text-vintage-muted font-sans"
                              >
                                <Tag className="h-2.5 w-2.5 mr-0.5 text-vintage-muted/50" />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : query.trim() ? (
                <div className="py-8 text-center text-sm text-vintage-muted font-mono">
                  No matching files or tasks found.
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-vintage-muted font-mono leading-relaxed px-4">
                  <p className="font-semibold text-terracotta/80 mb-2">Vintage Desk Console</p>
                  <p>Start typing to run a client-side fuzzy search across your records.</p>
                  <div className="flex justify-center gap-6 mt-4 text-[10px] text-vintage-muted/70">
                    <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> Overdue alerts</span>
                    <span className="flex items-center"><Tag className="h-3 w-3 mr-1" /> Dynamic Tag indexing</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
