'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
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
      <header className="overflow-hidden rounded-xl border border-[#E7DEC8] border-t-4 border-t-[#D97706] bg-[#FFFFFF]">
        <div className="border-b border-[#E7DEC8] bg-[#FEF0C7] px-5 py-3">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#D97706] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Exam Prep · Master Cheat Sheet &amp; Quiz</span>
          </div>
        </div>
        <div className="p-5">
          <h1 className="text-xl font-bold tracking-tight text-[#29211B]">
            Complexity, Comparisons &amp; Practice Quiz
          </h1>
          <p className="mt-1 text-sm text-[#6B5B4E]">
            Master reference across all 14 CSE246 final syllabus topics paired
            with a 15-question mixed multiple-choice and dry-run trace quiz.
          </p>
        </div>
      </header>

      {/* Quick Algorithm Selector Matrix */}
      <section className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E7DEC8] border-t-4 border-t-[#F59E0B] bg-[#FFFFFF] p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#B45309]">
            MST Selection (L-15)
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-[#29211B]">
            <li>
              <strong>Sparse / Edge List:</strong> Kruskal <code>O(E log E)</code>
            </li>
            <li>
              <strong>Dense / Adj List:</strong> Prim <code>O((V+E) log V)</code>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#E7DEC8] border-t-4 border-t-[#FB923C] bg-[#FFFFFF] p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#C2410C]">
            Shortest Paths (L-16, L-17)
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-[#29211B]">
            <li>
              <strong>Non-negative SSSP:</strong> Dijkstra <code>O((V+E) log V)</code>
            </li>
            <li>
              <strong>Negative edges / cycles:</strong> Bellman–Ford <code>O(VE)</code>
            </li>
            <li>
              <strong>All-Pairs (small V):</strong> Floyd–Warshall <code>O(V&sup3;)</code>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#E7DEC8] border-t-4 border-t-[#C89B6E] bg-[#FFFFFF] p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#7C4A1D]">
            Search &amp; Pruning (Mod 3)
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-[#29211B]">
            <li>
              <strong>Valid / All states:</strong> Backtracking (DFS + feasibility)
            </li>
            <li>
              <strong>Optimal value:</strong> Branch &amp; Bound (Best-First UB)
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#E7DEC8] border-t-4 border-t-[#D97742] bg-[#FFFFFF] p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#9A3412]">
            Strings &amp; NP (Mod 4)
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-[#29211B]">
            <li>
              <strong>Linear matching:</strong> KMP <code>O(n+m)</code> via LPS
            </li>
            <li>
              <strong>NPC Proof:</strong> <code>X ∈ NP</code> &amp;{' '}
              <code>NPC Y &le;_p X</code>
            </li>
          </ul>
        </div>
      </section>

      {/* Master Complexity & Algorithm Selector Table */}
      <section className="overflow-hidden rounded-xl border border-[#E7DEC8] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DEC8] bg-[#F5E9DC] px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-[#29211B]">
              Master Complexity &amp; Algorithm Selector Table (All 14 Topics)
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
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
                    : 'border-[#E7DEC8] bg-[#FFFFFF] text-[#6B5B4E] hover:bg-[#FBF8F3]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E7DEC8] bg-[#FBF8F3]">
                <th className="px-4 py-2.5 font-semibold text-[#29211B]">
                  Topic
                </th>
                <th className="px-4 py-2.5 font-semibold text-[#29211B]">
                  Paradigm
                </th>
                <th className="px-4 py-2.5 font-semibold text-[#29211B]">
                  Time Complexity
                </th>
                <th className="px-4 py-2.5 font-semibold text-[#29211B]">
                  Space
                </th>
                <th className="px-4 py-2.5 font-semibold text-[#29211B]">
                  Negative Weights / Cycles
                </th>
                <th className="px-4 py-2.5 font-semibold text-[#29211B]">
                  Key Exam Trap
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DEC8]">
              {visibleRows.map((row, idx) => {
                const modTheme = getModuleTheme(row.moduleId);
                return (
                  <tr
                    key={row.topicId}
                    className={idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FBF8F3]'}
                  >
                    <td
                      className="border-l-4 px-4 py-2.5"
                      style={{ borderLeftColor: modTheme.accent }}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={row.route}
                          className="font-semibold text-[#29211B] hover:text-[#B45309] hover:underline"
                        >
                          {row.title}
                        </Link>
                        {row.isCodeTopic ? (
                          <span className="rounded border border-[#F59E0B] bg-[#FFEDD5] px-1.5 py-0.5 text-[10px] font-bold text-[#C2410C]">
                            CODE
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-[#6B5B4E]">{row.paradigm}</td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-[#29211B]">
                      {row.timeComplexity}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[#6B5B4E]">
                      {row.spaceComplexity}
                    </td>
                    <td className="px-4 py-2.5 text-[#6B5B4E]">
                      {row.negWeightsOrCycles}
                    </td>
                    <td className="px-4 py-2.5 text-[#29211B]">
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
      <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FEF3C7]/35 print:border-[#D97706] print:bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F59E0B]/40 bg-[#FEF3C7] px-5 py-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#D97706]" />
            <h2 className="text-base font-bold text-[#92400E]">
              Night-Before-Exam Golden Rules (8 Mistakes to Avoid)
            </h2>
          </div>
          <span className="rounded border border-[#D97706]/40 bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
            Dec 19 Final Checklist
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
          {NIGHT_BEFORE_GOLDEN_RULES.map((rule) => (
            <div
              key={rule.number}
              className="rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] p-3.5"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D97706] font-mono text-[11px] font-bold text-[#FFFFFF]">
                  {rule.number}
                </span>
                <h3 className="text-xs font-bold text-[#29211B]">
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
      <section className="rounded-xl border border-[#E7DEC8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E7DEC8] pb-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[#D97706]" />
              <h2 className="text-base font-bold text-[#29211B]">
                Interactive Mixed Practice Quiz (15 Questions)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#6B5B4E]">
              Multiple-choice and dry-run trace questions across Modules 1–4.
              Select an answer for instant grading and step-by-step reasoning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-lg border border-[#E7DEC8] bg-[#FBF8F3] px-3.5 py-2 font-mono text-xs text-[#29211B]">
              <span>
                Answered:{' '}
                <strong>
                  {quizStats.answered} / {quizStats.total}
                </strong>
              </span>
              <span className="text-[#C89B6E]">|</span>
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#29211B] hover:bg-[#F5E9DC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry Quiz</span>
            </button>
          </div>
        </div>

        {/* Quiz Filter Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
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
                  : 'border-[#E7DEC8] bg-[#FBF8F3] text-[#6B5B4E] hover:bg-[#F5E9DC]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Question Cards */}
        <div className="mt-4 space-y-4">
          {visibleQuizQuestions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#E7DEC8] bg-[#FBF8F3] p-6 text-center text-xs text-[#6B5B4E]">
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
                  className="rounded-xl border border-[#E7DEC8] bg-[#F7F3EB] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#29211B]">
                        Q{qNumber}
                      </span>
                      <span className="rounded border border-[#E7DEC8] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6B5B4E]">
                        {q.topicTag}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          q.type === 'Dry-Run Trace'
                            ? 'border-[#D97706]/50 bg-[#FEF3C7] text-[#78350F]'
                            : 'border-[#C89B6E] bg-[#F5E9DC] text-[#7C4A1D]'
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

                  <h3 className="mt-2 text-sm font-semibold leading-relaxed text-[#29211B]">
                    {q.question}
                  </h3>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const letter = String.fromCharCode(65 + optIdx);
                      const isUserPick = picked === optIdx;
                      const isTrueOption = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-[#E7DEC8] bg-[#FFFFFF] text-[#29211B] hover:bg-[#FEF3C7]/50';
                      if (isAnswered) {
                        if (isTrueOption) {
                          btnStyle =
                            'border-[#16A34A] bg-[#DCFCE7] font-semibold text-[#166534]';
                        } else if (isUserPick) {
                          btnStyle =
                            'border-[#DC2626] bg-[#FEE2E2] font-semibold text-[#991B1B]';
                        } else {
                          btnStyle =
                            'border-[#E7DEC8] bg-[#FFFFFF] text-[#6B5B4E] opacity-75';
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
                    <div className="mt-3 rounded-lg border border-[#E7DEC8] border-l-4 border-l-[#D97706] bg-[#FFFFFF] px-3.5 py-2.5 text-xs leading-relaxed text-[#29211B]">
                      <span className="font-semibold text-[#78350F]">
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
      </section>
    </div>
  );
}
