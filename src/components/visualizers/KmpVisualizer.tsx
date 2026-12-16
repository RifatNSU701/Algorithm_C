'use client';

import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  KMP_CPP_CODE,
  KMP_PRESETS,
  KMP_PSEUDOCODE,
  generateKmpMatchingSteps,
} from '@/algorithms/kmpMatching';
import { KMP_MATCHING_STUDY_DATA } from '@/data/module4';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { SEMANTIC_PALETTE } from '@/types/simulation';

export function KmpVisualizer() {
  const topic = getTopicByRoute('/strings/kmp');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [text, setText] = useState<string>(KMP_PRESETS[0].text);
  const [pattern, setPattern] = useState<string>(KMP_PRESETS[0].pattern);

  const steps = useMemo(
    () => generateKmpMatchingSteps(text, pattern),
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
                Time O(n + m)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              KMP (Knuth–Morris–Pratt) Pattern Matching
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Precompute the Longest Prefix Suffix (<code>lps[]</code>) table in{' '}
              <code>O(m)</code> so text pointer <code>i</code> never moves
              backward during the <code>O(n)</code> scan.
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
        studyData={KMP_MATCHING_STUDY_DATA}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={KMP_PSEUDOCODE}
            cppCode={KMP_CPP_CODE}
            defaultCodeTab="cpp"
            inputControls={
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Presets:
                  </span>
                  {KMP_PRESETS.map((preset) => (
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
                      className="w-56 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#18181B] focus:border-[#475569] focus:outline-none"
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
                      className="w-40 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#18181B] focus:border-[#475569] focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              const n = s.text.length;
              const m = s.pattern.length;
              const cellStride = 40; // w-9 (36px) + gap-1 (4px)
              const currentShift = Math.max(0, s.scanI - s.scanJ);

              return (
                <div className="space-y-4">
                  {/* Phase Status Pill */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        s.phase === 'lps'
                          ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                          : s.phase === 'scan'
                            ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                            : 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                      }`}
                    >
                      {s.phase === 'lps'
                        ? 'PHASE A: LPS ARRAY PRECOMPUTATION (O(m))'
                        : s.phase === 'scan'
                          ? 'PHASE B: KMP TEXT SCAN (O(n) — i NEVER BACKTRACKS)'
                          : 'KMP SEARCH COMPLETE'}
                    </span>

                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="rounded border border-[#16A34A]/40 bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#166534]">
                        KMP: {s.lpsComparisons + s.kmpComparisons} cmp
                      </span>
                      <span className="rounded border border-[#E2E0D8] bg-[#FFFFFF] px-2 py-0.5 text-[#57534E]">
                        Naive: {s.naiveComparisons} cmp
                      </span>
                    </div>
                  </div>

                  {/* Phase A: Pattern + Prefix/Suffix Brackets + LPS Table */}
                  <div className="overflow-x-auto rounded border border-[#E2E0D8] bg-[#FAF9F6] p-4">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] font-semibold text-[#44403C]">
                      <span>
                        Pattern P[0..{m - 1}] &amp; LPS Prefix Table
                      </span>
                      {s.phase === 'lps' ? (
                        <span>
                          len = {s.lpsLen} · i = {s.lpsI}
                        </span>
                      ) : null}
                    </div>

                    <div className="inline-block">
                      {/* Prefix & Suffix Brackets in Phase A */}
                      {s.phase === 'lps' && s.lpsLen > 0 && s.lpsI < m ? (
                        <svg
                          width={m * cellStride}
                          height={28}
                          viewBox={`0 0 ${m * cellStride} 28`}
                          className="mb-1 overflow-visible"
                          aria-hidden="true"
                        >
                          {(() => {
                            const prefLen = s.lpsLen;
                            const prefStart = 2;
                            const prefEnd = prefLen * cellStride - 6;
                            const sufStartIdx = Math.max(0, s.lpsI - prefLen + 1);
                            const sufStart = sufStartIdx * cellStride + 2;
                            const sufEnd = (s.lpsI + 1) * cellStride - 6;

                            return (
                              <g>
                                {/* Prefix bracket */}
                                <path
                                  d={`M ${prefStart} 26 L ${prefStart} 16 L ${prefEnd} 16 L ${prefEnd} 26`}
                                  fill="none"
                                  stroke="#2563EB"
                                  strokeWidth={1.8}
                                />
                                <text
                                  x={(prefStart + prefEnd) / 2}
                                  y={10}
                                  textAnchor="middle"
                                  className="font-mono text-[9px] font-semibold"
                                  fill="#1E40AF"
                                >
                                  prefix
                                </text>

                                {/* Suffix bracket (when non-fallback match) */}
                                {s.lpsFallbackFrom === null && sufEnd > sufStart ? (
                                  <>
                                    <path
                                      d={`M ${sufStart} 26 L ${sufStart} 16 L ${sufEnd} 16 L ${sufEnd} 26`}
                                      fill="none"
                                      stroke="#16A34A"
                                      strokeWidth={1.8}
                                    />
                                    <text
                                      x={(sufStart + sufEnd) / 2}
                                      y={10}
                                      textAnchor="middle"
                                      className="font-mono text-[9px] font-semibold"
                                      fill="#166534"
                                    >
                                      suffix
                                    </text>
                                  </>
                                ) : null}
                              </g>
                            );
                          })()}
                        </svg>
                      ) : null}

                      {/* Pattern Characters + LPS Cells */}
                      <div className="flex gap-1">
                        {s.pattern.split('').map((ch, idx) => {
                          const state =
                            s.phase === 'lps'
                              ? (s.patternStates[idx] ?? 'idle')
                              : 'idle';
                          const pal = SEMANTIC_PALETTE[state];
                          const lpsVal = s.lps[idx];
                          const isLenPtr = s.phase === 'lps' && idx === s.lpsLen;
                          const isIPtr = s.phase === 'lps' && idx === s.lpsI;

                          return (
                            <div
                              key={idx}
                              className="flex w-9 shrink-0 flex-col items-center gap-1"
                            >
                              <span className="font-mono text-[10px] text-[#78716C]">
                                {idx}
                              </span>
                              <div
                                className="flex h-9 w-9 items-center justify-center rounded border-2 font-mono text-sm font-bold transition-colors"
                                style={{
                                  backgroundColor: pal.fill,
                                  borderColor: pal.stroke,
                                  color: pal.text,
                                }}
                              >
                                {ch}
                              </div>
                              <div
                                className={`flex h-7 w-9 items-center justify-center rounded border font-mono text-xs font-semibold ${
                                  lpsVal !== null
                                    ? 'border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B]'
                                    : 'border-dashed border-[#CBD5E1] bg-[#F3F2EE] text-[#94A3B8]'
                                }`}
                              >
                                {lpsVal === null ? '·' : lpsVal}
                              </div>
                              <span className="h-4 font-mono text-[9px] font-semibold">
                                {isLenPtr && isIPtr ? (
                                  <span className="text-[#92400E]">len,i</span>
                                ) : isLenPtr ? (
                                  <span className="text-[#2563EB]">len</span>
                                ) : isIPtr ? (
                                  <span className="text-[#D97706]">i</span>
                                ) : null}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* LPS Fallback Curved Arrow */}
                      {s.phase === 'lps' &&
                      s.lpsFallbackFrom !== null &&
                      s.lpsFallbackTo !== null ? (
                        <svg
                          width={m * cellStride}
                          height={30}
                          viewBox={`0 0 ${m * cellStride} 30`}
                          className="mt-1 overflow-visible"
                          aria-hidden="true"
                        >
                          {(() => {
                            const x1 = s.lpsFallbackFrom * cellStride + 18;
                            const x2 = s.lpsFallbackTo * cellStride + 18;
                            const midX = (x1 + x2) / 2;
                            return (
                              <g>
                                <path
                                  d={`M ${x1} 4 Q ${midX} 28 ${x2} 6`}
                                  fill="none"
                                  stroke="#DC2626"
                                  strokeWidth={2}
                                  strokeDasharray="4 3"
                                />
                                <polygon
                                  points={`${x2},3 ${x2 + 5},10 ${x2 - 3},10`}
                                  fill="#DC2626"
                                />
                                <text
                                  x={midX}
                                  y={26}
                                  textAnchor="middle"
                                  className="font-mono text-[10px] font-semibold"
                                  fill="#991B1B"
                                >
                                  len &rarr; lps[{s.lpsFallbackFrom - 1}]={s.lpsFallbackTo}
                                </text>
                              </g>
                            );
                          })()}
                        </svg>
                      ) : null}
                    </div>
                  </div>

                  {/* Phase B: Text Scan Alignment Tape */}
                  <div className="overflow-x-auto rounded border border-[#E2E0D8] bg-[#FAF9F6] p-4">
                    <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-semibold text-[#44403C]">
                      <span>Text Scan Alignment (T[0..{n - 1}])</span>
                      <span>
                        i = {s.scanI} · j = {s.scanJ}
                      </span>
                    </div>

                    <div className="inline-block space-y-2">
                      {/* Text T */}
                      <div className="flex gap-1">
                        {s.text.split('').map((ch, idx) => {
                          const state = s.textStates[idx] ?? 'idle';
                          const pal = SEMANTIC_PALETTE[state];
                          const isPtrI = s.phase === 'scan' && idx === s.scanI;
                          return (
                            <div
                              key={idx}
                              className="flex w-9 shrink-0 flex-col items-center gap-1"
                            >
                              <span
                                className={`font-mono text-[10px] ${
                                  isPtrI
                                    ? 'font-bold text-[#D97706]'
                                    : 'text-[#78716C]'
                                }`}
                              >
                                {isPtrI ? `i=${idx}` : idx}
                              </span>
                              <div
                                className="flex h-9 w-9 items-center justify-center rounded border-2 font-mono text-sm font-bold transition-colors"
                                style={{
                                  backgroundColor: pal.fill,
                                  borderColor: pal.stroke,
                                  color: pal.text,
                                }}
                              >
                                {ch}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Aligned Pattern P during Scan */}
                      {s.phase === 'scan' ? (
                        <div>
                          <div className="flex gap-1">
                            {Array.from({ length: currentShift }, (_, k) => (
                              <div key={`sp-${k}`} className="w-9 shrink-0" />
                            ))}

                            {s.pattern.split('').map((ch, jIdx) => {
                              const state = s.patternStates[jIdx] ?? 'idle';
                              const pal = SEMANTIC_PALETTE[state];
                              const isPtrJ = jIdx === s.scanJ;
                              return (
                                <div
                                  key={jIdx}
                                  className="flex w-9 shrink-0 flex-col items-center gap-1"
                                >
                                  <div
                                    className="flex h-9 w-9 items-center justify-center rounded border-2 font-mono text-sm font-bold transition-colors"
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
                                      isPtrJ
                                        ? 'font-bold text-[#2563EB]'
                                        : 'text-[#78716C]'
                                    }`}
                                  >
                                    {isPtrJ ? `j=${jIdx}` : jIdx}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Curved Jump Arrow j -> lps[j - 1] */}
                          {s.scanJumpFrom !== null && s.scanJumpTo !== null ? (
                            <svg
                              width={(currentShift + m) * cellStride}
                              height={34}
                              viewBox={`0 0 ${(currentShift + m) * cellStride} 34`}
                              className="mt-1 overflow-visible"
                              aria-hidden="true"
                            >
                              {(() => {
                                const x1 =
                                  (currentShift + s.scanJumpFrom) * cellStride +
                                  18;
                                const x2 =
                                  (currentShift + s.scanJumpTo) * cellStride +
                                  18;
                                const midX = (x1 + x2) / 2;
                                return (
                                  <g>
                                    <path
                                      d={`M ${x1} 4 Q ${midX} 30 ${x2} 6`}
                                      fill="none"
                                      stroke="#2563EB"
                                      strokeWidth={2.2}
                                    />
                                    <polygon
                                      points={`${x2},3 ${x2 + 5},10 ${x2 - 3},10`}
                                      fill="#2563EB"
                                    />
                                    <text
                                      x={midX}
                                      y={28}
                                      textAnchor="middle"
                                      className="font-mono text-[10px] font-semibold"
                                      fill="#1E40AF"
                                    >
                                      j jumps {s.scanJumpFrom} &rarr; lps[
                                      {s.scanJumpLpsIndex}]={s.scanJumpTo}
                                    </text>
                                  </g>
                                );
                              })()}
                            </svg>
                          ) : null}
                        </div>
                      ) : null}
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
                      <div className="text-[10px] text-[#57534E]">
                        LPS Comparisons
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#92400E]">
                        {s.lpsComparisons}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        KMP Scan Cmp
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#1E40AF]">
                        {s.kmpComparisons}
                      </div>
                    </div>
                    <div className="rounded border border-[#16A34A]/40 bg-[#DCFCE7]/50 p-2.5">
                      <div className="text-[10px] text-[#166534]">
                        Total KMP Cmp
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#166534]">
                        {s.lpsComparisons + s.kmpComparisons}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        Naive (Same Input)
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#991B1B]">
                        {s.naiveComparisons}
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
