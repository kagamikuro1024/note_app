# UI/UX, DESIGN SYSTEM & ANIMATION SPECIFICATION

You are an expert Frontend Developer and UI/UX Designer. You are tasked with designing a highly polished, aesthetic, and professional "Vintage" themed interface for a Todo + Note web application. The design must feel nostalgic yet premium, clean, and packed with micro-interactions.

## 1. Visual Identity (Vintage Professional Aesthetic)
The theme is inspired by mid-century typewriters, premium analog journals, and warm retro color palettes. 

### Color Palette (Tailwind Classes)
- **Background (The Journal):** Soft cream/sepia (`bg-[#F4F1EA]` or `bg-[#FBF9F4]`). Dark mode variant: Deep charcoal/warm ink (`bg-[#1A1A18]`).
- **Text (The Ink):** Deep charcoal/espresso (`text-[#2B2A27]`) for high contrast. Muted text (`text-[#706E64]`).
- **Accents (The Stamps):** 
  - Muted Red/Terracotta (`#C2593F`) for high priority/alerts.
  - Sage Green (`#607A66`) for completed/success.
  - Mustard/Amber (`#D9A05B`) for highlights.
- **Borders:** Thin, elegant, ink-like borders (`border-[#D3CFC9]`).

### Typography & Layout
- **Headings:** Serif font (e.g., Playfair Display or Georgia) to give an editor/journal feel.
- **Body & Code:** Monospace font (e.g., JetBrains Mono or Courier Prime) to simulate typewriter aesthetics.
- **Layout:** Minimalist, high whitespace, paper-like card containers with subtle, soft shadows (`shadow-[0_4px_20px_rgba(0,0,0,0.05)]`).

## 2. Animation & Interaction Guide (Framer Motion)
Every action must feel tactile and organic, not mechanical. Use `framer-motion` for transitions.

### Key Micro-interactions
- **Todo Checkbox:** When clicked, the checkmark should draw itself using SVG path animation. The text should have a strike-through line that animates from left to right (`originX: 0`).
- **List Reordering:** Drag-and-drop sorting for todos using Framer Motion's `<Reorder.Group>` with smooth layout transitions.
- **Note Cards Hover:** Subtle lift effect (`y: -4`), shifting shadow intensity, and a slight warm overlay appearance.
- **Page Transitions:** Staggered fade-in and slide-up for list items so they appear to be "typed" or "stamped" onto the screen sequentially.

### Specific Animation Presets (Framer Motion Config)
- Use "bouncy" but professional springs for UI elements: `type: "spring", stiffness: 300, damping: 25`.
- For page switching, use a clean fade-out/fade-in layout animation to avoid jarring layout shifts.

## 3. Component UI Requirements
- **The Typewriter Command Palette:** A floating modal (`Ctrl+K`) that blurs the background (`backdrop-blur-md`) and drops down smoothly from the top with a vintage search bar input.
- **The Desk Dashboard:** A 3-column layout (Sidebar navigation / Main interactive list / Contextual preview panel) that collapses elegantly on smaller viewports.