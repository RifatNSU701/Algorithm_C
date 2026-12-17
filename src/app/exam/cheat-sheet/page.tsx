'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  DECISION_GUIDE_RULES,
  MASTER_CHEAT_SHEET_ROWS,
  MIXED_PRACTICE_QUIZ,
  NIGHT_BEFORE_GOLDEN_RULES,
} from '@/data/examPrep';
import { getModuleTheme } from '@/lib/moduleTheme';

type TableScope = 'all' | 'code' | 'theory';
type QuizFilter = 'all' | 'unanswered' | 'incorrect';

export default function CheatSheetPage() {
  const [tableScope, setTableScope] = useState<TableScope>('all');
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [quizFilter, setQuizFilter] = useState<QuizFilter>('all');

  const visibleRows = useMemo(() => {
    if (tableScope === 'code') {
      return MASTER_CHEAT_SHEET_ROWS.filter((r) => r.isCodeTopic);
    }
    if (tableScope === 'theory') {
      return MASTER_CHEAT_SHEET_ROWS.filter((r) => !r.isCodeTopic);
    }
    return MASTER_CHEAT_SHEET_ROWS;
  }, [tableScope]);

  const quizStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of MIXED_PRACTICE_QUIZ) {
      const picked = selectedAnswers[q.id];
      if (picked !== undefined) {
        answered += 1;
        if (picked === q.correctIndex) correct += 1;
      }
    }
    const accuracy =
      answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return {
      total: MIXED_PRACTICE_QUIZ.length,
      answered,
      correct,
      accuracy,
    };
  }, [selectedAnswers]);

  const visibleQuizQuestions = useMemo(() => {
    return MIXED_PRACTICE_QUIZ.filter((q) => {
      const picked = selectedAnswers[q.id];
      if (quizFilter === 'unanswered') return picked === undefined;
      if (quizFilter === 'incorrect') {
        return picked !== undefined && picked !== q.correctIndex;
      }
      return true;
    });
  }, [quizFilter, selectedAnswers]);

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (selectedAnswers[questionId] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="overflow-hidden rounded-xl border border-[#E6D9C3] border-t-4 border-t-[#D97706] bg-[#FFFFFF]">
        <div className="border-b border-[#E6D9C3] bg-[#FEF0C7] px-5 py-3">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#D97706] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Exam Prep · Night-Before-Final Cheat Sheet &amp; Quiz</span>
          </div>
        </div>
        <div className="p-5">
          <h1 className="text-xl font-bold tracking-tight text-[#261C14]">
            Which Algorithm to Pick, Master Table &amp; Practice Quiz
          </h1>
          <p className="mt-1 text-sm text-[#5C4938]">
            One clean review sheet covering all 14 CSE246 final topics—plain-English
            problem selector, complexities, key traps, and 15 exam-style questions.
          </p>
        </div>
      </header>

      {/* Which Algorithm Should I Pick? Quick Decision Guide */}
      <section className="overflow-hidden rounded-xl border border-[#FB923C] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FB923C]/40 bg-[#FFEDD5] px-5 py-3">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#EA580C]" />
            <h2 className="text-base font-bold text-[#9A3412]">
              Which Algorithm Should I Pick? (Plain-English Decision Guide)
            </h2>
          </div>
          <span className="rounded-full bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#EA580C]">
            Read Goal → Pick Tool
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2 lg:grid-cols-3">
          {DECISION_GUIDE_RULES.map((rule) => {
            const modTheme = getModuleTheme(rule.moduleId);
            return (
              <Link
                key={rule.id}
                href={rule.route}
                className="group flex flex-col justify-between rounded-lg border border-[#E6D9C3] border-l-4 bg-[#FAF3EA] p-3.5 transition-colors hover:bg-[#FEF3C7]/45"
                style={{ borderLeftColor: modTheme.accent }}
              >
                <div>
                  <div className="text-xs font-semibold leading-relaxed text-[#5C4938]">
                    {rule.whenYouNeed}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#261C14] group-hover:text-[#EA580C]">
                      &rarr; {rule.pickAlgorithm}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C4938] group-hover:text-[#EA580C]" />
                  </div>
                </div>
                <div className="mt-2.5 border-t border-[#E6D9C3] pt-2 text-[11px] leading-relaxed text-[#5C4938]">
                  <span className="mr-1.5 inline-block rounded bg-[#FFFFFF] px-1.5 py-0.5 font-mono font-bold text-[#261C14] ring-1 ring-[#E6D9C3]">
                    {rule.complexity}
                  </span>
                  {rule.why}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Night-Before-Final Master Comparison Table */}
      <section className="overflow-hidden rounded-xl border border-[#C49A6C] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6D9C3] bg-[#F4E7D8] px-5 py-3">
          <div>
            <h2 className="text-base font-bold text-[#261C14]">
              Night-Before-Final Master Comparison Table (All 14 Topics)
            </h2>
            <p className="text-xs text-[#5C4938]">
              Color-coded left border matches each module in the sidebar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All 14' },
                { id: 'code', label: 'Must-Code 8' },
                { id: 'theory', label: 'Theory & Dry-Run 6' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTableScope(tab.id)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  tableScope === tab.id
                    ? 'border-[#78350F] bg-[#78350F] text-[#FFFFFF]'
                    : 'border-[#E6D9C3] bg-[#FFFFFF] text-[#5C4938] hover:bg-[#FAF3EA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6D9C3] bg-[#FAF3EA]">
                <th className="px-4 py-2.5 font-bold text-[#261C14]">
                  Algorithm
                </th>
                <th className="px-4 py-2.5 font-bold text-[#261C14]">
                  One-Line Idea
                </th>
                <th className="px-4 py-2.5 font-bold text-[#261C14]">
                  Time Complexity
                </th>
                <th className="px-4 py-2.5 font-bold text-[#261C14]">
                  Space Complexity
                </th>
                <th className="px-4 py-2.5 font-bold text-[#261C14]">
                  Key Exam Rule / Trap
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6D9C3]">
              {visibleRows.map((row, idx) => {
                const modTheme = getModuleTheme(row.moduleId);
                return (
                  <tr
                    key={row.topicId}
                    className={idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FBF7F0]'}
                  >
                    <td
                      className="border-l-4 px-4 py-2.5 align-top"
                      style={{ borderLeftColor: modTheme.accent }}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={row.route}
                          className="font-bold text-[#261C14] hover:text-[#EA580C] hover:underline"
                        >
                          {row.title}
                        </Link>
                        {row.isCodeTopic ? (
                          <span className="rounded border border-[#F59E0B] bg-[#FFEDD5] px-1.5 py-0.5 text-[10px] font-bold text-[#9A3412]">
                            CODE
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#5C4938]">
                        {row.negWeightsOrCycles}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 align-top leading-relaxed text-[#261C14]">
                      {row.oneLineIdea}
                    </td>
                    <td className="px-4 py-2.5 align-top font-mono font-semibold text-[#261C14]">
                      {row.timeComplexity}
                    </td>
                    <td className="px-4 py-2.5 align-top font-mono text-[#5C4938]">
                      {row.spaceComplexity}
                    </td>
                    <td className="px-4 py-2.5 align-top leading-relaxed text-[#261C14]">
                      {row.keyExamTrap}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Printable-Friendly Night-Before-Exam Golden Rules */}
      <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FEF3C7]/35 print:border-[#C88A04] print:bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F59E0B]/40 bg-[#FEF3C7] px-5 py-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#C88A04]" />
            <h2 className="text-base font-bold text-[#92400E]">
              Night-Before-Exam Golden Rules (8 Mistakes to Avoid)
            </h2>
          </div>
          <span className="rounded-full bg-[#FDE68A] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#92400E]">
            Dec 19 Final Checklist
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
          {NIGHT_BEFORE_GOLDEN_RULES.map((rule) => (
            <div
              key={rule.number}
              className="rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] p-3.5"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C88A04] font-mono text-[11px] font-bold text-[#FFFFFF]">
                  {rule.number}
                </span>
                <h3 className="text-xs font-bold text-[#261C14]">
                  {rule.topic}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#991B1B]">
                <strong className="font-semibold">Trap:</strong> {rule.mistake}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#166534]">
                <strong className="font-semibold">Fix:</strong> {rule.fix}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 15-Question Mixed Practice Quiz */}
      <section className="overflow-hidden rounded-xl border border-[#D97742] bg-[#FFFFFF]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#D97742]/40 bg-[#FDE8D7] px-5 py-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[#B45309]" />
              <h2 className="text-base font-bold text-[#7C2D12]">
                Interactive Mixed Practice Quiz (15 Questions)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#5C4938]">
              Multiple-choice and dry-run trace questions across Modules 1–4.
              Pick an option for instant grading and step-by-step reasoning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] px-3.5 py-2 font-mono text-xs text-[#261C14]">
              <span>
                Answered:{' '}
                <strong>
                  {quizStats.answered} / {quizStats.total}
                </strong>
              </span>
              <span className="text-[#C49A6C]">|</span>
              <span className="text-[#166534]">
                Score:{' '}
                <strong>
                  {quizStats.correct} / {quizStats.total}
                </strong>{' '}
                ({quizStats.accuracy}%)
              </span>
            </div>

            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#261C14] hover:bg-[#FAF3EA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry Quiz</span>
            </button>
          </div>
        </div>

        <div className="p-5">
          {/* Quiz Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${MIXED_PRACTICE_QUIZ.length})` },
                {
                  id: 'unanswered',
                  label: `Unanswered (${MIXED_PRACTICE_QUIZ.length - quizStats.answered})`,
                },
                {
                  id: 'incorrect',
                  label: `Incorrect (${quizStats.answered - quizStats.correct})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setQuizFilter(f.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  quizFilter === f.id
                    ? 'border-[#EA580C] bg-[#EA580C] text-[#FFFFFF]'
                    : 'border-[#E6D9C3] bg-[#FBF7F0] text-[#5C4938] hover:bg-[#F4E7D8]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Question Cards */}
          <div className="mt-4 space-y-4">
            {visibleQuizQuestions.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E6D9C3] bg-[#FAF3EA] p-6 text-center text-xs text-[#5C4938]">
                No questions match this filter.
              </div>
            ) : (
              visibleQuizQuestions.map((q) => {
                const qNumber =
                  MIXED_PRACTICE_QUIZ.findIndex((item) => item.id === q.id) + 1;
                const picked = selectedAnswers[q.id];
                const isAnswered = picked !== undefined;
                const isCorrect = isAnswered && picked === q.correctIndex;

                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-[#E6D9C3] bg-[#FAF3EA] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#261C14]">
                          Q{qNumber}
                        </span>
                        <span className="rounded border border-[#E6D9C3] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5C4938]">
                          {q.topicTag}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            q.type === 'Dry-Run Trace'
                              ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
                              : 'border-[#C49A6C] bg-[#F4E7D8] text-[#8B5A2B]'
                          }`}
                        >
                          {q.type}
                        </span>
                      </div>

                      {isAnswered ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            isCorrect
                              ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                              : 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Correct</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Incorrect</span>
                            </>
                          )}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-2 text-sm font-semibold leading-relaxed text-[#261C14]">
                      {q.question}
                    </h3>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const letter = String.fromCharCode(65 + optIdx);
                        const isUserPick = picked === optIdx;
                        const isTrueOption = optIdx === q.correctIndex;

                        let btnStyle =
                          'border-[#E6D9C3] bg-[#FFFFFF] text-[#261C14] hover:bg-[#FEF3C7]/50';
                        if (isAnswered) {
                          if (isTrueOption) {
                            btnStyle =
                              'border-[#16A34A] bg-[#DCFCE7] font-semibold text-[#166534]';
                          } else if (isUserPick) {
                            btnStyle =
                              'border-[#DC2626] bg-[#FEE2E2] font-semibold text-[#991B1B]';
                          } else {
                            btnStyle =
                              'border-[#E6D9C3] bg-[#FFFFFF] text-[#5C4938] opacity-75';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`flex items-start gap-2.5 rounded-md border px-3 py-2 text-left text-xs transition-colors ${btnStyle}`}
                          >
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-current/25 font-mono text-[10px] font-bold">
                              {letter}
                            </span>
                            <span className="leading-relaxed">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered ? (
                      <div className="mt-3 rounded-lg border border-[#E6D9C3] border-l-4 border-l-[#C88A04] bg-[#FFFFFF] px-3.5 py-2.5 text-xs leading-relaxed text-[#261C14]">
                        <span className="font-semibold text-[#92400E]">
                          Explanation:{' '}
                        </span>
                        {q.explanation}
                      </div>
                    ) : null}
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
