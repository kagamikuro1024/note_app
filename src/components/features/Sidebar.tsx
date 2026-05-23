"use client";

import React, { useRef } from "react";
import { useTheme } from "../providers/ThemeProvider";
import { exportBackup, importBackup } from "../../db/db";
import {
  ListTodo,
  FileText,
  Download,
  Upload,
  Sun,
  Moon,
  Folder,
  Command,
  BookOpen,
} from "lucide-react";
import { Button } from "../atoms/Button";

interface SidebarProps {
  currentTab: "todos" | "notes";
  onTabChange: (tab: "todos" | "notes") => void;
  noteFolders: string[];
  selectedFolder: string | null;
  onSelectFolder: (folder: string | null) => void;
}

export function Sidebar({
  currentTab,
  onTabChange,
  noteFolders,
  selectedFolder,
  onSelectFolder,
}: SidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle manual backup trigger
  const handleExport = async () => {
    try {
      const dataStr = await exportBackup();
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
      const exportFileDefaultName = `desk_backup_${new Date()
        .toISOString()
        .split("T")[0]}.json`;

      const linkElement = document.createElement("a");
      linkElement.setAttribute("href", dataUri);
      linkElement.setAttribute("download", exportFileDefaultName);
      linkElement.click();
    } catch (error) {
      alert("Failed to export backup: " + error);
    }
  };

  // Handle importing a backup JSON file
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      const result = await importBackup(text);
      if (result.success) {
        alert("Backup imported successfully! Reloading data...");
        window.location.reload();
      } else {
        alert("Import failed: " + result.error);
      }
    };
    reader.readAsText(file);
    // Reset file input value
    event.target.value = "";
  };

  return (
    <aside className="w-full md:w-64 flex flex-col border-b md:border-b-0 md:border-r border-vintage-border bg-cream text-ink font-mono shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-vintage-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-6 w-6 text-terracotta" />
          <h1 className="font-serif text-lg font-bold tracking-tight text-ink">
            The Desk
          </h1>
        </div>
        
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={theme === "light" ? "Switch to Ink Dark Mode" : "Switch to Sepia Light Mode"}
          className="p-1.5 border border-vintage-border/70 hover:border-vintage-accent rounded bg-cream hover:bg-sepia transition-colors text-vintage-muted hover:text-vintage-accent"
        >
          {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>

      {/* Main Tab Navigation */}
      <div className="p-4 flex flex-col gap-1 border-b border-vintage-border">
        <button
          onClick={() => onTabChange("todos")}
          className={`flex items-center justify-between w-full px-4 py-2.5 text-sm font-semibold rounded transition-colors ${
            currentTab === "todos"
              ? "bg-sepia text-terracotta border border-vintage-border/80 shadow-sm"
              : "text-vintage-muted hover:bg-sepia/50 border border-transparent"
          }`}
        >
          <div className="flex items-center gap-3">
            <ListTodo className="h-4.5 w-4.5" />
            <span>Tasks Journal</span>
          </div>
        </button>

        <button
          onClick={() => onTabChange("notes")}
          className={`flex items-center justify-between w-full px-4 py-2.5 text-sm font-semibold rounded transition-colors ${
            currentTab === "notes"
              ? "bg-sepia text-terracotta border border-vintage-border/80 shadow-sm"
              : "text-vintage-muted hover:bg-sepia/50 border border-transparent"
          }`}
        >
          <div className="flex items-center gap-3">
            <FileText className="h-4.5 w-4.5" />
            <span>Notebooks</span>
          </div>
        </button>
      </div>

      {/* Conditional Sub-navigation */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {currentTab === "notes" && (
          <div className="flex flex-col gap-1.5">
            <span className="px-2 text-[10px] uppercase font-bold tracking-wider text-vintage-muted/70">
              Folders
            </span>
            
            <button
              onClick={() => onSelectFolder(null)}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded text-left ${
                selectedFolder === null
                  ? "bg-sepia/60 text-ink font-semibold"
                  : "text-vintage-muted hover:text-ink"
              }`}
            >
              <Folder className="h-3.5 w-3.5" />
              <span>All Notes</span>
            </button>

            {noteFolders.map((folder) => (
              <button
                key={folder}
                onClick={() => onSelectFolder(folder)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded text-left ${
                  selectedFolder === folder
                    ? "bg-sepia/60 text-ink font-semibold"
                    : "text-vintage-muted hover:text-ink"
                }`}
              >
                <Folder className="h-3.5 w-3.5 text-vintage-muted/50" />
                <span className="truncate">{folder}</span>
              </button>
            ))}
          </div>
        )}

        {/* Command instructions */}
        <div className="mt-auto rounded border border-dashed border-vintage-border/80 p-3 bg-sepia/20">
          <div className="flex items-center gap-2 text-[10px] text-vintage-muted">
            <Command className="h-3 w-3 shrink-0 text-terracotta" />
            <span>Press <kbd className="font-semibold bg-sepia px-1 border border-vintage-border/50 rounded">Ctrl+K</kbd> to search everything</span>
          </div>
        </div>
      </div>

      {/* Backup and Import System */}
      <div className="p-4 border-t border-vintage-border flex flex-col gap-2">
        <input
          type="file"
          accept=".json"
          ref={fileInputRef}
          onChange={handleImportFile}
          className="hidden"
        />

        <Button
          onClick={handleExport}
          variant="secondary"
          size="sm"
          className="w-full text-xs justify-start gap-2 border border-vintage-border/40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export Backup</span>
        </Button>

        <Button
          onClick={handleImportClick}
          variant="secondary"
          size="sm"
          className="w-full text-xs justify-start gap-2 border border-vintage-border/40"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Import Backup</span>
        </Button>
      </div>
    </aside>
  );
}
