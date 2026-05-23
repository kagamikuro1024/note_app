import { Todo, Note } from "../types";

/**
 * Perform a simple scoring fuzzy search on a string against a query.
 * Returns a score; higher is better. 0 means no match.
 */
export function searchScore(text: string, query: string): number {
  const normalizedText = text.toLowerCase();
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) return 1; // Return base match if query is empty
  if (normalizedText === normalizedQuery) return 100;
  if (normalizedText.startsWith(normalizedQuery)) return 80;
  
  // Substring index scoring
  const index = normalizedText.indexOf(normalizedQuery);
  if (index !== -1) {
    // Score based on how early the query appears in the text
    return Math.max(10, 50 - index);
  }

  // Split query and search for individual words
  const words = normalizedQuery.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;
  
  let matchCount = 0;
  for (const word of words) {
    if (normalizedText.includes(word)) {
      matchCount++;
    }
  }

  if (matchCount === words.length) {
    return 20; // All words match but not contiguous
  }
  if (matchCount > 0) {
    return 5 + matchCount; // Partial words match
  }

  return 0; // No match
}

export interface SearchResult {
  type: "todo" | "note";
  id: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  score: number;
  original: Todo | Note;
}

/**
 * Searches across all todos and notes and returns ranked results.
 */
export function performGlobalSearch(
  todos: Todo[],
  notes: Note[],
  query: string
): SearchResult[] {
  if (!query.trim()) return [];

  const results: SearchResult[] = [];

  // Search todos
  for (const todo of todos) {
    let score = 0;
    
    // Check title
    const titleScore = searchScore(todo.title, query);
    if (titleScore > score) score = titleScore;
    
    // Check tags
    for (const tag of todo.tags) {
      const tagScore = searchScore(tag, query) * 1.2; // slight boost for exact tag match
      if (tagScore > score) score = tagScore;
    }

    if (score > 0) {
      results.push({
        type: "todo",
        id: todo.id,
        title: todo.title,
        subtitle: `Priority: ${todo.priority} | Due: ${formatDueDateLabel(todo.dueDate)}`,
        tags: todo.tags,
        score,
        original: todo,
      });
    }
  }

  // Search notes
  for (const note of notes) {
    let score = 0;

    // Check title
    const titleScore = searchScore(note.title, query) * 1.1; // notes get slight boost on title
    if (titleScore > score) score = titleScore;

    // Check content
    const contentScore = searchScore(note.content, query) * 0.5; // content match counts but less
    if (contentScore > score) score = contentScore;

    // Check tags
    for (const tag of note.tags) {
      const tagScore = searchScore(tag, query) * 1.2;
      if (tagScore > score) score = tagScore;
    }

    if (score > 0) {
      results.push({
        type: "note",
        id: note.id,
        title: note.title,
        subtitle: `Folder: ${note.folder} | ${note.content.substring(0, 40)}${note.content.length > 40 ? "..." : ""}`,
        tags: note.tags,
        score,
        original: note,
      });
    }
  }

  // Sort by score descending
  return results.sort((a, b) => b.score - a.score);
}

/**
 * Elegant vintage date formatter (e.g., "May 24, 2026" or special relative tokens)
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Returns clean relative string for todo deadline
 */
export function formatDueDateLabel(isoString: string): string {
  if (!isoString) return "No deadline";
  
  const d = new Date(isoString);
  const today = new Date();
  
  // Set time components to 0 for date-only comparison
  const dZero = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  
  const diffDays = Math.round((dZero - todayZero) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday (Overdue)";
  if (diffDays < -1) return `${Math.abs(diffDays)} days ago (Overdue)`;
  
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: today.getFullYear() !== d.getFullYear() ? "numeric" : undefined,
  });
}

/**
 * Check if a date is overdue
 */
export function isDueDateOverdue(isoString: string): boolean {
  if (!isoString) return false;
  const d = new Date(isoString);
  const now = new Date();
  // Clear time for today comparison
  const dZero = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return dZero < todayZero;
}
