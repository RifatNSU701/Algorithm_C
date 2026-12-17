'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Code2,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';
import {
  ALL_SYLLABUS_TOPICS,
  MUST_CODE_TOPICS,
  SYLLABUS_MODULES,
} from '@/data/syllabus';
import { getModuleTheme } from '@/lib/moduleTheme';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';

type FilterMode = 'all' | 'code' | 'theory';

const FOUR_STEP_METHOD = [
  {
    step: '1',
    title: 'Easy Theory & Demo',
    desc: 'Zero-jargon intro & tiny worked example',
    bg: '#FEF3C7',
    border: '#F59E0B',
    text: '#92400E',
    pillBg: '#FDE68A',
  },
  {
    step: '2',
    title: 'Watch Simulation',
    desc: 'Step through live animations frame by frame',
    bg: '#FFEDD5',
    border: '#FB923C',
    text: '#9A3412',
    pillBg: '#FDBA74',
  },
  {
    step: '3',
    title: 'Pseudocode & C++',
    desc: 'Short 8–18 line flow + commented C++',
    bg: '#F4E7D8',
    border: '#C49A6C',
    text: '#7C4A1D',
    pillBg: '#E6CCB0',
  },
  {
    step: '4',
    title: 'Exam Dry Run & Q&As',
    desc: 'Draw exam trace tables & test yourself',
    bg: '#FDE8D7',
    border: '#D97742',
    text: '#B45309',
    pillBg: '#FBD3B3',
  },
];

const STUDY_PATH_DAYS = [
  {
    day: 'Day 1',
    label: 'Day 1: Graphs & Shortest Paths',
    route: '/graphs/adjacency-list',
    bg: '#FEF3C7',
    border: '#F59E0B',
    text: '#92400E',
  },
  {
    day: 'Day 2',
    label: 'Day 2: Backtracking & Knapsack',
    route: '/backtracking/permutation',
    bg: '#F4E7D8',
    border: '#C49A6C',
    text: '#7C4A1D',
  },
  {
    day: 'Day 3',
    label: 'Day 3: Strings, P/NP & 8 Must-Code Drills',
    route: '/exam/code-drills',
    bg: '#FFEDD5',
    border: '#FB923C',
    text: '#9A3412',
  },
];

export function CourseDashboard() {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const {
    hasHydrated,
    isStudied,
    toggleStudied,
    resetProgress,
    studiedCount,
    totalCount,
    codeStudiedCount,
    codeTotalCount,
    progressPercent,
  } = useStudyProgress();

  const theoryTopics = useMemo(
    () => ALL_SYLLABUS_TOPICS.filter((t) => !t.isCodeTopic && !t.isExamPrep),
    []
  );

  const theoryStudiedCount = useMemo(
    () =>
      hasHydrated
        ? theoryTopics.filter((t) => isStudied(t.id)).length
        : 0,
    [hasHydrated, isStudied, theoryTopics]
  );

  const visibleModules = useMemo(() => {
    return SYLLABUS_MODULES.map((mod) => {
      const topics = mod.topics.filter((topic) => {
        if (filterMode === 'code') return topic.isCodeTopic;
        if (filterMode === 'theory') return !topic.isCodeTopic && !topic.isExamPrep;
        return true;
      });
      return { ...mod, topics };
    }).filter((mod) => mod.topics.length > 0);
  }, [filterMode]);

  return (
    <div className="space-y-6">
      {/* Hero & How to Use This Site Banner */}
      <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FFFFFF]">
        <div className="border-b border-[#F59E0B]/40 bg-[#FEF3C7] px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#92400E]">
              <Calendar className="h-4 w-4 text-[#C88A04]" />
              <span>DECEMBER 19 FINAL EXAM · BEGINNER-FRIENDLY STUDIO</span>
            </div>
            <span className="rounded-full border border-[#F59E0B] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
              No Prior Reading Needed
            </span>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-bold tracking-tight text-[#261C14] sm:text-3xl">
                CSE246 Final Exam Guide — Learn Everything from Scratch
              </h1>
              <p className="mt-2 text-base leading-relaxed text-[#5C4938]">
                No prior reading needed. Follow Steps 1 to 4 on every topic:
                Easy Theory &rarr; Live Animation &rarr; Short Code Explained
                &rarr; Exam Q&amp;As.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Link
                href="/exam/code-drills"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#EA580C] bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#C2410C]"
              >
                <Code2 className="h-4 w-4" />
                <span>8 Must-Code C++ Topics</span>
              </Link>
              <Link
                href="/exam/cheat-sheet"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#C49A6C] bg-[#F4E7D8] px-4 py-2.5 text-sm font-bold text-[#7C4A1D] transition-colors hover:bg-[#EAD6C0]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Final Cheat Sheet</span>
              </Link>
            </div>
          </div>

          {/* Warm Golden 4-Step Study Method Strip */}
          <div className="mt-5 rounded-xl border border-[#F59E0B]/60 bg-[#FEF3C7]/45 p-4">
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#92400E]">
              How to Use This Site (4-Step Study Method Inside Every Topic)
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
              {FOUR_STEP_METHOD.map((item) => (
                <div
                  key={item.step}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderColor: item.border,
                  }}
                  className="flex items-start gap-2.5 rounded-lg border p-3"
                >
                  <span
                    style={{
                      backgroundColor: item.pillBg,
                      color: item.text,
                    }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold"
                  >
                    {item.step}
                  </span>
                  <div className="min-w-0">
                    <div
                      style={{ color: item.text }}
                      className="text-xs font-bold"
                    >
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#5C4938]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#F59E0B]/30 pt-3">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#7C4A1D]">
                3-Day Plan:
              </span>
              {STUDY_PATH_DAYS.map((item, idx) => (
                <div key={item.day} className="flex items-center gap-2">
                  <Link
                    href={item.route}
                    style={{
                      backgroundColor: item.bg,
                      borderColor: item.border,
                      color: item.text,
                    }}
                    className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-85"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  {idx < STUDY_PATH_DAYS.length - 1 ? (
                    <span className="hidden text-xs font-bold text-[#8B5A2B] sm:inline">
                      &rarr;
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {/* Warm Study Progress Cards */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E7DEC8] border-t-4 border-t-[#D97706] bg-[#FBF8F3] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B5B4E]">
                  Topics Completed
                </span>
                {hasHydrated && studiedCount > 0 ? (
                  <button
                    type="button"
                    onClick={resetProgress}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#6B5B4E] hover:text-[#DC2626]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                ) : null}
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#29211B]">
                  {hasHydrated ? studiedCount : 0} / {totalCount}
                </span>
                <span className="font-mono text-xs font-medium text-[#6B5B4E]">
                  ({hasHydrated ? progressPercent : 0}%)
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E7DEC8]">
                <div
                  className="h-full bg-[#D97706] transition-all duration-200"
                  style={{ width: `${hasHydrated ? progressPercent : 0}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#E7DEC8] border-t-4 border-t-[#EA580C] bg-[#FBF8F3] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B5B4E]">
                  Coding Topics Ready
                </span>
                <span className="rounded border border-[#FB923C] bg-[#FFEDD5] px-1.5 py-0.5 text-[10px] font-bold text-[#EA580C]">
                  MUST CODE
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#29211B]">
                  {hasHydrated ? codeStudiedCount : 0} / {codeTotalCount}
                </span>
                <span className="text-xs text-[#6B5B4E]">C++ STL programs</span>
              </div>
              <p className="mt-2 text-xs text-[#6B5B4E]">
                Practice writing these 8 clean STL algorithms from memory.
              </p>
            </div>

            <div className="rounded-lg border border-[#E7DEC8] border-t-4 border-t-[#9A5B25] bg-[#FBF8F3] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B5B4E]">
                  Theory &amp; Trace Units
                </span>
                <BookOpen className="h-4 w-4 text-[#9A5B25]" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#29211B]">
                  {theoryStudiedCount} / {theoryTopics.length}
                </span>
                <span className="text-xs text-[#6B5B4E]">dry runs &amp; proofs</span>
              </div>
              <p className="mt-2 text-xs text-[#6B5B4E]">
                Master hand-trace tables, upper bounds, and NP reductions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Chips */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter syllabus topics"
        >
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            aria-pressed={filterMode === 'all'}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              filterMode === 'all'
                ? 'border-[#29211B] bg-[#29211B] text-[#FFFFFF]'
                : 'border-[#E7DEC8] bg-[#FFFFFF] text-[#57483D] hover:bg-[#F7F3EB]'
            }`}
          >
            All Topics ({ALL_SYLLABUS_TOPICS.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('code')}
            aria-pressed={filterMode === 'code'}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              filterMode === 'code'
                ? 'border-[#EA580C] bg-[#FFEDD5] text-[#9A3412]'
                : 'border-[#E7DEC8] bg-[#FFFFFF] text-[#57483D] hover:bg-[#F7F3EB]'
            }`}
          >
            Must-Code 8 Topics ({MUST_CODE_TOPICS.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('theory')}
            aria-pressed={filterMode === 'theory'}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              filterMode === 'theory'
                ? 'border-[#9A5B25] bg-[#F5E9DC] text-[#7C4A1D]'
                : 'border-[#E7DEC8] bg-[#FFFFFF] text-[#57483D] hover:bg-[#F7F3EB]'
            }`}
          >
            Dry Run &amp; Theory ({theoryTopics.length})
          </button>
        </div>

        <span className="text-xs font-medium text-[#6B5B4E]">
          Click any topic below to launch its interactive studio
        </span>
      </section>

      {/* Color-Coded Module Cards Grid */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {visibleModules.map((mod) => {
          const theme = getModuleTheme(mod.id);
          const modCompleted = mod.topics.filter((t) =>
            hasHydrated ? isStudied(t.id) : false
          ).length;

          return (
            <article
              key={mod.id}
              className="flex flex-col overflow-hidden rounded-lg border border-[#E7DEC8] border-t-4 bg-[#FFFFFF]"
              style={{ borderTopColor: theme.accent }}
            >
              <div
                className="border-b border-[#E7DEC8] px-5 py-4"
                style={{ backgroundColor: theme.headerTint }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: theme.dotColor }}
                    />
                    <span
                      className="rounded border bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold"
                      style={{
                        borderColor: theme.border,
                        color: theme.badgeText,
                      }}
                    >
                      {mod.lectureRange}
                    </span>
                  </div>
                  <span
                    className="font-mono text-xs font-semibold tabular-nums"
                    style={{ color: theme.badgeText }}
                  >
                    {modCompleted}/{mod.topics.length} studied
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-[#29211B]">
                  {mod.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#57483D]">
                  {mod.description}
                </p>
              </div>

              <ul className="divide-y divide-[#E7DEC8]">
                {mod.topics.map((topic) => {
                  const studied = hasHydrated ? isStudied(topic.id) : false;

                  return (
                    <li
                      key={topic.id}
                      className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-[#FBF8F3]"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={studied}
                        aria-label={`Mark ${topic.title} as studied`}
                        onClick={() => toggleStudied(topic.id)}
                        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          studied
                            ? 'border-[#16A34A] bg-[#16A34A] text-[#FFFFFF]'
                            : 'border-[#C8B9A6] bg-[#FFFFFF] text-transparent hover:border-[#6B5B4E]'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </button>

                      <Link
                        href={topic.route}
                        className="group flex min-w-0 flex-1 items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-semibold text-[#29211B] group-hover:underline">
                              {topic.title}
                            </span>

                            {topic.isCodeTopic ? (
                              <span className="rounded border border-[#FB923C] bg-[#FFEDD5] px-2 py-0.5 text-[11px] font-bold text-[#EA580C]">
                                MUST CODE
                              </span>
                            ) : topic.isExamPrep ? (
                              <span className="rounded border border-[#F59E0B] bg-[#FEF0C7] px-2 py-0.5 text-[11px] font-bold text-[#78350F]">
                                EXAM HUB
                              </span>
                            ) : (
                              <span className="rounded border border-[#C49A6C] bg-[#F4E7D8] px-2 py-0.5 text-[11px] font-bold text-[#7C4A1D]">
                                THEORY &amp; TRACE
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-[#6B5B4E]">
                            {topic.summary}
                          </p>

                          <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-[#8A7968]">
                            <span>{topic.lectureTag}</span>
                            <span>·</span>
                            <span>{topic.complexityHint}</span>
                          </div>
                        </div>

                        <ArrowRight
                          className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                          style={{ color: theme.accent }}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </section>
    </div>
  );
}
