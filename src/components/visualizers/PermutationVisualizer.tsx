'use client';

import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  PERMUTATION_SWAP_CPP,
  PERMUTATION_SWAP_PSEUDOCODE,
  PERMUTATION_USED_CPP,
  PERMUTATION_USED_PSEUDOCODE,
  generatePermutationSteps,
  type PermutationMode,
} from '@/algorithms/permutation';
import { PERMUTATION_STUDY_DATA } from '@/data/module3';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { StateSpaceTree } from '@/components/visualizers/StateSpaceTree';

const PRESETS = ['AB', 'ABC', '123', 'ABCD'];

export function PermutationVisualizer() {
  const topic = getTopicByRoute('/backtracking/permutation');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [inputText, setInputText] = useState<string>('ABC');
  const [mode, setMode] = useState<PermutationMode>('swap');

  const steps = useMemo(
    () => generatePermutationSteps(inputText, mode),
    [inputText, mode]
  );

  const pseudocode =
    mode === 'swap' ? PERMUTATION_SWAP_PSEUDOCODE : PERMUTATION_USED_PSEUDOCODE;
  const cppCode =
    mode === 'swap' ? PERMUTATION_SWAP_CPP : PERMUTATION_USED_CPP;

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
                Time O(n · n!)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              Permutation Generation
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Trace recursive state-space trees and backtracking state undo via{' '}
              <strong>Swap-in-Place</strong> or <strong>Used-Boolean-Array</strong>.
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
        studyData={PERMUTATION_STUDY_DATA}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={pseudocode}
            cppCode={cppCode}
            defaultCodeTab="cpp"
            inputControls={
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#44403C]">
                    <span>Input (max 4):</span>
                    <input
                      type="text"
                      maxLength={4}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value.toUpperCase())}
                      aria-label="Permutation input characters"
                      className="w-24 rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-[#18181B] focus:border-[#475569] focus:outline-none"
                    />
                  </label>

                  <div className="flex items-center gap-1">
                    {PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setInputText(p)}
                        className={`rounded border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                          inputText === p
                            ? 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                            : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#44403C] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        &quot;{p}&quot;
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
                  role="group"
                  aria-label="Permutation algorithm variant"
                >
                  <button
                    type="button"
                    onClick={() => setMode('swap')}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      mode === 'swap'
                        ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                        : 'text-[#57534E] hover:text-[#18181B]'
                    }`}
                  >
                    Swap-in-Place
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('used')}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      mode === 'used'
                        ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                        : 'text-[#57534E] hover:text-[#18181B]'
                    }`}
                  >
                    Used-Boolean-Array
                  </button>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              const n = s.chars.length;

              return (
                <div className="space-y-4">
                  {/* Top Array / Used[] Strip */}
                  <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3.5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#18181B]">
                        {s.mode === 'swap'
                          ? 'In-Place Array State (with Swap Pointer)'
                          : 'Input Array, used[] Flags & cur Builder'}
                      </span>
                      <span className="font-mono text-[11px] text-[#57534E]">
                        idx = {s.idx}
                        {s.loopI !== null ? ` · i = ${s.loopI}` : ''}
                      </span>
                    </div>

                    {s.mode === 'swap' ? (
                      <div className="flex flex-col items-start gap-2">
                        {/* Curved swap arrow SVG when swapping two distinct positions */}
                        {s.swapPair && s.swapPair[0] !== s.swapPair[1] ? (
                          <svg
                            width={n * 64}
                            height={28}
                            viewBox={`0 0 ${n * 64} 28`}
                            className="overflow-visible"
                            aria-hidden="true"
                          >
                            {(() => {
                              const [a, b] = s.swapPair;
                              const x1 = a * 64 + 26;
                              const x2 = b * 64 + 26;
                              const midX = (x1 + x2) / 2;
                              const isUndo = s.actionType === 'backtrack';
                              const color = isUndo ? '#DC2626' : '#D97706';
                              return (
                                <g>
                                  <path
                                    d={`M ${x1} 26 Q ${midX} 2 ${x2} 26`}
                                    fill="none"
                                    stroke={color}
                                    strokeWidth={2}
                                    strokeDasharray={isUndo ? '4 3' : undefined}
                                  />
                                  <text
                                    x={midX}
                                    y={9}
                                    textAnchor="middle"
                                    className="font-mono text-[10px] font-semibold"
                                    fill={color}
                                  >
                                    {isUndo ? 'undo swap' : 'swap'}
                                  </text>
                                </g>
                              );
                            })()}
                          </svg>
                        ) : (
                          <div className="h-3" />
                        )}

                        <div className="flex flex-wrap gap-3">
                          {s.chars.map((ch, idx) => {
                            const isSwapEndpoint =
                              s.swapPair &&
                              (s.swapPair[0] === idx || s.swapPair[1] === idx);
                            const isFixed =
                              s.actionType === 'solution' ||
                              (s.actionType !== 'done' && idx < s.idx);

                            let boxStyle =
                              'border-[#475569]/40 bg-[#F1F5F9] text-[#18181B]';
                            if (s.actionType === 'solution') {
                              boxStyle =
                                'border-[#16A34A] bg-[#DCFCE7] text-[#166534]';
                            } else if (isSwapEndpoint) {
                              boxStyle =
                                s.actionType === 'backtrack'
                                  ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                                  : 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]';
                            } else if (isFixed) {
                              boxStyle =
                                'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]';
                            }

                            return (
                              <div
                                key={idx}
                                className="flex w-[52px] flex-col items-center gap-1"
                              >
                                <div
                                  className={`flex h-12 w-12 items-center justify-center rounded-md border-2 font-mono text-base font-bold transition-colors ${boxStyle}`}
                                >
                                  {ch}
                                </div>
                                <span className="font-mono text-[10px] text-[#57534E]">
                                  s[{idx}]
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                          <div className="mb-1.5 font-mono text-[11px] text-[#57534E]">
                            Source &amp; used[] Array
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {s.chars.map((ch, i) => {
                              const isUsed = s.used[i];
                              const isCurrentChoice = s.loopI === i;
                              return (
                                <div
                                  key={i}
                                  className={`flex w-14 flex-col items-center rounded border p-1.5 font-mono text-xs ${
                                    isCurrentChoice && s.actionType === 'choose'
                                      ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                                      : isCurrentChoice &&
                                          s.actionType === 'backtrack'
                                        ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                                        : isUsed
                                          ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                                          : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B]'
                                  }`}
                                >
                                  <span className="text-sm font-bold">{ch}</span>
                                  <span className="text-[10px]">
                                    {isUsed ? 'true' : 'false'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <div className="mb-1.5 font-mono text-[11px] text-[#57534E]">
                            Builder cur[]
                          </div>
                          <div className="flex min-h-[54px] flex-wrap items-center gap-2 rounded border border-[#E2E0D8] bg-[#FFFFFF] p-2">
                            {s.curChars.length === 0 ? (
                              <span className="font-mono text-xs italic text-[#94A3B8]">
                                cur is empty &quot;&quot;
                              </span>
                            ) : (
                              s.curChars.map((ch, idx) => (
                                <span
                                  key={idx}
                                  className={`flex h-9 w-9 items-center justify-center rounded border font-mono text-sm font-bold ${
                                    s.actionType === 'solution'
                                      ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                                      : 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                                  }`}
                                >
                                  {ch}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Growing State-Space Tree */}
                  <div>
                    <div className="mb-1.5 font-mono text-xs font-semibold text-[#18181B]">
                      Recursion State-Space Tree
                    </div>
                    <StateSpaceTree
                      nodes={s.treeNodes}
                      activeNodeId={s.activeNodeId}
                      nodeWidth={86}
                      horizontalGap={12}
                      verticalGap={54}
                      caption="Amber path = active call stack | Green leaves = complete permutations | Dashed = backtracked"
                    />
                  </div>
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              return (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Active Call Stack ({s.callStack.length} frames)
                    </div>
                    <div className="min-h-[82px] space-y-1 rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                      {s.callStack.length === 0 ? (
                        <span className="text-[#94A3B8]">Stack empty</span>
                      ) : (
                        s.callStack.map((frame, i) => (
                          <div
                            key={i}
                            className={`rounded px-2 py-0.5 ${
                              i === s.callStack.length - 1
                                ? 'border border-[#D97706]/40 bg-[#FEF3C7] font-semibold text-[#92400E]'
                                : 'text-[#44403C]'
                            }`}
                          >
                            {frame}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Output Permutations ({s.outputs.length} collected)
                    </div>
                    <div className="min-h-[82px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                      {s.outputs.length === 0 ? (
                        <span className="text-[#94A3B8]">
                          No leaf permutation emitted yet...
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {s.outputs.map((perm, idx) => (
                            <span
                              key={`${perm}-${idx}`}
                              className="rounded border border-[#16A34A]/50 bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#166534]"
                            >
                              {perm}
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
