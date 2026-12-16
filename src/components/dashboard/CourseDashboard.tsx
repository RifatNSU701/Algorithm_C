'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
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
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';

type FilterMode = 'all' | 'code' | 'theory';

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
      {/* Studio Page Header */}
      <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-6">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
          <div className="max-w-2xl">
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              CSE246 · Algorithms Final Exam Studio
            </div>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#18181B]">
              Final Syllabus &amp; Algorithm Workbench
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
              Trace every graph, backtracking, branch-and-bound, string matching,
              and complexity topic with deterministic step-by-step simulations,
              clean STL C++ code, hand-trace dry runs, and exam Q&amp;As.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              href="/exam/code-drills"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-[#18181B] bg-[#18181B] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#27272A]"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>8 Must-Code C++ Drills</span>
            </Link>
            <Link
              href="/exam/cheat-sheet"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F3F2EE]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Complexity Cheat Sheet</span>
            </Link>
          </div>
        </div>

        {/* Study Progress Metrics */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-[#E2E0D8] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#57534E]">
                Overall Syllabus Progress
              </span>
              {hasHydrated && studiedCount > 0 ? (
                <button
                  type="button"
                  onClick={resetProgress}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#57534E] hover:text-[#DC2626]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              ) : null}
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#18181B]">
                {hasHydrated ? studiedCount : 0} / {totalCount}
              </span>
              <span className="font-mono text-xs text-[#57534E]">
                ({hasHydrated ? progressPercent : 0}%)
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E0D8]">
              <div
                className="h-full bg-[#16A34A] transition-all duration-200"
                style={{ width: `${hasHydrated ? progressPercent : 0}%` }}
              />
            </div>
          </div>

          <div className="rounded-md border border-[#E2E0D8] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#57534E]">
                Must-Code 8 C++ Topics
              </span>
              <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#92400E]">
                CODE
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#18181B]">
                {hasHydrated ? codeStudiedCount : 0} / {codeTotalCount}
              </span>
              <span className="text-xs text-[#57534E]">STL implementations</span>
            </div>
            <p className="mt-2 text-xs text-[#57534E]">
              Write clean, comment-free C++ from memory for the final.
            </p>
          </div>

          <div className="rounded-md border border-[#E2E0D8] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#57534E]">
                Dry Run &amp; Theory Units
              </span>
              <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#18181B]">
                {theoryStudiedCount} / {theoryTopics.length}
              </span>
              <span className="text-xs text-[#57534E]">concept &amp; trace units</span>
            </div>
            <p className="mt-2 text-xs text-[#57534E]">
              Focus on hand-trace tables, bounds, proofs, and reductions.
            </p>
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
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filterMode === 'all'
                ? 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F3F2EE]'
            }`}
          >
            All Topics ({ALL_SYLLABUS_TOPICS.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('code')}
            aria-pressed={filterMode === 'code'}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filterMode === 'code'
                ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F3F2EE]'
            }`}
          >
            Must-Code 8 Topics ({MUST_CODE_TOPICS.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('theory')}
            aria-pressed={filterMode === 'theory'}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filterMode === 'theory'
                ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F3F2EE]'
            }`}
          >
            Dry Run &amp; Theory ({theoryTopics.length})
          </button>
        </div>

        <span className="font-mono text-xs text-[#57534E]">
          Click any topic card to open its studio
        </span>
      </section>

      {/* Module Cards Grid */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {visibleModules.map((mod) => {
          const modCompleted = mod.topics.filter((t) =>
            hasHydrated ? isStudied(t.id) : false
          ).length;

          return (
            <article
              key={mod.id}
              className="flex flex-col overflow-hidden rounded-lg border border-[#E2E0D8] bg-[#FFFFFF]"
            >
              <div className="border-b border-[#E2E0D8] bg-[#F3F2EE] px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-[#E2E0D8] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#44403C]">
                        {mod.lectureRange}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#57534E]">
                        {modCompleted}/{mod.topics.length} studied
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-[#18181B]">
                      {mod.title}
                    </h2>
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                  {mod.description}
                </p>
              </div>

              <ul className="divide-y divide-[#E2E0D8]">
                {mod.topics.map((topic) => {
                  const studied = hasHydrated ? isStudied(topic.id) : false;

                  return (
                    <li
                      key={topic.id}
                      className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAF9F6]"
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
                            : 'border-[#CBD5E1] bg-[#FFFFFF] text-transparent hover:border-[#475569]'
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
                            <span className="text-sm font-medium text-[#18181B] group-hover:underline">
                              {topic.title}
                            </span>

                            {topic.isCodeTopic ? (
                              <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#92400E]">
                                Code + Simulation
                              </span>
                            ) : (
                              <span className="rounded border border-[#2563EB]/30 bg-[#DBEAFE] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1E40AF]">
                                {topic.examBadge}
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                            {topic.summary}
                          </p>

                          <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-[#78716C]">
                            <span>{topic.lectureTag}</span>
                            <span>·</span>
                            <span>{topic.complexityHint}</span>
                          </div>
                        </div>

                        <ArrowRight className="h-4 w-4 shrink-0 text-[#78716C] transition-transform group-hover:translate-x-0.5 group-hover:text-[#18181B]" />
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
