# SYSTEM ARCHITECTURE & TECHNICAL SPECIFICATION

You are an expert Software Engineer. You are tasked with scaffold and writing code for a Local-first Todo + Note web application. The application will be deployed on Vercel, targeting a single user, and must operate completely WITHOUT a dedicated backend/database server.

## 1. Technical Stack Constraints
- **Framework:** Next.js (App Router) or React (Vite) - preferred Next.js static export.
- **Language:** TypeScript (strict mode).
- **Styling:** Tailwind CSS.
- **State Management & Local Storage:** IndexedDB (via `idb` or `Dexie.js`) for notes/todos, and `localStorage` for simple settings (theme, view preference).

## 2. Local-First Data Architecture
Since there is no backend, all data operations must happen in the browser. You must design a robust database schema using IndexedDB to handle large text notes and thousands of todo items efficiently.

### Database Schema (Dexie.js / IndexedDB)
- **Stores:**
  - `todos`: id (uuid), title (string), completed (boolean), duedate (iso string), priority (low, medium, high), tags (array), createdAt (timestamp), updatedAt (timestamp).
  - `notes`: id (uuid), title (string), content (markdown string), tags (array), folder/category (string), isPinned (boolean), createdAt (timestamp), updatedAt (timestamp).
  - `history`: id, actionType (create/update/delete), entityType (todo/note), entityId, timestamp, snapshot (json).

### Sync & Backup Strategy (No-Backend)
- Implement an **Export/Import** feature: Serialize entire IndexedDB state into a single encrypted or raw `.json` file for manual backups.
- Implement an auto-save mechanism for notes (debounce input by 500ms before writing to IndexedDB).

## 3. Core Features & Business Logic
- **Todo Engine:** Support CRUD, filtering (Active, Completed, Overdue, Today), and sorting (by priority, by deadline).
- **Note Engine:** Full Markdown support. You must integrate a lightweight markdown parser/editor (like `react-markdown` or a simple contenteditable with markdown preview).
- **Global Search:** A unified command palette (like `Kbar` or custom `Ctrl+K`) that searches across both `todos` and `notes` instantly using a simple client-side fuzzy search.

## 4. Implementation Guidelines for AI
- Write clean, modular React hooks for data fetching (e.g., `useTodos()`, `useNotes()`).
- Ensure all components are strongly typed.
- Handle edge cases: Empty states, extremely long notes, and local storage quota full errors gracefully.