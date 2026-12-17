'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpenText,
  Check,
  ChevronDown,
  ChevronUp,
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
    badgeClass: 'border-[#F59E0B] bg-[#FFFFFF] text-[#92400E]',
  },
  backtracking: {
    label: 'Backtracking',
    topBarClass: 'border-t-4 border-t-[#8B5A2B]',
    headerBgClass: 'bg-[#F4E7D8]',
    badgeClass: 'border-[#C49A6C] bg-[#FFFFFF] text-[#8B5A2B]',
  },
  strings: {
    label: 'String Matching',
    topBarClass: 'border-t-4 border-t-[#B45309]',
    headerBgClass: 'bg-[#FDE8D7]',
    badgeClass: 'border-[#D97742] bg-[#FFFFFF] text-[#B45309]',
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
  const [showPseudoByTopic, setShowPseudoByTopic] = useState<
    Record<string, boolean>
  >({});
  const [showExplainedByTopic, setShowExplainedByTopic] = useState<
    Record<string, boolean>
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

  const handleCopy = async (copyKey: string, lines: string[]) => {
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedId(copyKey);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === copyKey ? null : cur));
      }, 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <header className="overflow-hidden rounded-xl border border-[#E6D9C3] border-t-4 border-t-[#D97706] bg-[#FFFFFF]">
        <div className="border-b border-[#E6D9C3] bg-[#FEF0C7] px-5 py-3">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#D97706] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
            <Code2 className="h-3.5 w-3.5" />
            <span>Exam Prep · 8 Must-Code C++17 Programs</span>
          </div>
        </div>
        <div className="p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#261C14]">
                All 8 Required C++ Implementations
              </h1>
              <p className="mt-1 text-sm text-[#5C4938]">
                Unified C++ code, short pseudocode, 3-step memory cards, and
                line-by-line explanations—identical to every topic studio. Turn
                off <strong>Beginner Comments</strong> for clean exam practice or
                enable <strong>Self-Test Recall Mode</strong> to write from memory.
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
                    : 'border-[#E6D9C3] bg-[#FAF3EA] text-[#5C4938] hover:bg-[#F4E7D8]'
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
                    ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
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

              <div className="rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] px-3.5 py-1.5 text-right">
                <div className="text-[11px] font-medium text-[#5C4938]">
                  Code Topics Studied
                </div>
                <div className="font-mono text-base font-bold tabular-nums text-[#261C14]">
                  {hasHydrated ? codeStudiedCount : 0} / {codeTotalCount}
                </div>
              </div>
            </div>
          </div>

          {/* Category Filter Buttons */}
          <div
            className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6D9C3] pt-4"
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
                    : 'border-[#E6D9C3] bg-[#FBF7F0] text-[#5C4938] hover:bg-[#F4E7D8]'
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
          const isCodeVisible = !recallMode || Boolean(revealedIds[drill.topicId]);
          const isPseudoOpen = Boolean(showPseudoByTopic[drill.topicId]);
          const isExplainedOpen = Boolean(showExplainedByTopic[drill.topicId]);

          return (
            <article
              key={drill.topicId}
              className={`overflow-hidden rounded-xl border border-[#E6D9C3] bg-[#FFFFFF] ${catStyle.topBarClass}`}
            >
              {/* Color-Coded Module Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 border-b border-[#E6D9C3] px-5 py-3.5 ${catStyle.headerBgClass}`}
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
                        : 'border-[#C49A6C] bg-[#FFFFFF] text-transparent hover:border-[#78350F]'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </button>

                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${catStyle.badgeClass}`}
                  >
                    #{drill.number} · {catStyle.label} · {drill.lectureTag}
                  </span>
                  <h2 className="text-base font-bold text-[#261C14]">
                    {drill.title}
                  </h2>
                </div>

                <Link
                  href={drill.route}
                  className="inline-flex items-center gap-1 rounded-md border border-[#C49A6C] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#78350F] hover:bg-[#FEF3C7]"
                >
                  <span>Open Full Lesson &amp; Sim</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Golden Quick-Memory Strip */}
              <div className="border-b border-[#F59E0B]/40 bg-[#FEF3C7]/65 px-5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                    <Lightbulb className="h-4 w-4 text-[#C88A04]" />
                    <span>Remember This Algorithm in 3 Steps</span>
                  </div>
                  <span className="rounded-full bg-[#FDE68A] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#92400E]">
                    Quick Memory Strip
                  </span>
                </div>
                <ol className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-3">
                  {drill.summary3Steps.map((stepText, sIdx) => (
                    <li
                      key={sIdx}
                      className="flex items-start gap-2 rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] px-3 py-2 text-xs leading-relaxed text-[#261C14]"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#C88A04] font-mono text-[10px] font-bold text-[#FFFFFF]">
                        {sIdx + 1}
                      </span>
                      <span>{stepText}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Split Body */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Metadata + Golden Trap Warning + Common Exam Mistakes */}
                <div className="space-y-4 border-b border-[#E6D9C3] p-5 lg:col-span-4 lg:border-b-0 lg:border-r">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#5C4938]">
                      Algorithm Goal
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#261C14]">
                      {drill.goal}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#5C4938]">
                      Key Data Structures
                    </div>
                    <div className="mt-1 overflow-x-auto rounded-md border border-[#E6D9C3] bg-[#FAF3EA] px-3 py-2 font-mono text-xs text-[#261C14]">
                      {drill.dataStructures}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                    <div className="rounded-md border border-[#E6D9C3] bg-[#FAF3EA] p-2.5">
                      <div className="text-[11px] text-[#5C4938]">Time</div>
                      <div className="mt-0.5 font-semibold text-[#261C14]">
                        {drill.timeComplexity}
                      </div>
                    </div>
                    <div className="rounded-md border border-[#E6D9C3] bg-[#FAF3EA] p-2.5">
                      <div className="text-[11px] text-[#5C4938]">Space</div>
                      <div className="mt-0.5 font-semibold text-[#261C14]">
                        {drill.spaceComplexity}
                      </div>
                    </div>
                  </div>

                  {/* Golden Exam Trap Warning */}
                  <div className="rounded-lg border border-[#F59E0B] bg-[#FEF3C7]/60 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#92400E]">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#C88A04]" />
                      <span>Golden Exam Trap Warning</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#261C14]">
                      {drill.goldenTrap}
                    </p>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#991B1B]">
                      All Mistakes to Avoid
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

                {/* Right: Collapsible Short Pseudocode + Unified C++ Code + Expandable Explanation */}
                <div className="flex flex-col lg:col-span-8">
                  {/* Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6D9C3] bg-[#F4E7D8] px-4 py-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#C49A6C] bg-[#FFFFFF] px-2.5 py-1 text-xs font-bold text-[#8B5A2B]">
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Unified Easy C++17</span>
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setShowPseudoByTopic((prev) => ({
                            ...prev,
                            [drill.topicId]: !prev[drill.topicId],
                          }))
                        }
                        aria-expanded={isPseudoOpen}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          isPseudoOpen
                            ? 'border-[#C88A04] bg-[#FEF3C7] text-[#92400E]'
                            : 'border-[#E6D9C3] bg-[#FFFFFF] text-[#5C4938] hover:bg-[#FEF3C7]/60'
                        }`}
                      >
                        <Terminal className="h-3.5 w-3.5" />
                        <span>
                          {isPseudoOpen ? 'Hide Pseudocode' : 'Show Short Pseudocode'}
                        </span>
                        {isPseudoOpen ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setShowExplainedByTopic((prev) => ({
                            ...prev,
                            [drill.topicId]: !prev[drill.topicId],
                          }))
                        }
                        aria-expanded={isExplainedOpen}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          isExplainedOpen
                            ? 'border-[#EA580C] bg-[#FFEDD5] text-[#9A3412]'
                            : 'border-[#E6D9C3] bg-[#FFFFFF] text-[#5C4938] hover:bg-[#FFEDD5]/60'
                        }`}
                      >
                        <BookOpenText className="h-3.5 w-3.5" />
                        <span>
                          {isExplainedOpen
                            ? 'Hide Line-by-Line Guide'
                            : 'Explain Code Line-by-Line'}
                        </span>
                        {isExplainedOpen ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {drill.variants.length > 1 ? (
                        <div className="flex flex-wrap items-center gap-1 rounded-md border border-[#E6D9C3] bg-[#FFFFFF]/85 p-0.5">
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
                                  : 'text-[#5C4938] hover:text-[#261C14]'
                              }`}
                            >
                              {variant.label}
                            </button>
                          ))}
                        </div>
                      ) : null}

                      {recallMode ? (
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
                            `${drill.topicId}-cpp`,
                            toPlainCodeLines(activeVariant.codeLines, showComments)
                          )
                        }
                        aria-label={`Copy ${drill.title} C++ code`}
                        className="inline-flex items-center gap-1 rounded border border-[#E6D9C3] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#5C4938] hover:bg-[#FBF7F0]"
                      >
                        {copiedId === `${drill.topicId}-cpp` ? (
                          <>
                            <Check className="h-3 w-3 text-[#16A34A]" />
                            <span>Copied C++</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy C++</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Collapsible Short Pseudocode Panel */}
                  {isPseudoOpen ? (
                    <div className="border-b border-[#F59E0B]/40 bg-[#FEF3C7]/30 px-4 py-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#92400E]">
                          Short Exam Pseudocode ({activeVariant.pseudocodeLines.length} lines)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              `${drill.topicId}-pseudo`,
                              activeVariant.pseudocodeLines
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-[#F59E0B]/50 bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                        >
                          {copiedId === `${drill.topicId}-pseudo` ? (
                            <>
                              <Check className="h-3 w-3 text-[#16A34A]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy Pseudocode</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="overflow-x-auto rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] py-2.5 font-mono text-xs leading-6">
                        {activeVariant.pseudocodeLines.map((line, lIdx) => (
                          <div key={lIdx} className="flex px-3 text-[#261C14]">
                            <span className="mr-3 w-5 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                              {lIdx + 1}
                            </span>
                            <pre className="whitespace-pre font-mono">
                              {line.length > 0 ? line : ' '}
                            </pre>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Main C++ Code or Self-Test Recall Mode */}
                  {!isCodeVisible ? (
                    <div className="flex-1 space-y-4 bg-[#FFFFFF] p-5">
                      <div className="rounded-md border border-[#F59E0B] bg-[#FEF3C7]/65 px-3.5 py-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-[#92400E]">
                          Function Signature (Recall Mode)
                        </div>
                        <div className="mt-1 overflow-x-auto font-mono text-xs font-semibold text-[#261C14]">
                          {activeVariant.signature}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-[#5C4938]">
                          Step-by-Step Algorithmic Hints (Write on Paper First)
                        </div>
                        <ol className="mt-2 space-y-2">
                          {drill.recallHints.map((hint, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 rounded-md border border-[#E6D9C3] bg-[#FAF3EA] px-3 py-2 text-xs text-[#261C14]"
                            >
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#FFFFFF] font-mono text-[10px] font-semibold text-[#5C4938] ring-1 ring-[#E6D9C3]">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed">{hint}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed border-[#C49A6C] bg-[#FAF3EA] px-4 py-3">
                        <span className="text-xs text-[#5C4938]">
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
                    <div className="max-h-[500px] flex-1 overflow-auto bg-[#FFFFFF] py-3 font-mono text-xs leading-6">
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
                          <div key={lIdx} className="flex px-4 text-[#261C14]">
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

                  {/* Expandable Line-by-Line Code Explanation */}
                  {isExplainedOpen ? (
                    <div className="border-t border-[#C49A6C]/60 bg-[#FAF3EA]">
                      <div className="flex items-center justify-between border-b border-[#E6D9C3] bg-[#F4E7D8]/70 px-4 py-2">
                        <span className="text-xs font-bold text-[#8B5A2B]">
                          Line-by-Line C++ Explanation
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#5C4938]">
                          {activeVariant.codeExplanations.length} blocks
                        </span>
                      </div>
                      <CodeExplainedPanel
                        blocks={activeVariant.codeExplanations}
                        sourceLines={activeVariant.codeLines}
                        codeLabel="C++ L"
                        compact
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
