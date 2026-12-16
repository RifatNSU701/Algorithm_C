'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpenText,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  MessageSquareText,
  Terminal,
} from 'lucide-react';
import { CODE_DRILLS, type DrillCategory } from '@/data/examPrep';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { CodeExplainedPanel } from '@/components/engine/CodeExplainedPanel';
import { toPlainCodeLines } from '@/lib/codeFormat';

type DrillFilter = 'all' | DrillCategory;
type DrillViewTab = 'cpp' | 'explained' | 'pseudocode';

interface CategoryStyle {
  label: string;
  topBarClass: string;
  headerBgClass: string;
  badgeClass: string;
}

const CATEGORY_STYLES: Record<DrillCategory, CategoryStyle> = {
  graphs: {
    label: 'Graphs',
    topBarClass: 'border-t-4 border-t-[#EA580C]',
    headerBgClass: 'bg-[#FEF3C7]',
    badgeClass: 'border-[#F59E0B] bg-[#FFFFFF] text-[#B45309]',
  },
  backtracking: {
    label: 'Backtracking',
    topBarClass: 'border-t-4 border-t-[#9A5B25]',
    headerBgClass: 'bg-[#F5E9DC]',
    badgeClass: 'border-[#C89B6E] bg-[#FFFFFF] text-[#7C4A1D]',
  },
  strings: {
    label: 'String Matching',
    topBarClass: 'border-t-4 border-t-[#B45309]',
    headerBgClass: 'bg-[#FDE8D7]',
    badgeClass: 'border-[#D97742] bg-[#FFFFFF] text-[#9A3412]',
  },
};

export default function CodeDrillsPage() {
  const { hasHydrated, isStudied, toggleStudied, codeStudiedCount, codeTotalCount } =
    useStudyProgress();

  const [filter, setFilter] = useState<DrillFilter>('all');
  const [recallMode, setRecallMode] = useState<boolean>(false);
  const [showComments, setShowComments] = useState<boolean>(true);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>(
    {}
  );
  const [activeTabByTopic, setActiveTabByTopic] = useState<
    Record<string, DrillViewTab>
  >({});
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

  const handleCopy = async (topicId: string, lines: string[]) => {
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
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
      <header className="overflow-hidden rounded-xl border border-[#E7DEC8] border-t-4 border-t-[#D97706] bg-[#FFFFFF]">
        <div className="border-b border-[#E7DEC8] bg-[#FEF0C7] px-5 py-3">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#D97706] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
            <Code2 className="h-3.5 w-3.5" />
            <span>Exam Prep · 8 Must-Code C++ STL Programs</span>
          </div>
        </div>
        <div className="p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#29211B]">
                All 8 Required C++ Implementations
              </h1>
              <p className="mt-1 text-sm text-[#6B5B4E]">
                Easy-to-read, compilable C++ code with 3-step memory summaries
                and line-by-line explanations. Toggle{' '}
                <strong>Beginner Comments</strong> off when practicing clean
                exam memorization, or turn on{' '}
                <strong>Self-Test Recall Mode</strong> to test yourself on paper.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                role="switch"
                aria-checked={showComments}
                onClick={() => setShowComments((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  showComments
                    ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                    : 'border-[#E7DEC8] bg-[#FBF8F3] text-[#6B5B4E] hover:bg-[#F5E9DC]'
                }`}
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>Beginner Comments: {showComments ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleRecallMode}
                aria-pressed={recallMode}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  recallMode
                    ? 'border-[#D97706] bg-[#FEF3C7] text-[#78350F]'
                    : 'border-[#EA580C] bg-[#EA580C] text-[#FFFFFF] hover:bg-[#C2410C]'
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

              <div className="rounded-lg border border-[#E7DEC8] bg-[#FBF8F3] px-3.5 py-1.5 text-right">
                <div className="text-[11px] font-medium text-[#6B5B4E]">
                  Code Topics Studied
                </div>
                <div className="font-mono text-base font-bold tabular-nums text-[#29211B]">
                  {hasHydrated ? codeStudiedCount : 0} / {codeTotalCount}
                </div>
              </div>
            </div>
          </div>

          {/* Category Filter Buttons */}
          <div
            className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E7DEC8] pt-4"
            role="group"
            aria-label="Filter code drills by module"
          >
            {(
              [
                { id: 'all', label: 'All 8' },
                { id: 'graphs', label: 'Graphs (4)' },
                { id: 'backtracking', label: 'Backtracking (2)' },
                { id: 'strings', label: 'String Matching (2)' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                aria-pressed={filter === btn.id}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filter === btn.id
                    ? 'border-[#78350F] bg-[#78350F] text-[#FFFFFF]'
                    : 'border-[#E7DEC8] bg-[#FBF8F3] text-[#6B5B4E] hover:bg-[#F5E9DC]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Drill Cards */}
      <div className="space-y-6">
        {visibleDrills.map((drill) => {
          const studied = hasHydrated ? isStudied(drill.topicId) : false;
          const catStyle = CATEGORY_STYLES[drill.category];
          const activeVariantId =
            selectedVariant[drill.topicId] ?? drill.variants[0].id;
          const activeVariant =
            drill.variants.find((v) => v.id === activeVariantId) ??
            drill.variants[0];
          const viewTab: DrillViewTab =
            activeTabByTopic[drill.topicId] ?? 'cpp';
          const isCodeVisible = !recallMode || Boolean(revealedIds[drill.topicId]);

          return (
            <article
              key={drill.topicId}
              className={`overflow-hidden rounded-xl border border-[#E7DEC8] bg-[#FFFFFF] ${catStyle.topBarClass}`}
            >
              {/* Color-Coded Category Card Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DEC8] px-5 py-3.5 ${catStyle.headerBgClass}`}
              >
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
                        : 'border-[#C89B6E] bg-[#FFFFFF] text-transparent hover:border-[#78350F]'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </button>

                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${catStyle.badgeClass}`}
                  >
                    #{drill.number} · {catStyle.label} · {drill.lectureTag}
                  </span>
                  <h2 className="text-base font-bold text-[#29211B]">
                    {drill.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={drill.route}
                    className="inline-flex items-center gap-1 rounded-md border border-[#C89B6E] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#78350F] hover:bg-[#FEF3C7]"
                  >
                    <span>Open Simulation</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Split Body: Exam Notes (Left) + Code/Explained/Pseudocode (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Metadata & Common Mistakes */}
                <div className="space-y-4 border-b border-[#E7DEC8] p-5 lg:col-span-4 lg:border-b-0 lg:border-r">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#6B5B4E]">
                      Algorithm Goal
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#29211B]">
                      {drill.goal}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#6B5B4E]">
                      Key Data Structures
                    </div>
                    <div className="mt-1 rounded-md border border-[#E7DEC8] bg-[#FBF8F3] px-3 py-2 font-mono text-xs text-[#29211B]">
                      {drill.dataStructures}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                    <div className="rounded-md border border-[#E7DEC8] bg-[#FBF8F3] p-2.5">
                      <div className="text-[11px] text-[#6B5B4E]">Time</div>
                      <div className="mt-0.5 font-semibold text-[#29211B]">
                        {drill.timeComplexity}
                      </div>
                    </div>
                    <div className="rounded-md border border-[#E7DEC8] bg-[#FBF8F3] p-2.5">
                      <div className="text-[11px] text-[#6B5B4E]">Space</div>
                      <div className="mt-0.5 font-semibold text-[#29211B]">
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

                {/* Right: 3-Step Summary Banner + 3 Color-Coded Tabs */}
                <div className="flex flex-col lg:col-span-8">
                  {/* Plain-English Summary (How to Remember This in 3 Steps) */}
                  <div className="border-b border-[#F59E0B]/40 bg-[#FEF3C7]/45 px-4 py-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                      <Lightbulb className="h-4 w-4 text-[#D97706]" />
                      <span>
                        Plain-English Summary (How to Remember This in 3 Steps)
                      </span>
                    </div>
                    <ol className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-3">
                      {drill.summary3Steps.map((stepText, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-2 rounded-md border border-[#E7DEC8] bg-[#FFFFFF] px-2.5 py-2 text-xs leading-relaxed text-[#29211B]"
                        >
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#D97706] font-mono text-[10px] font-bold text-[#FFFFFF]">
                            {sIdx + 1}
                          </span>
                          <span>{stepText}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Variant Picker + View Tabs + Actions Toolbar */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DEC8] px-4 py-2 ${
                      viewTab === 'pseudocode'
                        ? 'bg-[#FEF3C7]'
                        : viewTab === 'cpp'
                          ? 'bg-[#F5E9DC]'
                          : 'bg-[#FFEDD5]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewTab === 'pseudocode'}
                        onClick={() =>
                          setActiveTabByTopic((prev) => ({
                            ...prev,
                            [drill.topicId]: 'pseudocode',
                          }))
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          viewTab === 'pseudocode'
                            ? 'border border-[#D97706] bg-[#FFFFFF] text-[#92400E]'
                            : 'text-[#6B5B4E] hover:bg-[#FFFFFF]/60 hover:text-[#29211B]'
                        }`}
                      >
                        <Terminal className="h-3.5 w-3.5" />
                        <span>Simple Pseudocode</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewTab === 'cpp'}
                        onClick={() =>
                          setActiveTabByTopic((prev) => ({
                            ...prev,
                            [drill.topicId]: 'cpp',
                          }))
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          viewTab === 'cpp'
                            ? 'border border-[#9A5B25] bg-[#FFFFFF] text-[#7C4A1D]'
                            : 'text-[#6B5B4E] hover:bg-[#FFFFFF]/60 hover:text-[#29211B]'
                        }`}
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Easy C++ Code</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewTab === 'explained'}
                        onClick={() =>
                          setActiveTabByTopic((prev) => ({
                            ...prev,
                            [drill.topicId]: 'explained',
                          }))
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          viewTab === 'explained'
                            ? 'border border-[#EA580C] bg-[#FFFFFF] text-[#9A3412]'
                            : 'text-[#6B5B4E] hover:bg-[#FFFFFF]/60 hover:text-[#29211B]'
                        }`}
                      >
                        <BookOpenText className="h-3.5 w-3.5" />
                        <span>Code Explained</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {drill.variants.length > 1 ? (
                        <div className="flex flex-wrap items-center gap-1 rounded-md border border-[#E7DEC8] bg-[#FFFFFF]/80 p-0.5">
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
                              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                                activeVariant.id === variant.id
                                  ? 'bg-[#78350F] text-[#FFFFFF]'
                                  : 'text-[#6B5B4E] hover:text-[#29211B]'
                              }`}
                            >
                              {variant.label}
                            </button>
                          ))}
                        </div>
                      ) : null}

                      {recallMode && viewTab === 'cpp' ? (
                        <button
                          type="button"
                          onClick={() => toggleRevealCard(drill.topicId)}
                          className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            isCodeVisible
                              ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                              : 'border-[#EA580C] bg-[#EA580C] text-[#FFFFFF]'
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
                          handleCopy(
                            drill.topicId,
                            viewTab === 'pseudocode'
                              ? activeVariant.pseudocodeLines
                              : toPlainCodeLines(
                                  activeVariant.codeLines,
                                  showComments
                                )
                          )
                        }
                        aria-label={`Copy ${drill.title}`}
                        className="inline-flex items-center gap-1 rounded border border-[#E7DEC8] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#6B5B4E] hover:bg-[#FBF8F3]"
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

                  {/* Tab Content Body */}
                  {viewTab === 'explained' ? (
                    <div className="max-h-[520px] flex-1 overflow-y-auto bg-[#FBF8F3]/60">
                      <CodeExplainedPanel
                        blocks={activeVariant.codeExplanations}
                        sourceLines={activeVariant.codeLines}
                        codeLabel="C++ L"
                      />
                    </div>
                  ) : viewTab === 'pseudocode' ? (
                    <div className="max-h-[480px] flex-1 overflow-auto bg-[#FFFFFF] py-3 font-mono text-xs leading-6">
                      {activeVariant.pseudocodeLines.map((line, lIdx) => (
                        <div key={lIdx} className="flex px-4 text-[#29211B]">
                          <span className="mr-3 w-6 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                            {lIdx + 1}
                          </span>
                          <pre className="whitespace-pre font-mono">
                            {line.length > 0 ? line : ' '}
                          </pre>
                        </div>
                      ))}
                    </div>
                  ) : !isCodeVisible ? (
                    <div className="flex-1 space-y-4 bg-[#FFFFFF] p-5">
                      <div className="rounded-md border border-[#D97706]/50 bg-[#FEF3C7]/65 px-3.5 py-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-[#78350F]">
                          Function Signature (Recall Mode)
                        </div>
                        <div className="mt-1 overflow-x-auto font-mono text-xs font-semibold text-[#29211B]">
                          {activeVariant.signature}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-[#6B5B4E]">
                          Step-by-Step Algorithmic Hints (Write on Paper First)
                        </div>
                        <ol className="mt-2 space-y-2">
                          {drill.recallHints.map((hint, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 rounded-md border border-[#E7DEC8] bg-[#FBF8F3] px-3 py-2 text-xs text-[#29211B]"
                            >
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#FFFFFF] font-mono text-[10px] font-semibold text-[#6B5B4E] ring-1 ring-[#E7DEC8]">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed">{hint}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="flex items-center justify-between rounded-md border border-dashed border-[#C89B6E] bg-[#FBF8F3] px-4 py-3">
                        <span className="text-xs text-[#6B5B4E]">
                          Code hidden for active paper recall.
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRevealCard(drill.topicId)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#EA580C] bg-[#EA580C] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#C2410C]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Reveal Code</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="max-h-[480px] flex-1 overflow-auto bg-[#FFFFFF] py-2.5 font-mono text-xs leading-6">
                      {activeVariant.codeLines.map((entry, lIdx) => {
                        const codeStr = entry.code;
                        const commentStr = entry.comment;
                        const displayLine =
                          codeStr.length > 0
                            ? codeStr
                            : showComments && commentStr
                              ? ''
                              : ' ';
                        return (
                          <div key={lIdx} className="flex px-3 text-[#29211B]">
                            <span className="mr-3 w-6 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                              {lIdx + 1}
                            </span>
                            <pre className="whitespace-pre font-mono">
                              <span>{displayLine}</span>
                              {showComments && commentStr ? (
                                <span className="italic text-[#15803D]">
                                  {codeStr.length > 0
                                    ? `  // ${commentStr}`
                                    : `// ${commentStr}`}
                                </span>
                              ) : null}
                            </pre>
                          </div>
                        );
                      })}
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
