'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
} from 'lucide-react';
import { CODE_DRILLS, type DrillCategory } from '@/data/examPrep';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';

type DrillFilter = 'all' | DrillCategory;

export default function CodeDrillsPage() {
  const { hasHydrated, isStudied, toggleStudied, codeStudiedCount, codeTotalCount } =
    useStudyProgress();

  const [filter, setFilter] = useState<DrillFilter>('all');
  const [recallMode, setRecallMode] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>(
    {}
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleDrills = useMemo(() => {
    if (filter === 'all') return CODE_DRILLS;
    return CODE_DRILLS.filter((d) => d.category === filter);
  }, [filter]);

  const toggleRevealCard = (topicId: string) => {
    setRevealedIds((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const handleToggleRecallMode = () => {
    setRecallMode((prev) => !prev);
    setRevealedIds({});
  };

  const handleCopy = async (topicId: string, codeLines: string[]) => {
    try {
      await navigator.clipboard.writeText(codeLines.join('\n'));
      setCopiedId(topicId);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === topicId ? null : cur));
      }, 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
              <Code2 className="h-3.5 w-3.5" />
              <span>EXAM PREP · 8 REQUIRED C++ STL PROGRAMS</span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              All 8 Required C++ Implementations
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Clean, comment-free C++ STL code aligned with every interactive
              simulator. Toggle <strong>Self-Test Recall Mode</strong> to
              practice writing each algorithm on paper before revealing code.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleRecallMode}
              aria-pressed={recallMode}
              className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                recallMode
                  ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
              }`}
            >
              {recallMode ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Self-Test Recall Mode: ON</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Self-Test Recall Mode: OFF</span>
                </>
              )}
            </button>

            <div className="rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-3.5 py-1.5 text-right">
              <div className="text-[10px] text-[#57534E]">Code Topics Studied</div>
              <div className="font-mono text-base font-semibold tabular-nums text-[#18181B]">
                {hasHydrated ? codeStudiedCount : 0} / {codeTotalCount}
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E0D8] pt-4"
          role="group"
          aria-label="Filter code drills by module"
        >
          {(
            [
              { id: 'all', label: 'All 8' },
              { id: 'graphs', label: 'Graphs (4)' },
              { id: 'backtracking', label: 'Backtracking (2)' },
              { id: 'strings', label: 'Strings (2)' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              aria-pressed={filter === btn.id}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === btn.id
                  ? 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                  : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#44403C] hover:bg-[#F3F2EE]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </header>

      {/* Drill Cards */}
      <div className="space-y-5">
        {visibleDrills.map((drill) => {
          const studied = hasHydrated ? isStudied(drill.topicId) : false;
          const activeVariantId =
            selectedVariant[drill.topicId] ?? drill.variants[0].id;
          const activeVariant =
            drill.variants.find((v) => v.id === activeVariantId) ??
            drill.variants[0];
          const isCodeVisible = !recallMode || Boolean(revealedIds[drill.topicId]);

          return (
            <article
              key={drill.topicId}
              className="overflow-hidden rounded-lg border border-[#E2E0D8] bg-[#FFFFFF]"
            >
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E0D8] bg-[#F3F2EE] px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={studied}
                    aria-label={`Mark ${drill.title} as studied`}
                    onClick={() => toggleStudied(drill.topicId)}
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      studied
                        ? 'border-[#16A34A] bg-[#16A34A] text-[#FFFFFF]'
                        : 'border-[#CBD5E1] bg-[#FFFFFF] text-transparent hover:border-[#475569]'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </button>

                  <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#92400E]">
                    #{drill.number} · {drill.lectureTag}
                  </span>
                  <h2 className="text-base font-semibold text-[#18181B]">
                    {drill.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={drill.route}
                    className="inline-flex items-center gap-1 rounded border border-[#E2E0D8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-[#FAF9F6]"
                  >
                    <span>Open Simulation</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Split Body: Exam Notes (Left) + C++ Code / Recall Mode (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Metadata & Common Mistakes */}
                <div className="space-y-4 border-b border-[#E2E0D8] p-5 lg:col-span-5 lg:border-b-0 lg:border-r">
                  <div>
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Algorithm Goal
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#18181B]">
                      {drill.goal}
                    </p>
                  </div>

                  <div>
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Key Data Structures
                    </div>
                    <div className="mt-1 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-[11px] text-[#18181B]">
                      {drill.dataStructures}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Time</div>
                      <div className="mt-0.5 font-semibold text-[#18181B]">
                        {drill.timeComplexity}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Space</div>
                      <div className="mt-0.5 font-semibold text-[#18181B]">
                        {drill.spaceComplexity}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#991B1B]">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#DC2626]" />
                      <span>Common Exam Mistakes</span>
                    </div>
                    <ul className="mt-1.5 space-y-1.5">
                      {drill.commonMistakes.map((mistake, idx) => (
                        <li
                          key={idx}
                          className="rounded border border-[#FEE2E2] bg-[#FEE2E2]/45 px-2.5 py-1.5 text-xs leading-relaxed text-[#7F1D1D]"
                        >
                          {mistake}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right Code / Recall Panel */}
                <div className="flex flex-col lg:col-span-7">
                  {/* Code Header Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E0D8] bg-[#FAF9F6] px-4 py-2">
                    <div className="flex flex-wrap items-center gap-1">
                      {drill.variants.map((variant) => (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() =>
                            setSelectedVariant((prev) => ({
                              ...prev,
                              [drill.topicId]: variant.id,
                            }))
                          }
                          className={`rounded px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                            activeVariant.id === variant.id
                              ? 'border border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B]'
                              : 'text-[#57534E] hover:text-[#18181B]'
                          }`}
                        >
                          {variant.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {recallMode ? (
                        <button
                          type="button"
                          onClick={() => toggleRevealCard(drill.topicId)}
                          className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            isCodeVisible
                              ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                              : 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                          }`}
                        >
                          {isCodeVisible ? (
                            <>
                              <EyeOff className="h-3 w-3" />
                              <span>Hide Code</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" />
                              <span>Reveal Code</span>
                            </>
                          )}
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(drill.topicId, activeVariant.codeLines)
                        }
                        aria-label={`Copy ${drill.title} C++ code`}
                        className="inline-flex items-center gap-1 rounded border border-[#E2E0D8] bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#44403C] hover:bg-[#F3F2EE]"
                      >
                        {copiedId === drill.topicId ? (
                          <>
                            <Check className="h-3 w-3 text-[#16A34A]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Signature + Recall Hints or Code Listing */}
                  {!isCodeVisible ? (
                    <div className="flex-1 space-y-4 bg-[#FFFFFF] p-5">
                      <div className="rounded border border-[#D97706]/40 bg-[#FEF3C7]/45 px-3.5 py-2.5">
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[#92400E]">
                          Function Signature (Recall Mode)
                        </div>
                        <div className="mt-1 overflow-x-auto font-mono text-xs font-semibold text-[#18181B]">
                          {activeVariant.signature}
                        </div>
                      </div>

                      <div>
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Step-by-Step Algorithmic Hints (Write on Paper First)
                        </div>
                        <ol className="mt-2 space-y-2">
                          {drill.recallHints.map((hint, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#18181B]"
                            >
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#FFFFFF] font-mono text-[10px] font-semibold text-[#57534E] ring-1 ring-[#E2E0D8]">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed">{hint}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="flex items-center justify-between rounded border border-dashed border-[#CBD5E1] bg-[#FAF9F6] px-4 py-3">
                        <span className="text-xs text-[#57534E]">
                          Code hidden for active paper recall.
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRevealCard(drill.topicId)}
                          className="inline-flex items-center gap-1.5 rounded border border-[#18181B] bg-[#18181B] px-3 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-[#27272A]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Reveal Code</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="max-h-[430px] flex-1 overflow-auto bg-[#FFFFFF] py-2.5 font-mono text-xs leading-6">
                      {activeVariant.codeLines.map((line, lIdx) => (
                        <div key={lIdx} className="flex px-3 text-[#1E293B]">
                          <span className="mr-3 w-6 shrink-0 select-none text-right tabular-nums text-[#94A3B8]">
                            {lIdx + 1}
                          </span>
                          <pre className="whitespace-pre font-mono">
                            {line.length > 0 ? line : ' '}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
