'use client';

import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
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
  { bg: string; border: string; text: string }
> = {
  Easy: {
    bg: '#DCFCE7',
    border: '#16A34A',
    text: '#166534',
  },
  Medium: {
    bg: '#FEF3C7',
    border: '#D97706',
    text: '#92400E',
  },
  Hard: {
    bg: '#FEE2E2',
    border: '#DC2626',
    text: '#991B1B',
  },
};

export function TopicTabs({
  simulationSlot,
  studyData,
  defaultTab = 'simulation',
  theoryBannerSlot,
  theoryFooterSlot,
}: TopicTabsProps) {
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
    <div className="space-y-4">
      {/* Tab Navigation Bar */}
      <div
        role="tablist"
        aria-label="Topic workspace sections"
        className="flex flex-wrap gap-1 border-b border-[#E2E0D8]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'simulation'}
          onClick={() => setActiveTab('simulation')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'simulation'
              ? 'border-[#18181B] text-[#18181B]'
              : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <Play className="h-4 w-4" />
          <span>Interactive Simulation</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'theory'}
          onClick={() => setActiveTab('theory')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'theory'
              ? 'border-[#18181B] text-[#18181B]'
              : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Intuition &amp; Step-by-Step Dry Run</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'exam'}
          onClick={() => setActiveTab('exam')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'exam'
              ? 'border-[#18181B] text-[#18181B]'
              : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>
            Sample Exam Questions &amp; Answers (
            {studyData.examQuestions.length})
          </span>
        </button>
      </div>

      {/* Tab 1: Interactive Simulation */}
      {activeTab === 'simulation' ? (
        <div role="tabpanel">{simulationSlot}</div>
      ) : null}

      {/* Tab 2: Intuition & Step-by-Step Dry Run */}
      {activeTab === 'theory' ? (
        <div role="tabpanel" className="space-y-5">
          {theoryBannerSlot}
          {/* Concept Breakdown */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5 lg:col-span-7">
              <h2 className="text-base font-semibold text-[#18181B]">
                Core Intuition
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
                {studyData.intuition.summary}
              </p>

              <div className="mt-4 rounded-md border border-[#2563EB]/30 bg-[#DBEAFE]/50 p-3.5">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#1E40AF]">
                  Key Exam Insight
                </div>
                <p className="mt-1 text-sm text-[#1E3A8A]">
                  {studyData.intuition.keyIdea}
                </p>
              </div>

              <h3 className="mt-5 text-sm font-semibold text-[#18181B]">
                How the Algorithm Executes
              </h3>
              <ol className="mt-2 space-y-2">
                {studyData.intuition.stepsOverview.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-[#44403C]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#E2E0D8] bg-[#F3F2EE] font-mono text-xs font-semibold text-[#18181B]">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Complexity & Pitfalls */}
            <aside className="space-y-4 lg:col-span-5">
              <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
                <h2 className="flex items-center gap-2 text-base font-semibold text-[#18181B]">
                  <Clock className="h-4 w-4 text-[#57534E]" />
                  <span>Time &amp; Space Complexity</span>
                </h2>

                <div className="mt-3 overflow-hidden rounded-md border border-[#E2E0D8]">
                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y divide-[#E2E0D8]">
                      {studyData.complexity.best ? (
                        <tr>
                          <th className="bg-[#F3F2EE] px-3 py-2 font-medium text-[#44403C]">
                            Best Case
                          </th>
                          <td className="px-3 py-2 font-mono font-semibold text-[#18181B]">
                            {studyData.complexity.best}
                          </td>
                        </tr>
                      ) : null}
                      <tr>
                        <th className="bg-[#F3F2EE] px-3 py-2 font-medium text-[#44403C]">
                          Average Case
                        </th>
                        <td className="px-3 py-2 font-mono font-semibold text-[#18181B]">
                          {studyData.complexity.average}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F3F2EE] px-3 py-2 font-medium text-[#44403C]">
                          Worst Case
                        </th>
                        <td className="px-3 py-2 font-mono font-semibold text-[#18181B]">
                          {studyData.complexity.worst}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F3F2EE] px-3 py-2 font-medium text-[#44403C]">
                          <span className="inline-flex items-center gap-1">
                            <Cpu className="h-3.5 w-3.5" />
                            <span>Aux Space</span>
                          </span>
                        </th>
                        <td className="px-3 py-2 font-mono font-semibold text-[#18181B]">
                          {studyData.complexity.space}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
                  {studyData.complexity.notes}
                </p>
              </section>

              <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
                <h2 className="flex items-center gap-2 text-base font-semibold text-[#18181B]">
                  <AlertTriangle className="h-4 w-4 text-[#D97706]" />
                  <span>Common Exam Pitfalls</span>
                </h2>
                <ul className="mt-3 space-y-2">
                  {studyData.intuition.pitfalls.map((pitfall, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-[#44403C]"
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

          {/* Worked Hand-Trace Dry-Run Table */}
          <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold text-[#18181B]">
                {studyData.dryRun.title}
              </h2>
              <span className="font-mono text-xs text-[#57534E]">
                Hand-Trace Table
              </span>
            </div>
            <p className="mt-1 text-sm text-[#44403C]">
              {studyData.dryRun.inputDescription}
            </p>

            <div className="mt-4 overflow-x-auto rounded-md border border-[#E2E0D8]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E0D8] bg-[#F3F2EE]">
                    {studyData.dryRun.columns.map((col, idx) => (
                      <th
                        key={idx}
                        className="px-3 py-2.5 font-mono font-semibold text-[#18181B]"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E0D8]">
                  {studyData.dryRun.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={
                        rIdx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FAF9F6]'
                      }
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="whitespace-nowrap px-3 py-2 font-mono text-[#334155]"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 rounded-md border border-[#16A34A]/30 bg-[#DCFCE7]/50 px-3.5 py-2.5 text-xs text-[#166534]">
              <span className="font-semibold">Dry-Run Result: </span>
              {studyData.dryRun.conclusion}
            </div>
          </section>
          {theoryFooterSlot}
        </div>
      ) : null}

      {/* Tab 3: Sample Exam Questions & Answers */}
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
                className="overflow-hidden rounded-lg border border-[#E2E0D8] bg-[#FFFFFF]"
              >
                <button
                  type="button"
                  onClick={() => toggleQuestion(q.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left hover:bg-[#FAF9F6]"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#57534E]">
                        Q{index + 1}
                      </span>
                      <span
                        className="rounded border px-2 py-0.5 font-mono text-[11px] font-semibold"
                        style={{
                          backgroundColor: diffStyle.bg,
                          borderColor: diffStyle.border,
                          color: diffStyle.text,
                        }}
                      >
                        {q.difficulty}
                      </span>
                      {q.marks ? (
                        <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] text-[#44403C]">
                          {q.marks}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="text-sm font-medium leading-relaxed text-[#18181B]">
                      {q.question}
                    </h3>
                  </div>

                  <span className="mt-1 shrink-0 text-[#57534E]">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isOpen ? (
                  <div className="border-t border-[#E2E0D8] bg-[#FAF9F6] px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleHint(q.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          showHint
                            ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                            : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSolution(q.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          showSolution
                            ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                            : 'border-[#18181B] bg-[#18181B] text-[#FFFFFF] hover:bg-[#27272A]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {showSolution
                            ? 'Hide Step-by-Step Solution'
                            : 'Reveal Step-by-Step Solution'}
                        </span>
                      </button>
                    </div>

                    {showHint ? (
                      <div className="mt-3 rounded-md border border-[#D97706]/40 bg-[#FEF3C7]/60 px-3.5 py-2.5 text-xs leading-relaxed text-[#78350F]">
                        <span className="font-semibold">Hint: </span>
                        {q.hint}
                      </div>
                    ) : null}

                    {showSolution ? (
                      <div className="mt-3 space-y-3 rounded-md border border-[#E2E0D8] bg-[#FFFFFF] p-4">
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Step-by-Step Solution
                        </div>
                        <ol className="space-y-2">
                          {q.solutionSteps.map((step, sIdx) => (
                            <li
                              key={sIdx}
                              className="flex items-start gap-2.5 text-xs leading-relaxed text-[#18181B]"
                            >
                              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#F3F2EE] font-mono text-[10px] font-semibold text-[#44403C]">
                                {sIdx + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                        <div className="rounded border border-[#16A34A]/40 bg-[#DCFCE7]/60 px-3 py-2 font-mono text-xs font-semibold text-[#166534]">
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
    </div>
  );
}
