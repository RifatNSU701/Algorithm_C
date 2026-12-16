'use client';

import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  NAIVE_CPP_CODE,
  NAIVE_PRESETS,
  NAIVE_PSEUDOCODE,
  generateNaiveMatchingSteps,
} from '@/algorithms/naiveMatching';
import { NAIVE_MATCHING_STUDY_DATA } from '@/data/module4';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { SEMANTIC_PALETTE } from '@/types/simulation';

export function NaiveVisualizer() {
  const topic = getTopicByRoute('/strings/naive');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [text, setText] = useState<string>(NAIVE_PRESETS[0].text);
  const [pattern, setPattern] = useState<string>(NAIVE_PRESETS[0].pattern);

  const steps = useMemo(
    () => generateNaiveMatchingSteps(text, pattern),
    [pattern, text]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'Strings'}
              </span>
              <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                Code + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Worst O(n · m)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              Naive Pattern Matching
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Slide pattern <code>P</code> across text <code>T</code> one shift
              at a time and compare characters left-to-right from index{' '}
              <code>j = 0</code>.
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
        studyData={NAIVE_MATCHING_STUDY_DATA}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={NAIVE_PSEUDOCODE}
            cppCode={NAIVE_CPP_CODE}
            defaultCodeTab="cpp"
            inputControls={
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Presets:
                  </span>
                  {NAIVE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setText(preset.text);
                        setPattern(preset.pattern);
                      }}
                      className={`rounded-md border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                        text === preset.text && pattern === preset.pattern
                          ? 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#44403C] hover:bg-[#F3F2EE]'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-[#E2E0D8] pt-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#44403C]">
                    <span>Text T (max 24):</span>
                    <input
                      type="text"
                      maxLength={24}
                      value={text}
                      onChange={(e) => setText(e.target.value.toUpperCase())}
                      aria-label="Text string T"
                      className="w-52 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#18181B] focus:border-[#475569] focus:outline-none"
                    />
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#44403C]">
                    <span>Pattern P (max 12):</span>
                    <input
                      type="text"
                      maxLength={12}
                      value={pattern}
                      onChange={(e) => setPattern(e.target.value.toUpperCase())}
                      aria-label="Pattern string P"
                      className="w-36 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#18181B] focus:border-[#475569] focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              const n = s.text.length;
              const m = s.pattern.length;
              const showAlignedPattern = s.compareResult !== 'done' && m <= n;

              return (
                <div className="space-y-4">
                  <div className="overflow-x-auto rounded border border-[#E2E0D8] bg-[#FAF9F6] p-4">
                    <div className="inline-block min-w-full space-y-4">
                      {/* Text T Tape */}
                      <div>
                        <div className="mb-1.5 font-mono text-[11px] font-semibold text-[#44403C]">
                          Text T[0..{n - 1}]
                        </div>
                        <div className="flex gap-1">
                          {s.text.split('').map((ch, idx) => {
                            const state = s.textStates[idx] ?? 'idle';
                            const pal = SEMANTIC_PALETTE[state];
                            const isCurrentCompare =
                              showAlignedPattern &&
                              s.compareResult !== 'full-match' &&
                              idx === s.s + s.j;
                            return (
                              <div
                                key={idx}
                                className="flex w-9 shrink-0 flex-col items-center gap-1"
                              >
                                <span className="font-mono text-[10px] text-[#78716C]">
                                  {idx}
                                </span>
                                <div
                                  className="flex h-10 w-9 items-center justify-center rounded border-2 font-mono text-sm font-bold transition-colors"
                                  style={{
                                    backgroundColor: pal.fill,
                                    borderColor: isCurrentCompare
                                      ? state === 'conflict'
                                        ? '#DC2626'
                                        : '#16A34A'
                                      : pal.stroke,
                                    color: pal.text,
                                  }}
                                >
                                  {ch}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Aligned Pattern P Tape */}
                      {showAlignedPattern ? (
                        <div>
                          <div className="mb-1.5 font-mono text-[11px] font-semibold text-[#44403C]">
                            Pattern P[0..{m - 1}] aligned at shift s = {s.s}
                          </div>
                          <div className="flex gap-1">
                            {/* Offset spacer cells matching w-9 + gap-1 */}
                            {Array.from({ length: s.s }, (_, k) => (
                              <div key={`pad-${k}`} className="w-9 shrink-0" />
                            ))}

                            {s.pattern.split('').map((ch, jIdx) => {
                              const state = s.patternStates[jIdx] ?? 'idle';
                              const pal = SEMANTIC_PALETTE[state];
                              const isActiveJ =
                                s.compareResult !== 'full-match' &&
                                jIdx === s.j;

                              return (
                                <div
                                  key={jIdx}
                                  className="flex w-9 shrink-0 flex-col items-center gap-1"
                                >
                                  <div
                                    className="flex h-10 w-9 items-center justify-center rounded border-2 font-mono text-sm font-bold transition-colors"
                                    style={{
                                      backgroundColor: pal.fill,
                                      borderColor: pal.stroke,
                                      color: pal.text,
                                    }}
                                  >
                                    {ch}
                                  </div>
                                  <span
                                    className={`font-mono text-[10px] ${
                                      isActiveJ
                                        ? 'font-bold text-[#92400E]'
                                        : 'text-[#78716C]'
                                    }`}
                                  >
                                    {isActiveJ ? `j=${jIdx}` : jIdx}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="font-mono text-xs text-[#166534]">
                          {m > n
                            ? 'Pattern is longer than Text.'
                            : `Search complete: green cells mark matched occurrences at [${s.matches.join(', ') || 'none'}].`}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4">
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Shift s</div>
                      <div className="mt-0.5 text-base font-semibold text-[#18181B]">
                        {s.s}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Pattern idx j</div>
                      <div className="mt-0.5 text-base font-semibold text-[#18181B]">
                        {s.j}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        Total Comparisons
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#92400E]">
                        {s.comparisons}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        O(nm) Worst Bound
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#57534E]">
                        {s.worstCaseBound}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Matches Found At Indices
                    </div>
                    <div className="min-h-[42px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                      {s.matches.length === 0 ? (
                        <span className="text-[#94A3B8]">
                          No full matches found yet
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {s.matches.map((idx) => (
                            <span
                              key={idx}
                              className="rounded border border-[#16A34A]/50 bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#166534]"
                            >
                              index {idx}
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
