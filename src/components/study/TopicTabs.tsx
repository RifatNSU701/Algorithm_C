'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  HelpCircle,
  Lightbulb,
  Play,
} from 'lucide-react';
import { ALL_SYLLABUS_TOPICS } from '@/data/syllabus';
import { getModuleTheme } from '@/lib/moduleTheme';
import type { QuestionDifficulty, TopicStudyData } from '@/types/study';

export type TopicTabKey = 'simulation' | 'theory' | 'exam';

export interface TopicTabsProps {
  simulationSlot: ReactNode;
  studyData: TopicStudyData;
  defaultTab?: TopicTabKey;
  theoryBannerSlot?: ReactNode;
  theoryFooterSlot?: ReactNode;
}

const DIFFICULTY_STYLES: Record<
  QuestionDifficulty,
  { label: string; bg: string; border: string; text: string }
> = {
  Easy: {
    label: 'Easy / Warmup',
    bg: '#FEF3C7',
    border: '#F59E0B',
    text: '#92400E',
  },
  Medium: {
    label: 'Medium / Standard Final',
    bg: '#FFEDD5',
    border: '#EA580C',
    text: '#9A3412',
  },
  Hard: {
    label: 'Hard / Tricky Trace',
    bg: '#FDE8D7',
    border: '#B45309',
    text: '#7C2D12',
  },
};

export function TopicTabs({
  simulationSlot,
  studyData,
  defaultTab = 'simulation',
  theoryBannerSlot,
  theoryFooterSlot,
}: TopicTabsProps) {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<TopicTabKey>(defaultTab);
  const [openQuestionIds, setOpenQuestionIds] = useState<Record<string, boolean>>(
    () => {
      const firstId = studyData.examQuestions[0]?.id;
      return firstId ? { [firstId]: true } : {};
    }
  );
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<
    Record<string, boolean>
  >({});

  const { prevTopic, nextTopic } = useMemo(() => {
    const idx = ALL_SYLLABUS_TOPICS.findIndex((t) => t.route === pathname);
    if (idx === -1) return { prevTopic: null, nextTopic: null };
    return {
      prevTopic: idx > 0 ? ALL_SYLLABUS_TOPICS[idx - 1] : null,
      nextTopic:
        idx < ALL_SYLLABUS_TOPICS.length - 1
          ? ALL_SYLLABUS_TOPICS[idx + 1]
          : null,
    };
  }, [pathname]);

  const toggleQuestion = (id: string) => {
    setOpenQuestionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleHint = (id: string) => {
    setRevealedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSolution = (id: string) => {
    setRevealedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* Color-Coded Warm Tab Navigation Bar */}
      <div
        role="tablist"
        aria-label="Topic workspace sections"
        className="flex flex-wrap gap-2 rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] p-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'simulation'}
          onClick={() => setActiveTab('simulation')}
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'simulation'
              ? 'border-[#FB923C] bg-[#FFEDD5] text-[#9A3412]'
              : 'border-transparent text-[#6B5B4E] hover:bg-[#F7F3EB] hover:text-[#29211B]'
          }`}
        >
          <Play className="h-4 w-4" />
          <span>Watch &amp; Learn (Simulation)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'theory'}
          onClick={() => setActiveTab('theory')}
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'theory'
              ? 'border-[#C89B6E] bg-[#F5E9DC] text-[#7C4A1D]'
              : 'border-transparent text-[#6B5B4E] hover:bg-[#F7F3EB] hover:text-[#29211B]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Simple Guide &amp; Dry Run</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'exam'}
          onClick={() => setActiveTab('exam')}
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'exam'
              ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
              : 'border-transparent text-[#6B5B4E] hover:bg-[#F7F3EB] hover:text-[#29211B]'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>
            Exam Questions &amp; Answers ({studyData.examQuestions.length})
          </span>
        </button>
      </div>

      {/* Tab 1: Watch & Learn (Simulation) */}
      {activeTab === 'simulation' ? (
        <div role="tabpanel">{simulationSlot}</div>
      ) : null}

      {/* Tab 2: Simple Guide & Dry Run */}
      {activeTab === 'theory' ? (
        <div role="tabpanel" className="space-y-5">
          {theoryBannerSlot}

          {/* 1. Golden Card — "What Is This? (In Simple Words)" */}
          <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FEF3C7]/35">
            <div className="flex items-center gap-2 border-b border-[#F59E0B]/40 bg-[#FEF3C7] px-5 py-3">
              <Lightbulb className="h-4 w-4 text-[#D97706]" />
              <h2 className="text-base font-bold text-[#92400E]">
                What Is This? (In Simple Words)
              </h2>
            </div>
            <div className="space-y-3 p-5">
              <p className="text-sm leading-relaxed text-[#29211B]">
                {studyData.intuition.summary}
              </p>
              <div className="rounded-lg border border-[#F59E0B]/60 bg-[#FFFFFF] p-3.5">
                <div className="text-xs font-bold uppercase tracking-wide text-[#B45309]">
                  Real-World Analogy &amp; Key Idea
                </div>
                <p className="mt-1 text-sm font-medium leading-relaxed text-[#78350F]">
                  {studyData.intuition.keyIdea}
                </p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* 2. Warm Orange Card — "How It Works (Step-by-Step Rules)" */}
            <section className="overflow-hidden rounded-xl border border-[#FB923C]/70 bg-[#FFFFFF] lg:col-span-6">
              <div className="flex items-center gap-2 border-b border-[#FB923C]/40 bg-[#FFEDD5] px-5 py-3">
                <Play className="h-4 w-4 text-[#EA580C]" />
                <h2 className="text-base font-bold text-[#9A3412]">
                  How It Works (Step-by-Step Rules)
                </h2>
              </div>

              <div className="p-5">
                <p className="text-xs font-medium text-[#6B5B4E]">
                  Memorize these {studyData.intuition.stepsOverview.length} quick steps before the exam:
                </p>
                <ol className="mt-3 space-y-2.5">
                  {studyData.intuition.stepsOverview.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-lg border border-[#FFEDD5] bg-[#FFFBF5] p-3 text-sm text-[#29211B]"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EA580C] font-mono text-xs font-bold text-[#FFFFFF]">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* 3. Light Brown Card — "When to Use & Complexity" + Exam Tips */}
            <aside className="space-y-4 lg:col-span-6">
              <section className="overflow-hidden rounded-xl border border-[#C89B6E] bg-[#FFFFFF]">
                <div className="flex items-center gap-2 border-b border-[#C89B6E]/40 bg-[#F5E9DC] px-5 py-3">
                  <Clock className="h-4 w-4 text-[#9A5B25]" />
                  <h2 className="text-base font-bold text-[#7C4A1D]">
                    When to Use &amp; Complexity
                  </h2>
                </div>

                <div className="space-y-3 p-5">
                  {/* Visual Summary Chips */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#E7DEC8] bg-[#FBF8F3] p-3">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#7C4A1D]">
                        Time Complexity
                      </div>
                      <div className="mt-1 font-mono text-xs font-bold text-[#29211B]">
                        {studyData.complexity.worst}
                      </div>
                      {studyData.complexity.best &&
                      studyData.complexity.best !== studyData.complexity.worst ? (
                        <div className="mt-0.5 font-mono text-[11px] text-[#6B5B4E]">
                          Best: {studyData.complexity.best}
                        </div>
                      ) : null}
                    </div>

                    <div className="rounded-lg border border-[#E7DEC8] bg-[#FBF8F3] p-3">
                      <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#7C4A1D]">
                        <Cpu className="h-3.5 w-3.5" />
                        <span>Space Complexity</span>
                      </div>
                      <div className="mt-1 font-mono text-xs font-bold text-[#29211B]">
                        {studyData.complexity.space}
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#E7DEC8] bg-[#FBF8F3] p-3">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#7C4A1D]">
                        Key Constraint / Negatives?
                      </div>
                      <div className="mt-1 text-xs font-medium leading-relaxed text-[#29211B]">
                        {studyData.complexity.keyConstraint ??
                          studyData.complexity.average}
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#F59E0B]/50 bg-[#FEF3C7]/45 p-3">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#92400E]">
                        Why It&apos;s Asked in Exams
                      </div>
                      <div className="mt-1 text-xs font-medium leading-relaxed text-[#78350F]">
                        {studyData.complexity.examRelevance ??
                          studyData.complexity.notes}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#6B5B4E]">
                    {studyData.complexity.notes}
                  </p>
                </div>
              </section>

              {/* Golden Exam Tip / Must-Remember Rules */}
              <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FEF3C7]/55">
                <div className="flex items-center gap-2 border-b border-[#F59E0B]/40 bg-[#FEF3C7] px-5 py-2.5">
                  <AlertTriangle className="h-4 w-4 text-[#D97706]" />
                  <h2 className="text-sm font-bold text-[#92400E]">
                    Exam Tips &amp; Must-Remember Rules
                  </h2>
                </div>
                <ul className="space-y-2 p-4">
                  {studyData.intuition.pitfalls.map((pitfall, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-md border border-[#F59E0B]/40 bg-[#FFFFFF] px-3 py-2 text-xs leading-relaxed text-[#29211B]"
                    >
                      <span className="font-mono font-bold text-[#D97706]">
                        !
                      </span>
                      <span>{pitfall}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>

          {/* 4. Warm Sand Card — "Step-by-Step Exam Dry Run" */}
          <section className="overflow-hidden rounded-xl border border-[#E7DEC8] bg-[#FFFFFF]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7DEC8] bg-[#F7F3EB] px-5 py-3">
              <h2 className="text-base font-bold text-[#7C4A1D]">
                Step-by-Step Exam Dry Run — {studyData.dryRun.title}
              </h2>
              <span className="rounded border border-[#A16207]/30 bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs font-semibold text-[#A16207]">
                Hand-Trace Dry Run
              </span>
            </div>

            <div className="p-5">
              <p className="text-sm text-[#4B3E35]">
                {studyData.dryRun.inputDescription}
              </p>

              <div className="mt-4 overflow-x-auto rounded-md border border-[#E7DEC8]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F59E0B]/40 bg-amber-50">
                      {studyData.dryRun.columns.map((col, idx) => (
                        <th
                          key={idx}
                          className="px-3 py-2.5 font-mono font-bold text-[#78350F]"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7DEC8]">
                    {studyData.dryRun.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={
                          rIdx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FBF8F3]'
                        }
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`whitespace-nowrap px-3 py-2 font-mono text-[#29211B] ${
                              cIdx === row.length - 1 ? 'font-semibold' : ''
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 rounded-md border border-[#16A34A]/40 bg-[#DCFCE7]/75 px-3.5 py-2.5 text-xs text-[#166534]">
                <span className="font-bold">Final Dry-Run Answer: </span>
                <strong className="font-semibold">
                  {studyData.dryRun.conclusion}
                </strong>
              </div>
            </div>
          </section>

          {theoryFooterSlot}
        </div>
      ) : null}

      {/* Tab 3: Exam Questions & Answers */}
      {activeTab === 'exam' ? (
        <div role="tabpanel" className="space-y-3">
          {studyData.examQuestions.map((q, index) => {
            const isOpen = Boolean(openQuestionIds[q.id]);
            const showHint = Boolean(revealedHints[q.id]);
            const showSolution = Boolean(revealedSolutions[q.id]);
            const diffStyle = DIFFICULTY_STYLES[q.difficulty];

            return (
              <article
                key={q.id}
                className="overflow-hidden rounded-lg border border-[#E7DEC8] bg-[#FFFFFF]"
              >
                <button
                  type="button"
                  onClick={() => toggleQuestion(q.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left hover:bg-[#FBF8F3]"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-[#F59E0B]/50 bg-[#FEF3C7] px-2 py-0.5 font-mono text-xs font-bold text-[#92400E]">
                        Q{index + 1}
                      </span>
                      <span
                        className="rounded border px-2 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: diffStyle.bg,
                          borderColor: diffStyle.border,
                          color: diffStyle.text,
                        }}
                      >
                        {diffStyle.label}
                      </span>
                      {q.marks ? (
                        <span className="rounded border border-[#E7DEC8] bg-[#F7F3EB] px-2 py-0.5 font-mono text-[11px] font-medium text-[#6B5B4E]">
                          {q.marks}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="text-sm font-semibold leading-relaxed text-[#29211B]">
                      {q.question}
                    </h3>
                  </div>

                  <span className="mt-1 shrink-0 text-[#6B5B4E]">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isOpen ? (
                  <div className="border-t border-[#E7DEC8] bg-[#F7F3EB] px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleHint(q.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          showHint
                            ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                            : 'border-[#F59E0B]/60 bg-[#FFFFFF] text-[#92400E] hover:bg-[#FEF3C7]/45'
                        }`}
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>{showHint ? 'Hide Quick Hint' : 'Quick Hint'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSolution(q.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          showSolution
                            ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                            : 'border-[#EA580C] bg-[#EA580C] text-[#FFFFFF] hover:bg-[#C2410C]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {showSolution
                            ? 'Hide Full Step-by-Step Solution'
                            : 'Full Step-by-Step Solution'}
                        </span>
                      </button>
                    </div>

                    {showHint ? (
                      <div className="mt-3 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] px-3.5 py-2.5 text-xs leading-relaxed text-[#78350F]">
                        <span className="font-bold">Quick Hint: </span>
                        {q.hint}
                      </div>
                    ) : null}

                    {showSolution ? (
                      <div className="mt-3 space-y-3 rounded-md border border-[#E7DEC8] bg-[#FFFFFF] p-4">
                        <div className="font-mono text-[11px] font-bold uppercase tracking-wide text-[#7C4A1D]">
                          Step-by-Step Solution
                        </div>
                        <ol className="space-y-2">
                          {q.solutionSteps.map((step, sIdx) => (
                            <li
                              key={sIdx}
                              className="flex items-start gap-2.5 text-xs leading-relaxed text-[#29211B]"
                            >
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#C89B6E] bg-[#F5E9DC] font-mono text-[10px] font-bold text-[#7C4A1D]">
                                {sIdx + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                        <div className="rounded border border-[#16A34A]/40 bg-[#DCFCE7]/70 px-3 py-2 font-mono text-xs font-semibold text-[#166534]">
                          Answer: {q.finalAnswer}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      {/* Sequential Previous / Next Topic Footer Navigation */}
      {prevTopic || nextTopic ? (
        <nav
          aria-label="Sequential topic navigation"
          className="grid grid-cols-1 gap-3 border-t border-[#E7DEC8] pt-5 sm:grid-cols-2"
        >
          <div>
            {prevTopic ? (
              <Link
                href={prevTopic.route}
                className="group flex items-center gap-3 rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] p-4 transition-colors hover:border-[#C89B6E] hover:bg-[#F7F3EB]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#6B5B4E] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#29211B]" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#6B5B4E]">
                    Previous Topic
                  </div>
                  <div className="truncate text-sm font-semibold text-[#29211B]">
                    {prevTopic.title}
                  </div>
                </div>
              </Link>
            ) : null}
          </div>

          <div>
            {nextTopic ? (
              <Link
                href={nextTopic.route}
                className="group flex items-center justify-end gap-3 rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] p-4 text-right transition-colors hover:border-[#FB923C] hover:bg-[#FFEDD5]/40"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-[#6B5B4E]">
                    <span>Next Topic</span>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: getModuleTheme(nextTopic.moduleId)
                          .dotColor,
                      }}
                    />
                  </div>
                  <div className="truncate text-sm font-semibold text-[#29211B]">
                    {nextTopic.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#EA580C] transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
