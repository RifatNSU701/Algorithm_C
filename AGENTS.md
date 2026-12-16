# AGENTS.md — CSE246 AlgoStudio Engineering & Design Rules

This document enforces the permanent architectural, visual, and coding standards for **CSE246 AlgoStudio**, an interactive academic web application for the university Algorithms (CSE246) final exam course.

---

## 1. Visual Design System (Light Matte Academic Studio)

- **Color Surfaces & Borders:**
  - Page Background: warm off-white `#FAF9F6`
  - Surface Cards: crisp white `#FFFFFF`
  - Subtle Panels / Secondary Headers: warm matte paper `#F3F2EE`
  - Hairline Borders: `1px solid #E2E0D8`
  - Primary Ink: `#18181B` (charcoal); Muted Ink: `#57534E` (warm slate)
- **Typography:**
  - UI & Prose: clean sans-serif (`Inter` or `Plus Jakarta Sans` via `next/font/google`)
  - Code, Pseudocode, Arrays, Matrices & Complexity Tables: crisp monospace (`JetBrains Mono` via `next/font/google`)
- **Strict Visual Constraints:**
  - Strictly **NO** dark mode neon themes.
  - Strictly **NO** glowing drop shadows or neon blurs.
  - Strictly **NO** decorative gradients.
  - Strictly **NO** AI-style filler banners, hype copy, or marketing badges.
  - Keep surfaces matte, crisp, high-contrast, and print-inspired (like a modern university textbook + workbench).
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
- Every `SimulationStep` snapshot must be immutable/self-contained so **Step Forward**, **Step Backward**, **Reset**, **Play/Pause**, **Speed Control (`0.5x`, `1x`, `1.5x`, `2.5x`)**, and **Timeline Scrubbing** operate instantaneously with zero desynchronization.
- Build deterministic, crisp SVG/DOM visualizers with Tailwind CSS transitions instead of heavy charting or animation libraries so animations never glitch during scrubbing.

---

## 3. Code & Architecture Standards

- **Exam-Ready C++ Implementations:**
  - All C++ implementations must be clean, concise, exam-ready, **comment-free** C++ using standard STL (`vector`, `priority_queue`, `string`, `algorithm`) without bloated boilerplate or unnecessary classes, so students can easily trace and write them on paper.
  - Line numbers in C++ snippets and pseudocode must align cleanly with `activeCodeLines` and `activePseudocodeLines` (1-indexed line numbers).
- **Modular TypeScript Layout:**
  - `src/types/` — shared TypeScript types (`simulation.ts`, `syllabus.ts`, `study.ts`).
  - `src/algorithms/<topic>.ts` — pure deterministic `SimulationStep<TState>[]` generators, pseudocode lines, and exam-ready C++ source strings.
  - `src/components/visualizers/<Topic>Visualizer.tsx` — deterministic SVG/DOM canvas + input controls + state inspector rendering.
  - `src/data/<module>.ts` — theory breakdowns, complexity comparisons, worked dry-run hand-trace tables, and sample exam Q&As.
  - `src/components/layout/` — `AppShell.tsx` persistent collapsible syllabus sidebar and study-progress tracking.
  - `src/components/engine/` — `SimulationShell.tsx` reusable playback, timeline scrubber, synchronized code/pseudocode panel, and narration banner.
  - `src/components/study/` — `TopicTabs.tsx` tabbed workspace (Interactive Simulation, Intuition & Dry Run, Sample Exam Questions & Answers).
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
