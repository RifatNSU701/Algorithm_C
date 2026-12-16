# AGENTS.md — CSE246 AlgoStudio Engineering & Design Rules

This document enforces the permanent architectural, visual, and coding standards for **CSE246 AlgoStudio**, a warm, student-friendly interactive study studio for the university Algorithms (CSE246) final exam course.

---

## 1. Visual Design System (Warm Academic Palette)

- **Base Canvas & Surfaces:**
  - Page Background: warm ivory `#FBF8F3`
  - Surface Cards: pure white `#FFFFFF`
  - Subtle Panels / Secondary Headers: warm sand `#F7F3EB` / warm parchment `#F5EFE6`
  - Hairline Borders: `1px solid #E7DEC8` (warm parchment)
  - Primary Ink: `#29211B` (deep espresso); Muted Ink: `#6B5B4E` (muted cocoa)
- **Module Color-Coding (consistent across Sidebar dots/strips, Dashboard cards, and Topic banners):**
  - **Module 1 (Graphs — Rep & MST):** Golden Amber — Accent `#D97706`, Header Tint `#FEF3C7`, Border `#F59E0B`
  - **Module 2 (Graphs — Shortest Paths):** Warm Orange — Accent `#EA580C`, Header Tint `#FFEDD5`, Border `#FB923C`
  - **Module 3 (Backtracking & Branch & Bound):** Light Brown / Caramel — Accent `#9A5B25`, Header Tint `#F5E9DC`, Border `#C89B6E`
  - **Module 4 (String Matching & Complexity):** Warm Terracotta / Ochre — Accent `#B45309`, Header Tint `#FDE8D7`, Border `#D97742`
  - **Exam Prep Hub (C++ Drills & Cheat Sheet):** Rich Espresso & Gold — Accent `#78350F`, Header Tint `#FEF0C7`, Border `#D97706`
- **Inside-Topic Section Color-Coding:**
  - **Golden (`#FEF3C7` / `#D97706`):** "Big Idea in Simple Words" & "Exam Tip / Must-Remember Rule" callout boxes, plus active step banner left accent
  - **Warm Orange (`#FFEDD5` / `#EA580C`):** Interactive Simulation controls, Play button, and Watch & Learn active tab
  - **Light Brown (`#F5E9DC` / `#9A5B25`):** Easy Pseudocode & Explained C++ Code section, plus Simple Guide & Dry Run active tab
  - **Warm Sand (`#F7F3EB` / `#A16207`):** Step-by-Step Hand Trace Dry Run & Exam Questions & Answers section
- **Typography:**
  - UI & Prose: clean sans-serif (`Inter` via `next/font/google`)
  - Code, Pseudocode, Arrays, Matrices & Complexity Tables: crisp monospace (`JetBrains Mono` via `next/font/google`)
- **Strict Visual Constraints:**
  - Strictly **NO** dark mode neon themes.
  - Strictly **NO** glowing drop shadows or neon blurs.
  - Strictly **NO** harsh decorative gradients.
  - Strictly **NO** AI-style filler banners or marketing hype.
  - Keep surfaces matte, warm, high-contrast, and student-friendly.
- **Semantic Algorithm State Palette (MUST be consistent across every visualizer):**
  - **Unvisited / Idle:** `#F1F5F9` fill, `#475569` border
  - **Active / Current Node or Pointer:** `#FEF3C7` fill, `#D97706` border (amber)
  - **Relaxed / Frontier / Candidate:** `#DBEAFE` fill, `#2563EB` border (blue)
  - **Settled / MST / Match / Valid Solution:** `#DCFCE7` fill, `#16A34A` border (green)
  - **Conflict / Mismatch / Pruned / Negative Cycle:** `#FEE2E2` fill, `#DC2626` border (red)

---

## 2. Simulation Architecture (Pure Snapshot Pattern)

- Every algorithm visualizer **MUST** compute a deterministic `SimulationStep<TState>[]` array up front from the input parameters.
- Never mutate visualization state incrementally during UI playback; playback only updates `currentStepIndex` into the precomputed snapshot array.
- Required step interface (`src/types/simulation.ts`):
  ```ts
  export interface SimulationStep<TState> {
    stepIndex: number;
    title: string;
    explanation: string;
    activePseudocodeLines: number[];
    activeCodeLines?: number[];
    state: TState;
  }
  ```
- Every `SimulationStep` snapshot must be immutable/self-contained so **Reset**, **Back**, **Play/Pause**, **Next**, **Speed Control (`0.5x`, `1x`, `1.5x`, `2.5x`)**, and **Timeline Scrubbing** operate instantaneously with zero desynchronization.
- Build deterministic, crisp SVG/DOM visualizers with Tailwind CSS transitions instead of heavy charting or animation libraries so animations never glitch during scrubbing.

---

## 3. Code & Architecture Standards

- **Exam-Ready C++ Implementations:**
  - All C++ implementations must be clean, concise, exam-ready, **comment-free** C++ using standard STL (`vector`, `priority_queue`, `string`, `algorithm`) without bloated boilerplate or unnecessary classes, so students can easily trace and write them on paper.
  - Line numbers in C++ snippets and pseudocode must align cleanly with `activeCodeLines` and `activePseudocodeLines` (1-indexed line numbers).
- **Modular TypeScript Layout:**
  - `src/types/` — shared TypeScript types (`simulation.ts`, `syllabus.ts`, `study.ts`).
  - `src/lib/` — shared warm module theme & color-coding helpers (`moduleTheme.ts`).
  - `src/algorithms/<topic>.ts` — pure deterministic `SimulationStep<TState>[]` generators, pseudocode lines, and exam-ready C++ source strings.
  - `src/components/visualizers/<Topic>Visualizer.tsx` — deterministic SVG/DOM canvas + input controls + state inspector rendering.
  - `src/data/<module>.ts` — theory breakdowns, complexity comparisons, worked dry-run hand-trace tables, and sample exam Q&As.
  - `src/components/layout/` — `AppShell.tsx` persistent collapsible syllabus sidebar and study-progress tracking.
  - `src/components/engine/` — `SimulationShell.tsx` reusable playback, timeline scrubber, synchronized code/pseudocode panel, and narration banner.
  - `src/components/study/` — `TopicTabs.tsx` tabbed workspace and `TopicHeaderBanner.tsx` color-coded module header.
- **Navigation Integrity:**
  - All syllabus routes in `src/data/syllabus.ts` must resolve to valid App Router pages (`page.tsx`) with zero 404s.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
