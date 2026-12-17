# AGENTS.md — CSE246 AlgoStudio Engineering & Design Rules

This document enforces the permanent architectural, visual, teaching, pseudocode, and coding standards for **CSE246 AlgoStudio**, built so a student who has never seen these algorithms before can learn everything effortlessly before their December 19 final exam.

---

## 1. Visual Design System (Rich Warm Academic Palette)

- **Base Canvas & Surfaces (High-Contrast, Light Matte, Zero Neon):**
  - Page Background: warm cream `#FBF7F0`
  - Surface Cards: pure white `#FFFFFF`
  - Explanation Panel / Subtle Cream Tint: `#FAF3EA` (and `#F7EFE3` secondary sand)
  - Crisp Borders: `1px solid #E6D9C3`
  - Primary Text: `#261C14` (deep espresso); Secondary Text: `#5C4938` (warm cocoa)
- **Inside-Topic 4-Step Color Identity (Consistent Across Tabs, Headers & Sections):**
  1. **Step 1 — Easy Theory & Demo Example (Golden):**
     - Accent `#C88A04`, Banner/Header `#FEF3C7`, Border `#F59E0B`, Badge `#92400E` on `#FDE68A`
  2. **Step 2 — Watch Simulation (Warm Orange):**
     - Accent `#EA580C`, Banner/Header `#FFEDD5`, Border `#FB923C`, Primary buttons `#EA580C` with `#FFFFFF` text
  3. **Step 3 — Short Pseudocode, C++ Code & Explanations (Light Brown / Caramel):**
     - Accent `#8B5A2B`, Banner/Header `#F4E7D8`, Border `#C49A6C`, Explanation panel tint `#FAF3EA`
  4. **Step 4 — Exam Questions & Answers (Warm Terracotta / Amber-Brown):**
     - Accent `#B45309`, Banner/Header `#FDE8D7`, Border `#D97742`
- **Module Sidebar & Dashboard Color-Coding:**
  - **Module 1 (Graphs — Rep & MST):** Golden — Accent `#D97706`, Tint `#FEF3C7`, Border `#F59E0B`
  - **Module 2 (Graphs — Shortest Paths):** Warm Orange — Accent `#EA580C`, Tint `#FFEDD5`, Border `#FB923C`
  - **Module 3 (Backtracking & Branch & Bound):** Light Brown — Accent `#8B5A2B`, Tint `#F4E7D8`, Border `#C49A6C`
  - **Module 4 (Strings & Complexity):** Terracotta — Accent `#B45309`, Tint `#FDE8D7`, Border `#D97742`
  - **Exam Prep Hub:** Espresso & Gold — Accent `#78350F`, Tint `#FEF0C7`, Border `#D97706`
- **Typography:**
  - UI & Prose: clean sans-serif (`Inter` via `next/font/google`)
  - Code, Pseudocode, Arrays, Matrices & Complexity Tables: crisp monospace (`JetBrains Mono` via `next/font/google`)
- **Strict Visual Constraints:**
  - Strictly **NO** dark mode neon themes, glowing drop shadows, harsh decorative gradients, or marketing filler.
- **Semantic Algorithm State Palette (Consistent Across Every Visualizer):**
  - **Unused / Idle:** `#F1F5F9` fill, `#475569` border
  - **Amber (`Checking Now`):** `#FEF3C7` fill, `#D97706` border
  - **Blue (`In Queue / Candidate`):** `#DBEAFE` fill, `#2563EB` border
  - **Green (`Final / Confirmed`):** `#DCFCE7` fill, `#16A34A` border
  - **Red (`Conflict / Rejected / Pruned`):** `#FEE2E2` fill, `#DC2626` border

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

---

## 3. Strict Short-Pseudocode & Unified C++ Code Standards

- **Strict Short-Pseudocode Standard (NO long wordy sentences):**
  - Every pseudocode **MUST** be **8 to 18 lines max**.
  - Write clean, compact, standard exam pseudocode — NOT English paragraphs (e.g. `dist[s] = 0`, `for each (v, w) in adj[u]:`, `if dist[u] + w < dist[v]:`, `return true`).
  - Every pseudocode **MUST** follow the same 3-part rhythm: **1. Initialize**, **2. Main Loop / Recursion**, **3. Update / Return**.
- **Strict Unified C++ Code Standard (All 8 Coding Topics):**
  - Every single C++ implementation **MUST** compile cleanly with `g++ -std=c++17` and share the same beginner-friendly structure:
    - Standard headers (`#include <iostream>`, `#include <vector>`, `#include <queue>`, `#include <string>`, `#include <climits>`) + `using namespace std;`.
    - Consistent, simple variable names everywhere: `V`, `E`, `adj`, `u`, `v`, `w`, `dist`, `parent`, `inMST`, `n`, `m`, `text`, `pattern`, `lps`.
    - Simple, readable functions + a clean minimal `main()` with straightforward input or a ready-to-run example.
    - Strictly **NO** obscure STL tricks, **NO** templates, **NO** unnecessary classes, **NO** cramped one-liners.
    - Provide both a clean exam-ready copy and beginner-friendly commented line explanations (toggled via `Show/Hide Beginner Comments`).
- **Modular TypeScript Layout:**
  - `src/types/` — shared TypeScript types (`simulation.ts`, `syllabus.ts`, `study.ts`).
  - `src/lib/` — shared warm module theme & code formatting helpers (`moduleTheme.ts`, `codeFormat.ts`).
  - `src/algorithms/<topic>.ts` — pure deterministic `SimulationStep<TState>[]` generators and synchronized line markers.
  - `src/components/visualizers/<Topic>Visualizer.tsx` — deterministic SVG/DOM canvas + input controls + state inspector rendering.
  - `src/data/<module>.ts` — zero-knowledge theory, worked mini-demos, short pseudocodes, unified C++ programs, line-by-line explanations, dry-run tables, and sample exam Q&As.
  - `src/components/layout/` — `AppShell.tsx` persistent collapsible syllabus sidebar and study-progress tracking.
  - `src/components/engine/` — `SimulationShell.tsx` reusable playback, timeline scrubber, color legend strip, and narration banner.
  - `src/components/study/` — `TopicTabs.tsx` 4-step guided workspace and `TopicHeaderBanner.tsx` color-coded module header.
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
