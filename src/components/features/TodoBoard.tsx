"use client";

import React, { useState } from "react";
import { Reorder, AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2, Calendar, AlertTriangle, Tag, ListFilter, ArrowUpDown } from "lucide-react";
import { Todo, Priority } from "../../types";
import { Checkbox } from "../atoms/Checkbox";
import { Button } from "../atoms/Button";
import { Input } from "../atoms/Input";
import { Select } from "../atoms/Select";
import { formatDueDateLabel, isDueDateOverdue } from "../../utils/helpers";

interface TodoBoardProps {
  todos: Todo[];
  onAddTodo: (title: string, dueDate: string, priority: Priority, tags: string[]) => Promise<any>;
  onUpdateTodo: (id: string, updates: Partial<Todo>) => Promise<any>;
  onToggleTodo: (id: string) => Promise<any>;
  onDeleteTodo: (id: string) => Promise<any>;
}

type FilterType = "all" | "active" | "completed" | "today" | "overdue";
type SortType = "custom" | "deadline" | "priority";

export function TodoBoard({
  todos,
  onAddTodo,
  onUpdateTodo,
  onToggleTodo,
  onDeleteTodo,
}: TodoBoardProps) {
  // Local Form State
  const [newTitle, setNewTitle] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("medium");
  const [newTagsString, setNewTagsString] = useState("");

  // Filters and Sorting State
  const [filter, setFilter] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<SortType>("custom");

  // Handle Form Submit
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Use today's date if no due date specified
    const finalDueDate = newDueDate || new Date().toISOString().split("T")[0];
    const tags = newTagsString
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    await onAddTodo(newTitle, finalDueDate, newPriority, tags);
    
    // Reset Form
    setNewTitle("");
    setNewDueDate("");
    setNewPriority("medium");
    setNewTagsString("");
  };

  // Filter Logic
  const filteredTodos = todos.filter((todo) => {
    if (filter === "completed") return todo.completed;
    if (filter === "active") return !todo.completed;
    
    if (filter === "today") {
      const todayStr = new Date().toISOString().split("T")[0];
      return todo.dueDate === todayStr;
    }
    
    if (filter === "overdue") {
      return !todo.completed && isDueDateOverdue(todo.dueDate);
    }
    
    return true; // "all"
  });

  // Sorting Logic
  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (sortBy === "deadline") {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }

    if (sortBy === "priority") {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }

    // "custom" - order by Dexie fetch (default, which is reverse createdAt or drag sorted)
    return 0; 
  });

  // Reorder list handler (reorder elements in Dexie via timestamp interpolation)
  const handleReorder = async (reorderedList: Todo[]) => {
    // Only allow drag-reordering if not sorted by metadata
    if (sortBy !== "custom" || filter !== "all") {
      alert("Drag-and-drop sorting is only supported in 'All' view with 'Custom' sorting.");
      return;
    }

    // Find the index of changed items
    for (let i = 0; i < reorderedList.length; i++) {
      const currentItem = reorderedList[i];
      const originalItem = todos[i];
      if (currentItem.id !== originalItem.id) {
        // Recalculate target timestamp to place it correctly in the Dexie query order
        let newTimestamp = Date.now();
        if (i === 0) {
          // Put at the very top: timestamp should be larger than the next element
          newTimestamp = reorderedList[1].createdAt + 60000;
        } else if (i === reorderedList.length - 1) {
          // Put at the very bottom: timestamp should be smaller than previous element
          newTimestamp = reorderedList[i - 1].createdAt - 60000;
        } else {
          // Put in the middle: interpolate
          newTimestamp = Math.round((reorderedList[i - 1].createdAt + reorderedList[i + 1].createdAt) / 2);
        }

        await onUpdateTodo(currentItem.id, { createdAt: newTimestamp });
        break; // Dexie query updates will trigger live refresh automatically
      }
    }
  };

  const priorityColors = {
    high: "bg-terracotta text-cream",
    medium: "bg-amber text-ink",
    low: "bg-sepia text-vintage-muted border border-vintage-border/50",
  };

  return (
    <div className="flex-1 flex flex-col p-6 bg-background font-mono overflow-y-auto">
      {/* Header Stamp info */}
      <div className="mb-6 pb-4 border-b border-vintage-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink">Tasks Journal</h2>
          <p className="text-xs text-vintage-muted mt-1">
            Write down, categorize, and execute your tasks with tactile focus.
          </p>
        </div>

        {/* Filters and Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Filter Toolbar */}
          <div className="flex items-center gap-1.5 border border-vintage-border/80 rounded px-2 py-1 bg-cream shadow-sm">
            <ListFilter className="h-3.5 w-3.5 text-vintage-muted" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as FilterType)}
              className="bg-transparent text-xs outline-none cursor-pointer text-ink font-semibold"
            >
              <option value="all">All Tasks</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="today">Today</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          {/* Sort Toolbar */}
          <div className="flex items-center gap-1.5 border border-vintage-border/80 rounded px-2 py-1 bg-cream shadow-sm">
            <ArrowUpDown className="h-3.5 w-3.5 text-vintage-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="bg-transparent text-xs outline-none cursor-pointer text-ink font-semibold"
            >
              <option value="custom">Custom Order</option>
              <option value="deadline">Deadline Asc</option>
              <option value="priority">Priority Desc</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Creation Form (Physical Card Feel) */}
      <form
        onSubmit={handleAddTask}
        className="mb-8 p-5 border border-vintage-border bg-cream/70 rounded shadow-md flex flex-col gap-4"
      >
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <Input
              placeholder="What task needs processing?"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="bg-cream/40"
              required
            />
          </div>

          <div className="w-full md:w-44">
            <Input
              type="date"
              label="Deadline"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="bg-cream/40"
            />
          </div>

          <div className="w-full md:w-36">
            <Select
              label="Priority"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as Priority)}
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
              ]}
              className="bg-cream/40"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-t border-vintage-border/30 pt-3">
          <div className="w-full md:w-1/2">
            <Input
              placeholder="Tags (comma separated, e.g. work, design)"
              value={newTagsString}
              onChange={(e) => setNewTagsString(e.target.value)}
              className="text-xs bg-cream/40 py-1"
            />
          </div>

          <Button type="submit" variant="terracotta" size="sm" className="w-full md:w-auto gap-2">
            <Plus className="h-4 w-4" />
            <span>Stamp Task</span>
          </Button>
        </div>
      </form>

      {/* Todo List Items */}
      <div className="flex-1 min-h-[200px]">
        {sortedTodos.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-vintage-border/60 rounded bg-cream/20">
            <p className="text-sm font-semibold text-vintage-muted">No items in this journal view.</p>
            <p className="text-xs text-vintage-muted/60 mt-1">Start writing a new task card above.</p>
          </div>
        ) : (
          /* Use Framer Motion Reorder Group for Drag and Drop */
          <Reorder.Group
            axis="y"
            values={sortedTodos}
            onReorder={handleReorder}
            className="flex flex-col gap-2"
          >
            <AnimatePresence initial={false}>
              {sortedTodos.map((todo) => {
                const overdue = !todo.completed && isDueDateOverdue(todo.dueDate);

                return (
                  <Reorder.Item
                    key={todo.id}
                    value={todo}
                    dragListener={sortBy === "custom" && filter === "all"}
                    className={`flex items-center justify-between p-3.5 border border-vintage-border bg-cream hover:bg-sepia/20 rounded shadow-sm transition-colors cursor-grab active:cursor-grabbing`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 350, damping: 28 }}
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      {/* Animated Checkbox */}
                      <Checkbox
                        checked={todo.completed}
                        onChange={() => onToggleTodo(todo.id)}
                        label={todo.title}
                      />
                    </div>

                    {/* Metadata & Actions */}
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      {/* Priority Tag */}
                      <span
                        className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                          priorityColors[todo.priority]
                        }`}
                      >
                        {todo.priority}
                      </span>

                      {/* Due Date Indicator */}
                      {todo.dueDate && (
                        <div
                          className={`flex items-center text-[10px] ${
                            overdue ? "text-terracotta font-bold" : "text-vintage-muted"
                          }`}
                        >
                          {overdue ? (
                            <AlertTriangle className="h-3.5 w-3.5 mr-1 text-terracotta shrink-0" />
                          ) : (
                            <Calendar className="h-3.5 w-3.5 mr-1 text-vintage-muted/50 shrink-0" />
                          )}
                          <span>{formatDueDateLabel(todo.dueDate)}</span>
                        </div>
                      )}

                      {/* Tags list */}
                      {todo.tags.length > 0 && (
                        <div className="hidden lg:flex gap-1">
                          {todo.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center text-[9px] text-vintage-muted border border-vintage-border/50 px-1 py-0.5 rounded bg-sepia/40"
                            >
                              <Tag className="h-2.5 w-2.5 mr-0.5 text-vintage-muted/50" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Delete Action */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTodo(todo.id);
                        }}
                        title="Delete Task"
                        className="p-1 text-vintage-muted/50 hover:text-terracotta hover:bg-terracotta/10 rounded transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </Reorder.Item>
                );
              })}
            </AnimatePresence>
          </Reorder.Group>
        )}
      </div>
    </div>
  );
}
