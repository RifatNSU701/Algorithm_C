'use client';

import { useMemo, useState } from 'react';
import { Check, Crown } from 'lucide-react';
import {
  N_QUEENS_CPP,
  N_QUEENS_PSEUDOCODE,
  generateNQueensSteps,
} from '@/algorithms/nQueens';
import { N_QUEENS_STUDY_DATA } from '@/data/module3';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { StateSpaceTree } from '@/components/visualizers/StateSpaceTree';

export function NQueensVisualizer() {
  const topic = getTopicByRoute('/backtracking/n-queens');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [boardSize, setBoardSize] = useState<number>(4);
  const [findAll, setFindAll] = useState<boolean>(false);

  const steps = useMemo(
    () => generateNQueensSteps(boardSize, findAll),
    [boardSize, findAll]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'Backtracking'}
              </span>
              <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                Code + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Time O(N!)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              N-Queens Problem
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Place <code>N</code> queens row-by-row with O(1) column, main
              diagonal (<code>r - c</code>), and anti-diagonal (<code>r + c</code>)
              pruning.
            </p>
          </div>

          {topic ? (
            <button
              type="button"
              onClick={() => toggleStudied(topic.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                studied
                  ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                  : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#18181B] hover:bg-[#F3F2EE]'
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              <span>{studied ? 'Marked as Studied' : 'Mark as Studied'}</span>
            </button>
          ) : null}
        </div>
      </header>

      <TopicTabs
        studyData={N_QUEENS_STUDY_DATA}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={N_QUEENS_PSEUDOCODE}
            cppCode={N_QUEENS_CPP}
            defaultCodeTab="cpp"
            inputControls={
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Board Size:
                  </span>
                  {[4, 5, 6].map((nVal) => (
                    <button
                      key={nVal}
                      type="button"
                      onClick={() => setBoardSize(nVal)}
                      className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                        boardSize === nVal
                          ? 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#44403C] hover:bg-[#F3F2EE]'
                      }`}
                    >
                      N = {nVal}
                    </button>
                  ))}
                </div>

                <div
                  className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
                  role="group"
                  aria-label="Solution search mode"
                >
                  <button
                    type="button"
                    onClick={() => setFindAll(false)}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      !findAll
                        ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                        : 'text-[#57534E] hover:text-[#18181B]'
                    }`}
                  >
                    Stop at First Solution
                  </button>
                  <button
                    type="button"
                    onClick={() => setFindAll(true)}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      findAll
                        ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                        : 'text-[#57534E] hover:text-[#18181B]'
                    }`}
                  >
                    Find All Solutions
                  </button>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              const n = s.n;
              const cellPx = n === 4 ? 64 : n === 5 ? 54 : 46;
              const boardPx = n * cellPx;

              return (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                  {/* Interactive N x N Chessboard with Attack Rays */}
                  <div className="flex flex-col items-center justify-start overflow-x-auto rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3.5 xl:col-span-5">
                    <div className="mb-2 flex w-full items-center justify-between font-mono text-xs">
                      <span className="font-semibold text-[#18181B]">
                        {n} &times; {n} Chessboard
                      </span>
                      <span className="text-[#57534E]">
                        Row {Math.min(s.row, n)} / {n}
                      </span>
                    </div>

                    <div
                      className="relative overflow-hidden rounded border-2 border-[#475569]"
                      style={{ width: boardPx, height: boardPx }}
                    >
                      <div
                        className="grid"
                        style={{
                          gridTemplateColumns: `repeat(${n}, ${cellPx}px)`,
                          gridTemplateRows: `repeat(${n}, ${cellPx}px)`,
                        }}
                      >
                        {Array.from({ length: n * n }, (_, idx) => {
                          const r = Math.floor(idx / n);
                          const c = idx % n;
                          const isDark = (r + c) % 2 === 1;
                          const hasQueen = s.board[r] === c;
                          const isAttempt =
                            s.attempt &&
                            s.attempt.row === r &&
                            s.attempt.col === c;
                          const isAttackedByAttempt =
                            s.attempt &&
                            !s.attempt.safe &&
                            s.attempt.attackers.some(
                              (a) => a.row === r && a.col === c
                            );

                          let bgClass = isDark ? 'bg-[#EAE8E1]' : 'bg-[#FFFFFF]';
                          if (s.isSolutionStep && hasQueen) {
                            bgClass = 'bg-[#DCFCE7] ring-1 ring-inset ring-[#16A34A]';
                          } else if (isAttempt && s.attempt?.safe) {
                            bgClass = 'bg-[#FEF3C7] ring-2 ring-inset ring-[#D97706]';
                          } else if (isAttempt && !s.attempt?.safe) {
                            bgClass = 'bg-[#FEE2E2] ring-2 ring-inset ring-[#DC2626]';
                          } else if (isAttackedByAttempt) {
                            bgClass = 'bg-[#FEE2E2]/80';
                          } else if (hasQueen) {
                            bgClass = 'bg-[#DBEAFE]';
                          } else if (r === s.row && s.row < n) {
                            bgClass = isDark ? 'bg-[#FEF3C7]/45' : 'bg-[#FEF3C7]/25';
                          }

                          return (
                            <div
                              key={`${r}-${c}`}
                              className={`relative flex items-center justify-center border border-[#E2E0D8]/70 transition-colors ${bgClass}`}
                              style={{ width: cellPx, height: cellPx }}
                            >
                              {hasQueen ? (
                                <Crown
                                  className={`h-6 w-6 ${
                                    s.isSolutionStep
                                      ? 'text-[#16A34A]'
                                      : isAttackedByAttempt
                                        ? 'text-[#DC2626]'
                                        : isAttempt
                                          ? 'text-[#D97706]'
                                          : 'text-[#2563EB]'
                                  }`}
                                />
                              ) : isAttempt && !s.attempt?.safe ? (
                                <span className="font-mono text-base font-bold text-[#DC2626]">
                                  &times;
                                </span>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>

                      {/* Red Attack Rays SVG Overlay on Conflict */}
                      {s.attempt &&
                      !s.attempt.safe &&
                      s.attempt.attackers.length > 0 ? (
                        <svg
                          width={boardPx}
                          height={boardPx}
                          viewBox={`0 0 ${boardPx} ${boardPx}`}
                          className="pointer-events-none absolute inset-0"
                          aria-hidden="true"
                        >
                          {s.attempt.attackers.map((atk, idx) => {
                            const x1 = atk.col * cellPx + cellPx / 2;
                            const y1 = atk.row * cellPx + cellPx / 2;
                            const x2 = s.attempt!.col * cellPx + cellPx / 2;
                            const y2 = s.attempt!.row * cellPx + cellPx / 2;
                            return (
                              <line
                                key={idx}
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                stroke="#DC2626"
                                strokeWidth={2.5}
                                strokeDasharray="5 3"
                              />
                            );
                          })}
                        </svg>
                      ) : null}
                    </div>

                    <div className="mt-2.5 text-center font-mono text-[11px] text-[#57534E]">
                      {s.attempt && !s.attempt.safe
                        ? `Conflict: ${s.attempt.conflictReasons.join(', ')}`
                        : s.isSolutionStep
                          ? `Valid placement: [${s.board.join(', ')}]`
                          : 'Blue = placed queens | Amber = active row'}
                    </div>
                  </div>

                  {/* Partial State-Space Tree */}
                  <div className="xl:col-span-7">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                      <span className="font-semibold text-[#18181B]">
                        Partial State-Space Tree
                      </span>
                      {s.treeCondensed ? (
                        <span className="text-[10px] text-[#57534E]">
                          Active branches &amp; solutions shown
                        </span>
                      ) : null}
                    </div>
                    <StateSpaceTree
                      nodes={s.treeNodes}
                      activeNodeId={s.activeNodeId}
                      nodeWidth={96}
                      horizontalGap={12}
                      verticalGap={52}
                      maxHeightClassName="max-h-[360px]"
                      caption="Pruned conflict branches stamped X (Conflict) immediately"
                    />
                  </div>
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              return (
                <div className="space-y-4">
                  {/* Counters & Trackers */}
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4">
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Current (row, col)</div>
                      <div className="mt-0.5 text-sm font-semibold text-[#18181B]">
                        ({s.row}, {s.col === null ? '-' : s.col})
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Checks</div>
                      <div className="mt-0.5 text-sm font-semibold text-[#18181B]">
                        {s.nodesExplored}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Backtracks</div>
                      <div className="mt-0.5 text-sm font-semibold text-[#D97706]">
                        {s.backtracks}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Solutions Found</div>
                      <div className="mt-0.5 text-sm font-semibold text-[#166534]">
                        {s.solutions.length}
                      </div>
                    </div>
                  </div>

                  {/* Attack Trackers */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase text-[#57534E]">
                        cols[] (0..{s.n - 1})
                      </div>
                      <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                        {s.cols.map((occ, c) => (
                          <span
                            key={c}
                            className={`rounded border px-1.5 py-0.5 ${
                              occ
                                ? 'border-[#2563EB] bg-[#DBEAFE] font-semibold text-[#1E40AF]'
                                : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#78716C]'
                            }`}
                          >
                            {c}:{occ ? 'T' : 'F'}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase text-[#57534E]">
                        diag1[] (r - c)
                      </div>
                      <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                        {s.diag1.map((occ, idx) => (
                          <span
                            key={idx}
                            className={`rounded border px-1.5 py-0.5 ${
                              occ
                                ? 'border-[#2563EB] bg-[#DBEAFE] font-semibold text-[#1E40AF]'
                                : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#78716C]'
                            }`}
                          >
                            {idx - (s.n - 1)}:{occ ? 'T' : 'F'}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase text-[#57534E]">
                        diag2[] (r + c)
                      </div>
                      <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                        {s.diag2.map((occ, idx) => (
                          <span
                            key={idx}
                            className={`rounded border px-1.5 py-0.5 ${
                              occ
                                ? 'border-[#2563EB] bg-[#DBEAFE] font-semibold text-[#1E40AF]'
                                : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#78716C]'
                            }`}
                          >
                            {idx}:{occ ? 'T' : 'F'}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Solutions List */}
                  <div>
                    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Recorded Solutions (column index per row)
                    </div>
                    <div className="min-h-[42px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                      {s.solutions.length === 0 ? (
                        <span className="text-[#94A3B8]">
                          No complete board solution found yet...
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {s.solutions.map((sol, idx) => (
                            <span
                              key={idx}
                              className="rounded border border-[#16A34A]/50 bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#166534]"
                            >
                              #{idx + 1}: [{sol.join(', ')}]
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            }}
          />
        }
      />
    </div>
  );
}
