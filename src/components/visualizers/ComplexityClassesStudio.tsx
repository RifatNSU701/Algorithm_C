'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { COMPLEXITY_CLASSES_STUDY_DATA } from '@/data/module4';
import { TopicHeaderBanner } from '@/components/study/TopicHeaderBanner';
import { TopicTabs } from '@/components/study/TopicTabs';
import { SEMANTIC_PALETTE } from '@/types/simulation';

type ComplexityClassId = 'P' | 'NP' | 'NPC' | 'NP_HARD';

interface ClassMeta {
  id: ComplexityClassId;
  title: string;
  subtitle: string;
  definition: string;
  verificationAndReduction: string;
  examples: string[];
  badgeColor: string;
  badgeBorder: string;
  badgeText: string;
}

const CLASS_DETAILS: Record<ComplexityClassId, ClassMeta> = {
  P: {
    id: 'P',
    title: 'Class P (Polynomial Time)',
    subtitle: 'Tractable Deterministic Decision Problems',
    definition:
      'Decision problems solvable by a deterministic Turing machine in O(n^k) time for some constant k >= 0.',
    verificationAndReduction:
      'Every problem in P is trivially in NP (P <= NP): a verifier can ignore any certificate and simply solve the instance deterministically in polynomial time.',
    examples: [
      'Sorting Check (O(n))',
      "Dijkstra's Shortest Path (O((V+E) log V))",
      "Prim's / Kruskal's MST",
      '2-Coloring (Bipartite BFS)',
      '2-SAT',
    ],
    badgeColor: '#DCFCE7',
    badgeBorder: '#16A34A',
    badgeText: '#166534',
  },
  NP: {
    id: 'NP',
    title: 'Class NP (Nondeterministic Polynomial)',
    subtitle: 'Polynomial-Time Verifiable Decision Problems',
    definition:
      'Decision problems whose YES-instances possess a polynomial-size certificate verifiable deterministically in O(n^k) time (equivalently, solvable by a nondeterministic machine in polynomial time).',
    verificationAndReduction:
      'Note: NP does NOT mean "Not Polynomial"! It includes all of P plus NP-Complete problems and intermediate problems (like Graph Isomorphism) if P != NP.',
    examples: [
      'All problems in P',
      '3-SAT',
      'Clique & Vertex Cover',
      'Graph m-Coloring (m >= 3)',
      '0/1 Knapsack (Decision)',
    ],
    badgeColor: '#DBEAFE',
    badgeBorder: '#2563EB',
    badgeText: '#1E40AF',
  },
  NPC: {
    id: 'NPC',
    title: 'NP-Complete (NPC = NP ∩ NP-Hard)',
    subtitle: 'Hardest Decision Problems Inside NP',
    definition:
      'Decision problem X is NP-Complete iff (1) X ∈ NP (polynomial verifier exists) AND (2) every problem Y ∈ NP reduces to X in polynomial time (Y <=_p X).',
    verificationAndReduction:
      'Two-step exam proof: show X ∈ NP, then pick a known NPC problem (e.g., 3-SAT, Clique) and construct a polynomial reduction Y <=_p X. If any NPC problem is in P, then P = NP.',
    examples: [
      '3-SAT (Cook–Levin)',
      'Clique (Decision)',
      'Graph 3-Coloring',
      'Hamiltonian Cycle',
      'Subset Sum & 0/1 Knapsack (Decision)',
    ],
    badgeColor: '#FEF3C7',
    badgeBorder: '#D97706',
    badgeText: '#92400E',
  },
  NP_HARD: {
    id: 'NP_HARD',
    title: 'Class NP-Hard',
    subtitle: 'At Least As Hard As Every Problem in NP',
    definition:
      'Problem X is NP-Hard iff every problem Y ∈ NP reduces to X in polynomial time (Y <=_p X). Unlike NP-Complete, X does NOT need to belong to NP (and may not even be a decision problem or decidable!).',
    verificationAndReduction:
      'Optimization variants (e.g., "Find maximum knapsack profit") and undecidable problems sit strictly outside NP inside NP-Hard \\ NP.',
    examples: [
      'Halting Problem (Undecidable)',
      'Optimization TSP (Shortest Tour)',
      'Optimization 0/1 Knapsack',
      'Minimum Graph Chromatic Number χ(G)',
    ],
    badgeColor: '#FEE2E2',
    badgeBorder: '#DC2626',
    badgeText: '#991B1B',
  },
};

interface DetVsNonDetStep {
  step: number;
  title: string;
  detIndex: number;
  detSubset: number[];
  detSum: number;
  detStatus: 'testing' | 'accepted' | 'exhausted';
  ndStage: 'guess' | 'verify' | 'result';
  ndBranches: Array<{ subset: number[]; sum: number; isChosen: boolean }>;
  ndStatus: 'guessing' | 'verifying' | 'accepted' | 'rejected';
}

const SUBSET_SET = [3, 7, 11, 14];

function buildDetVsNonDetSteps(target: number): DetVsNonDetStep[] {
  // Ordered subsets by size then lexicographical so {7, 11} appears cleanly at step 6
  const subsets: number[][] = [
    [],
    [3],
    [7],
    [11],
    [14],
    [3, 7],
    [3, 11],
    [7, 11],
    [3, 14],
    [7, 14],
    [11, 14],
    [3, 7, 11],
    [3, 7, 14],
    [3, 11, 14],
    [7, 11, 14],
    [3, 7, 11, 14],
  ];

  const matchIdx = subsets.findIndex(
    (sub) => sub.reduce((a, b) => a + b, 0) === target
  );
  const maxDetStep = matchIdx !== -1 ? matchIdx : subsets.length - 1;
  const steps: DetVsNonDetStep[] = [];

  const sampleBranches = [
    { subset: [3, 7], sum: 10, isChosen: false },
    { subset: [7, 11], sum: 18, isChosen: target === 18 },
    { subset: [3, 14], sum: 17, isChosen: false },
    { subset: [7, 14], sum: 21, isChosen: false },
  ];

  for (let i = 0; i <= maxDetStep; i++) {
    const sub = subsets[i];
    const sum = sub.reduce((a, b) => a + b, 0);
    const detHit = sum === target;

    const ndStage: DetVsNonDetStep['ndStage'] =
      i === 0 ? 'guess' : i === 1 ? 'verify' : 'result';
    const ndStatus: DetVsNonDetStep['ndStatus'] =
      i === 0
        ? 'guessing'
        : i === 1
          ? 'verifying'
          : matchIdx !== -1
            ? 'accepted'
            : 'rejected';

    const title =
      i === 0
        ? `Step 1: Deterministic tests subset #1 ({}) while Non-Deterministic executes choice() in O(1)`
        : i === 1
          ? `Step 2: Deterministic tests {${sub.join(', ')}} while Non-Deterministic runs O(n) polynomial verifier`
          : detHit
            ? `Deterministic finally finds {${sub.join(', ')}} = ${target} after ${i + 1} sequential tests!`
            : `Deterministic tests subset #${i + 1}: {${sub.join(', ')}} = ${sum} != ${target}`;

    steps.push({
      step: i,
      title,
      detIndex: i,
      detSubset: sub,
      detSum: sum,
      detStatus: detHit
        ? 'accepted'
        : i === subsets.length - 1
          ? 'exhausted'
          : 'testing',
      ndStage,
      ndBranches: sampleBranches,
      ndStatus,
    });
  }

  return steps;
}

export function ComplexityClassesStudio() {
  const [assumePEqualsNP, setAssumePEqualsNP] = useState<boolean>(false);
  const [selectedClass, setSelectedClass] = useState<ComplexityClassId>('NPC');

  // Det vs Non-Det Stepper state
  const [targetSum, setTargetSum] = useState<18 | 19>(18);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const detVsNdSteps = useMemo(
    () => buildDetVsNonDetSteps(targetSum),
    [targetSum]
  );

  const safeStepIdx = Math.min(stepIdx, detVsNdSteps.length - 1);
  const curStep = detVsNdSteps[safeStepIdx];
  const activeMeta = CLASS_DETAILS[selectedClass];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIdx >= detVsNdSteps.length - 1) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= detVsNdSteps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [detVsNdSteps.length, isPlaying, safeStepIdx]);

  return (
    <div className="space-y-5">
      <TopicHeaderBanner
        route="/complexity/classes"
        plainSummary="Explains how decision problems are grouped into P (fast to solve), NP (fast to verify), NP-Complete, and NP-Hard."
      />

      <TopicTabs
        studyData={COMPLEXITY_CLASSES_STUDY_DATA}
        simulationSlot={
          <div className="space-y-6">
            {/* Golden #1 Exam Misconception Callout */}
            <div className="flex items-start gap-3 rounded-xl border border-[#F59E0B] bg-[#FEF3C7]/75 px-4 py-3 text-xs text-[#78350F]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <div>
                <div className="font-bold text-[#92400E]">
                  #1 Exam Myth Buster: NP Does NOT Mean &ldquo;Not Polynomial&rdquo;!
                </div>
                <p className="mt-0.5 leading-relaxed">
                  <strong>NP</strong> stands for <strong>Nondeterministic Polynomial</strong>—meaning
                  if someone hands you a candidate answer, you can{' '}
                  <strong>verify it quickly in polynomial time</strong>. Because every problem in{' '}
                  <code>P</code> can be solved fast, it can also be verified fast, so{' '}
                  <code>P &sube; NP</code>!
                </p>
              </div>
            </div>

            {/* 1. Interactive P / NP / NP-Hard / NP-Complete Diagram */}
            <section className="rounded-xl border border-[#E6D9C3] bg-[#FFFFFF] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#261C14]">
                    1. Interactive Complexity Class Euler Diagram
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C4938]">
                    Click any region in the diagram to inspect its formal
                    definition, verification/reduction rule, and canonical
                    CSE246 problems.
                  </p>
                </div>

                <div
                  className="flex items-center rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] p-0.5"
                  role="group"
                  aria-label="Complexity assumption toggle"
                >
                  <button
                    type="button"
                    onClick={() => setAssumePEqualsNP(false)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      !assumePEqualsNP
                        ? 'bg-[#FFFFFF] text-[#261C14] ring-1 ring-[#E6D9C3]'
                        : 'text-[#5C4938] hover:text-[#261C14]'
                    }`}
                  >
                    Assuming P &ne; NP
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssumePEqualsNP(true)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      assumePEqualsNP
                        ? 'bg-[#FFFFFF] text-[#261C14] ring-1 ring-[#E6D9C3]'
                        : 'text-[#5C4938] hover:text-[#261C14]'
                    }`}
                  >
                    If P = NP
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Clickable SVG Euler Diagram */}
                <div className="lg:col-span-6">
                  {!assumePEqualsNP ? (
                    <svg
                      viewBox="0 0 460 320"
                      role="img"
                      aria-label="Euler diagram assuming P does not equal NP"
                      className="w-full rounded-lg border border-[#E6D9C3] bg-[#FBF7F0]"
                    >
                      {/* NP-Hard Outer Upper Region */}
                      <g
                        onClick={() => setSelectedClass('NP_HARD')}
                        className="cursor-pointer"
                      >
                        <ellipse
                          cx="230"
                          cy="118"
                          rx="165"
                          ry="96"
                          fill="#FEE2E2"
                          fillOpacity={selectedClass === 'NP_HARD' ? 0.9 : 0.45}
                          stroke="#DC2626"
                          strokeWidth={selectedClass === 'NP_HARD' ? 3 : 1.8}
                        />
                        <text
                          x="230"
                          y="46"
                          textAnchor="middle"
                          className="font-mono text-xs font-bold"
                          fill="#991B1B"
                        >
                          NP-Hard
                        </text>
                        <text
                          x="230"
                          y="64"
                          textAnchor="middle"
                          className="font-mono text-[10px]"
                          fill="#991B1B"
                        >
                          (includes Halting Problem, Opt. TSP)
                        </text>
                      </g>

                      {/* NP Lower Oval */}
                      <g
                        onClick={() => setSelectedClass('NP')}
                        className="cursor-pointer"
                      >
                        <ellipse
                          cx="230"
                          cy="206"
                          rx="165"
                          ry="96"
                          fill="#DBEAFE"
                          fillOpacity={selectedClass === 'NP' ? 0.85 : 0.45}
                          stroke="#2563EB"
                          strokeWidth={selectedClass === 'NP' ? 3 : 1.8}
                        />
                        <text
                          x="335"
                          y="222"
                          textAnchor="middle"
                          className="font-mono text-xs font-bold"
                          fill="#1E40AF"
                        >
                          NP
                        </text>
                      </g>

                      {/* NP-Complete Intersection (NP ∩ NP-Hard) */}
                      <g
                        onClick={() => setSelectedClass('NPC')}
                        className="cursor-pointer"
                      >
                        <ellipse
                          cx="230"
                          cy="162"
                          rx="105"
                          ry="38"
                          fill="#FEF3C7"
                          fillOpacity={selectedClass === 'NPC' ? 0.95 : 0.8}
                          stroke="#D97706"
                          strokeWidth={selectedClass === 'NPC' ? 3 : 2}
                        />
                        <text
                          x="230"
                          y="156"
                          textAnchor="middle"
                          className="font-mono text-xs font-bold"
                          fill="#92400E"
                        >
                          NP-Complete
                        </text>
                        <text
                          x="230"
                          y="172"
                          textAnchor="middle"
                          className="font-mono text-[10px]"
                          fill="#92400E"
                        >
                          3-SAT · Clique · 3-Coloring
                        </text>
                      </g>

                      {/* P Inside Bottom of NP */}
                      <g
                        onClick={() => setSelectedClass('P')}
                        className="cursor-pointer"
                      >
                        <ellipse
                          cx="185"
                          cy="252"
                          rx="96"
                          ry="36"
                          fill="#DCFCE7"
                          fillOpacity={selectedClass === 'P' ? 0.95 : 0.8}
                          stroke="#16A34A"
                          strokeWidth={selectedClass === 'P' ? 3 : 2}
                        />
                        <text
                          x="185"
                          y="248"
                          textAnchor="middle"
                          className="font-mono text-xs font-bold"
                          fill="#166534"
                        >
                          P
                        </text>
                        <text
                          x="185"
                          y="264"
                          textAnchor="middle"
                          className="font-mono text-[10px]"
                          fill="#166534"
                        >
                          Dijkstra · MST · 2-SAT
                        </text>
                      </g>
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 460 320"
                      role="img"
                      aria-label="Euler diagram if P equals NP"
                      className="w-full rounded border border-[#E2E0D8] bg-[#FAF9F6]"
                    >
                      {/* NP-Hard Outer */}
                      <g
                        onClick={() => setSelectedClass('NP_HARD')}
                        className="cursor-pointer"
                      >
                        <ellipse
                          cx="230"
                          cy="132"
                          rx="165"
                          ry="105"
                          fill="#FEE2E2"
                          fillOpacity={selectedClass === 'NP_HARD' ? 0.9 : 0.45}
                          stroke="#DC2626"
                          strokeWidth={selectedClass === 'NP_HARD' ? 3 : 1.8}
                        />
                        <text
                          x="230"
                          y="58"
                          textAnchor="middle"
                          className="font-mono text-xs font-bold"
                          fill="#991B1B"
                        >
                          NP-Hard (Halting Problem still outside P!)
                        </text>
                      </g>

                      {/* Collapsed P = NP = NPC */}
                      <g
                        onClick={() => setSelectedClass('NPC')}
                        className="cursor-pointer"
                      >
                        <ellipse
                          cx="230"
                          cy="218"
                          rx="132"
                          ry="66"
                          fill="#DCFCE7"
                          fillOpacity={0.9}
                          stroke="#16A34A"
                          strokeWidth={3}
                        />
                        <text
                          x="230"
                          y="204"
                          textAnchor="middle"
                          className="font-mono text-sm font-bold"
                          fill="#166534"
                        >
                          P = NP = NP-Complete
                        </text>
                        <text
                          x="230"
                          y="224"
                          textAnchor="middle"
                          className="font-mono text-[10px]"
                          fill="#166534"
                        >
                          All NP decision problems solvable in P
                        </text>
                        <text
                          x="230"
                          y="242"
                          textAnchor="middle"
                          className="font-mono text-[10px]"
                          fill="#475569"
                        >
                          (Click tabs below to inspect P, NP, or NPC)
                        </text>
                      </g>
                    </svg>
                  )}

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(['P', 'NP', 'NPC', 'NP_HARD'] as ComplexityClassId[]).map(
                      (cid) => {
                        const meta = CLASS_DETAILS[cid];
                        const isSel = selectedClass === cid;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => setSelectedClass(cid)}
                            className="rounded border px-2.5 py-1 font-mono text-xs font-semibold transition-colors"
                            style={{
                              backgroundColor: isSel ? meta.badgeColor : '#FFFFFF',
                              borderColor: isSel ? meta.badgeBorder : '#E2E0D8',
                              color: isSel ? meta.badgeText : '#44403C',
                            }}
                          >
                            {cid === 'NPC'
                              ? 'NP-Complete'
                              : cid === 'NP_HARD'
                                ? 'NP-Hard'
                                : cid}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Selected Class Detail Inspector */}
                <div className="rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] p-4 lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded border px-2 py-0.5 font-mono text-xs font-bold"
                      style={{
                        backgroundColor: activeMeta.badgeColor,
                        borderColor: activeMeta.badgeBorder,
                        color: activeMeta.badgeText,
                      }}
                    >
                      {activeMeta.title}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-semibold text-[#5C4938]">
                    {activeMeta.subtitle}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#261C14]">
                    {activeMeta.definition}
                  </p>

                  <div className="mt-3 rounded border border-[#E6D9C3] bg-[#FFFFFF] p-3 text-xs leading-relaxed text-[#5C4938]">
                    <span className="font-semibold text-[#261C14]">
                      Verification &amp; Reduction Rule:{' '}
                    </span>
                    {activeMeta.verificationAndReduction}
                  </div>

                  <div className="mt-3">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#5C4938]">
                      Canonical Examples
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {activeMeta.examples.map((ex) => (
                        <span
                          key={ex}
                          className="rounded border border-[#E6D9C3] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] text-[#261C14]"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Deterministic vs Non-Deterministic Interactive Stepper */}
            <section className="rounded-xl border border-[#FB923C]/70 bg-[#FFFFFF] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#261C14]">
                    2. Deterministic vs. Non-Deterministic Algorithm Stepper
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C4938]">
                    Problem: <strong>Subset Sum Decision</strong> on{' '}
                    <code>S = &#123;{SUBSET_SET.join(', ')}&#125;</code> — does
                    a subset sum to Target <code>T</code>?
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetSum(18);
                      setStepIdx(0);
                      setIsPlaying(false);
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                      targetSum === 18
                        ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                        : 'border-[#E6D9C3] bg-[#FAF3EA] text-[#5C4938]'
                    }`}
                  >
                    T = 18 (YES instance)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTargetSum(19);
                      setStepIdx(0);
                      setIsPlaying(false);
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                      targetSum === 19
                        ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                        : 'border-[#E6D9C3] bg-[#FAF3EA] text-[#5C4938]'
                    }`}
                  >
                    T = 19 (NO instance)
                  </button>
                </div>
              </div>

              {/* Mini Stepper Transport */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(0);
                    }}
                    aria-label="Reset stepper"
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E6D9C3] bg-[#FFFFFF] px-2 text-xs font-medium text-[#261C14] hover:bg-[#F7EFE3]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((p) => Math.max(0, p - 1));
                    }}
                    disabled={safeStepIdx === 0}
                    aria-label="Previous stepper step"
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E6D9C3] bg-[#FFFFFF] px-2 text-xs font-medium text-[#261C14] disabled:opacity-40"
                  >
                    <SkipBack className="h-3 w-3" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (safeStepIdx >= detVsNdSteps.length - 1) setStepIdx(0);
                      setIsPlaying((p) => !p);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#EA580C] bg-[#EA580C] px-3 text-xs font-semibold text-[#FFFFFF] hover:bg-[#C2410C]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((p) =>
                        Math.min(detVsNdSteps.length - 1, p + 1)
                      );
                    }}
                    disabled={safeStepIdx >= detVsNdSteps.length - 1}
                    aria-label="Next stepper step"
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E6D9C3] bg-[#FFFFFF] px-2 text-xs font-medium text-[#261C14] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <SkipForward className="h-3 w-3" />
                  </button>
                </div>

                <span className="rounded-full bg-[#FFEDD5] px-2.5 py-0.5 font-mono text-xs font-bold text-[#9A3412]">
                  Step {safeStepIdx + 1} / {detVsNdSteps.length}
                </span>
              </div>

              <div className="mt-2 rounded-lg border border-[#E6D9C3] border-l-4 border-l-[#F59E0B] bg-[#FEF3C7]/45 px-3.5 py-2.5 text-sm font-medium text-[#261C14]">
                {curStep.title}
              </div>

              {/* Side-by-Side Execution Panes */}
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Deterministic Pane */}
                <div className="rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#261C14]">
                      Deterministic Machine (Sequential Search)
                    </span>
                    <span className="rounded border border-[#E6D9C3] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5C4938]">
                      O(2^n) Worst
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C4938]">
                    Follows one fixed execution path, checking subsets one by
                    one.
                  </p>

                  <div className="mt-3 space-y-2 rounded border border-[#E6D9C3] bg-[#FFFFFF] p-3 font-mono text-xs">
                    <div>
                      Attempt #{curStep.detIndex + 1}:{' '}
                      <span className="font-bold">
                        &#123;{curStep.detSubset.join(', ')}&#125;
                      </span>
                    </div>
                    <div>
                      Sum = {curStep.detSum} vs Target {targetSum}
                    </div>
                    <div>
                      Status:{' '}
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${
                          curStep.detStatus === 'accepted'
                            ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                            : curStep.detStatus === 'exhausted'
                              ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                              : 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {curStep.detStatus === 'accepted'
                          ? 'MATCH FOUND -> RETURN YES'
                          : curStep.detStatus === 'exhausted'
                            ? 'ALL 2^n SUBSETS FAILED -> NO'
                            : 'MISMATCH -> TRY NEXT SUBSET'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Non-Deterministic Pane */}
                <div className="rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#261C14]">
                      Non-Deterministic Machine (2-Stage Model)
                    </span>
                    <span className="rounded border border-[#2563EB]/40 bg-[#DBEAFE] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1E40AF]">
                      Guess O(1) + Verify O(n)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C4938]">
                    Stage 1 guesses a certificate via <code>choice()</code>;
                    Stage 2 verifies deterministically.
                  </p>

                  <div className="mt-3 space-y-2 rounded border border-[#E6D9C3] bg-[#FFFFFF] p-3 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span>Stage 1 (Guess Certificate):</span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                          curStep.ndStage === 'guess'
                            ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                            : 'border-[#16A34A]/40 bg-[#DCFCE7] text-[#166534]'
                        }`}
                      >
                        {curStep.ndStage === 'guess' ? 'ACTIVE' : 'DONE (O(1))'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {curStep.ndBranches.map((b, i) => (
                        <span
                          key={i}
                          className={`rounded border px-2 py-0.5 text-[11px] ${
                            b.isChosen && curStep.ndStage !== 'guess'
                              ? 'border-[#16A34A] bg-[#DCFCE7] font-semibold text-[#166534]'
                              : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#57534E]'
                          }`}
                        >
                          &#123;{b.subset.join(',')}&#125;
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span>Stage 2 (Deterministic Verifier):</span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                          curStep.ndStatus === 'accepted'
                            ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                            : curStep.ndStatus === 'rejected'
                              ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                              : curStep.ndStatus === 'verifying'
                                ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                                : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {curStep.ndStatus === 'accepted'
                          ? 'ACCEPT (7+11=18)'
                          : curStep.ndStatus === 'rejected'
                            ? 'NO BRANCH ACCEPTS -> REJECT'
                            : curStep.ndStatus === 'verifying'
                              ? 'CHECKING SUM IN O(n)...'
                              : 'WAITING FOR CHOICE'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {/* Color Legend Strip for Stepper */}
              <div
                aria-label="Stepper color legend"
                className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-[#E7DEC8] bg-[#FBF8F3] px-3.5 py-2"
              >
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#6B5B4E]">
                  Colors:
                </span>
                {(['active', 'frontier', 'settled', 'conflict', 'idle'] as const).map(
                  (key) => {
                    const token = SEMANTIC_PALETTE[key];
                    return (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#29211B]"
                      >
                        <span
                          className="inline-block h-3 w-3 shrink-0 rounded-sm border"
                          style={{
                            backgroundColor: token.fill,
                            borderColor: token.stroke,
                          }}
                        />
                        <span>{token.label}</span>
                      </span>
                    );
                  }
                )}
              </div>
            </section>

            {/* 3. Polynomial vs Non-Deterministic Polynomial Comparison Table */}
            <section className="rounded-xl border border-[#C49A6C] bg-[#FFFFFF] p-5">
              <h2 className="text-base font-bold text-[#261C14]">
                3. Polynomial vs. Non-Deterministic Polynomial &amp; Framing Summary
              </h2>
              <div className="mt-3 overflow-x-auto rounded-lg border border-[#E6D9C3]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E6D9C3] bg-[#F4E7D8]">
                      <th className="px-3.5 py-2 font-bold text-[#78350F]">
                        Concept
                      </th>
                      <th className="px-3.5 py-2 font-bold text-[#78350F]">
                        P / Deterministic Polynomial
                      </th>
                      <th className="px-3.5 py-2 font-bold text-[#78350F]">
                        NP / Non-Deterministic Polynomial
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6D9C3]">
                    <tr className="bg-[#FFFFFF]">
                      <th className="px-3.5 py-2 font-medium text-[#5C4938]">
                        Core Question
                      </th>
                      <td className="px-3.5 py-2 text-[#261C14]">
                        Can we SOLVE the YES/NO question in O(n^k)?
                      </td>
                      <td className="px-3.5 py-2 text-[#261C14]">
                        Can we VERIFY a YES-certificate in O(n^k)?
                      </td>
                    </tr>
                    <tr className="bg-[#FAF3EA]">
                      <th className="px-3.5 py-2 font-medium text-[#5C4938]">
                        Machine Model
                      </th>
                      <td className="px-3.5 py-2 font-mono text-[#261C14]">
                        Single transition path per input
                      </td>
                      <td className="px-3.5 py-2 font-mono text-[#261C14]">
                        Stage 1 choice() guess + Stage 2 deterministic check
                      </td>
                    </tr>
                    <tr className="bg-[#FFFFFF]">
                      <th className="px-3.5 py-2 font-medium text-[#5C4938]">
                        Decision vs Optimization
                      </th>
                      <td className="px-3.5 py-2 text-[#261C14]">
                        Decision: &ldquo;Is min tour &le; K?&rdquo; (in NP / NPC)
                      </td>
                      <td className="px-3.5 py-2 text-[#261C14]">
                        Optimization: &ldquo;Find shortest tour&rdquo; (NP-Hard, not in NP)
                      </td>
                    </tr>
                    <tr className="bg-[#FAF3EA]">
                      <th className="px-3.5 py-2 font-medium text-[#5C4938]">
                        NPC Proof Template
                      </th>
                      <td colSpan={2} className="px-3.5 py-2 text-[#261C14]">
                        <strong>1.</strong> Show <code>X ∈ NP</code> (polynomial verifier) &nbsp;·&nbsp;{' '}
                        <strong>2.</strong> Reduce known NPC problem{' '}
                        <code>Y &le;_p X</code> (polynomial-time mapping preserving YES/NO).
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        }
      />
    </div>
  );
}
