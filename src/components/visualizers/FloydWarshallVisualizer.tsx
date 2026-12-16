'use client';

import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Info } from 'lucide-react';
import { FLOYD_WARSHALL_PRESETS } from '@/data/graphs';
import {
  FLOYD_WARSHALL_PSEUDOCODE,
  generateFloydWarshallSteps,
  type FloydStepMode,
} from '@/algorithms/floydWarshall';
import { FLOYD_WARSHALL_STUDY_DATA } from '@/data/module2';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { GraphCanvas } from '@/components/visualizers/GraphCanvas';

function ShortestPathComparisonAndJohnson() {
  const [johnsonOpen, setJohnsonOpen] = useState(false);

  return (
    <div className="space-y-5">
      {/* Shortest Path Algorithm Comparison Table */}
      <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <h2 className="text-base font-semibold text-[#18181B]">
          Shortest Path Algorithms Comparison (L-16 &amp; L-17)
        </h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-[#E2E0D8]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#F3F2EE]">
                <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                  Criteria
                </th>
                <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                  Dijkstra
                </th>
                <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                  Bellman–Ford
                </th>
                <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                  Floyd–Warshall
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8]">
              <tr className="bg-[#FFFFFF]">
                <th className="px-3.5 py-2 font-medium text-[#44403C]">
                  Problem Type
                </th>
                <td className="px-3.5 py-2 text-[#18181B]">
                  Single-Source (SSSP)
                </td>
                <td className="px-3.5 py-2 text-[#18181B]">
                  Single-Source (SSSP)
                </td>
                <td className="px-3.5 py-2 text-[#18181B]">
                  All-Pairs (APSP)
                </td>
              </tr>
              <tr className="bg-[#FAF9F6]">
                <th className="px-3.5 py-2 font-medium text-[#44403C]">
                  Negative Weights
                </th>
                <td className="px-3.5 py-2 font-semibold text-[#991B1B]">
                  No (Greedy fails)
                </td>
                <td className="px-3.5 py-2 font-semibold text-[#166534]">
                  Yes
                </td>
                <td className="px-3.5 py-2 font-semibold text-[#166534]">
                  Yes
                </td>
              </tr>
              <tr className="bg-[#FFFFFF]">
                <th className="px-3.5 py-2 font-medium text-[#44403C]">
                  Negative Cycle Detection
                </th>
                <td className="px-3.5 py-2 text-[#57534E]">Not supported</td>
                <td className="px-3.5 py-2 font-mono text-[#18181B]">
                  Yes (Pass V)
                </td>
                <td className="px-3.5 py-2 font-mono text-[#18181B]">
                  Yes (D[i][i] &lt; 0)
                </td>
              </tr>
              <tr className="bg-[#FAF9F6]">
                <th className="px-3.5 py-2 font-medium text-[#44403C]">
                  Time Complexity
                </th>
                <td className="px-3.5 py-2 font-mono font-semibold text-[#18181B]">
                  O((V + E) log V)
                </td>
                <td className="px-3.5 py-2 font-mono font-semibold text-[#18181B]">
                  O(V · E)
                </td>
                <td className="px-3.5 py-2 font-mono font-semibold text-[#18181B]">
                  O(V&sup3;)
                </td>
              </tr>
              <tr className="bg-[#FFFFFF]">
                <th className="px-3.5 py-2 font-medium text-[#44403C]">
                  Space Complexity
                </th>
                <td className="px-3.5 py-2 font-mono text-[#18181B]">
                  O(V + E)
                </td>
                <td className="px-3.5 py-2 font-mono text-[#18181B]">
                  O(V + E)
                </td>
                <td className="px-3.5 py-2 font-mono text-[#18181B]">
                  O(V&sup2;)
                </td>
              </tr>
              <tr className="bg-[#FAF9F6]">
                <th className="px-3.5 py-2 font-medium text-[#44403C]">
                  Best Use Case
                </th>
                <td className="px-3.5 py-2 text-[#18181B]">
                  Fastest SSSP for non-negative weights
                </td>
                <td className="px-3.5 py-2 text-[#18181B]">
                  Graphs with negative edges or cycle checks
                </td>
                <td className="px-3.5 py-2 text-[#18181B]">
                  Dense graphs / small V (&le; 400) needing all pairs
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Optional L-17 Reference: Johnson's Algorithm */}
      <section className="overflow-hidden rounded-lg border border-[#E2E0D8] bg-[#FFFFFF]">
        <button
          type="button"
          onClick={() => setJohnsonOpen((prev) => !prev)}
          aria-expanded={johnsonOpen}
          className="flex w-full items-center justify-between bg-[#F3F2EE] px-5 py-3 text-left hover:bg-[#EAE8E1]"
        >
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#2563EB]" />
            <span className="text-sm font-semibold text-[#18181B]">
              Optional L-17 Reference: Johnson&apos;s Algorithm (Sparse All-Pairs)
            </span>
          </div>
          {johnsonOpen ? (
            <ChevronDown className="h-4 w-4 text-[#57534E]" />
          ) : (
            <ChevronRight className="h-4 w-4 text-[#57534E]" />
          )}
        </button>

        {johnsonOpen ? (
          <div className="space-y-3 border-t border-[#E2E0D8] p-5 text-xs leading-relaxed text-[#44403C]">
            <p>
              For sparse graphs with negative edge weights (no negative cycles),{' '}
              <strong>Johnson&apos;s Algorithm</strong> computes all-pairs shortest
              paths in <code>O(V&sup2; log V + VE)</code>, beating{' '}
              <code>O(V&sup3;)</code> Floyd–Warshall:
            </p>
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Add a dummy source vertex <code>s</code> with zero-weight directed
                edges <code>(s &rarr; v, 0)</code> to every vertex{' '}
                <code>v</code>.
              </li>
              <li>
                Run <strong>Bellman–Ford</strong> from <code>s</code> once to
                compute vertex potentials <code>h(v) = dist(s, v)</code> (or abort
                if a negative cycle is detected).
              </li>
              <li>
                Reweight every edge using{' '}
                <code className="rounded bg-[#F3F2EE] px-1.5 py-0.5 font-mono text-[#18181B]">
                  w&apos;(u, v) = w(u, v) + h(u) - h(v) &ge; 0
                </code>{' '}
                (non-negative by triangle inequality, while preserving shortest-path
                ordering between every pair).
              </li>
              <li>
                Run <strong>Dijkstra</strong> from every vertex <code>u</code> on
                the reweighted non-negative graph, then recover true distances via{' '}
                <code>d(u, v) = d&apos;(u, v) - h(u) + h(v)</code>.
              </li>
            </ol>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export function FloydWarshallVisualizer() {
  const topic = getTopicByRoute('/graphs/floyd-warshall');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [presetId, setPresetId] = useState<string>(
    FLOYD_WARSHALL_PRESETS[0].id
  );
  const [stepMode, setStepMode] = useState<FloydStepMode>('cell');

  const activePreset = useMemo(
    () =>
      FLOYD_WARSHALL_PRESETS.find((p) => p.id === presetId) ??
      FLOYD_WARSHALL_PRESETS[0],
    [presetId]
  );

  const steps = useMemo(
    () =>
      generateFloydWarshallSteps(
        activePreset.nodes,
        activePreset.edges,
        stepMode
      ),
    [activePreset, stepMode]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'L-17'}
              </span>
              <span className="rounded border border-[#2563EB]/30 bg-[#DBEAFE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1E40AF]">
                Theory + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Time O(V&sup3;) · Space O(V&sup2;)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              Floyd–Warshall &amp; Shortest Path Comparison
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              All-pairs shortest paths dynamic programming across intermediate
              layers <code>D^(0) .. D^(V-1)</code> with negative-cycle diagonal
              detection.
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
        studyData={FLOYD_WARSHALL_STUDY_DATA}
        theoryFooterSlot={<ShortestPathComparisonAndJohnson />}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={FLOYD_WARSHALL_PSEUDOCODE}
            pseudocodeTitle="Floyd–Warshall Pseudocode"
            inputControls={
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Preset Graph:
                  </span>
                  {FLOYD_WARSHALL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setPresetId(preset.id)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        presetId === preset.id
                          ? preset.hasNegativeCycle
                            ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                            : 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#44403C] hover:bg-[#F3F2EE]'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <div
                  className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
                  role="group"
                  aria-label="Stepping granularity"
                >
                  <button
                    type="button"
                    onClick={() => setStepMode('cell')}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      stepMode === 'cell'
                        ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                        : 'text-[#57534E] hover:text-[#18181B]'
                    }`}
                  >
                    Cell-by-Cell
                  </button>
                  <button
                    type="button"
                    onClick={() => setStepMode('layer')}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      stepMode === 'layer'
                        ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                        : 'text-[#57534E] hover:text-[#18181B]'
                    }`}
                  >
                    By k-Layer
                  </button>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              const updatedSet = new Set(
                s.updatedCells.map((c) => `${c.i}-${c.j}`)
              );
              const negDiagSet = new Set(s.negativeDiagonalIndices);

              const graphNodes = activePreset.nodes.map((node) => ({
                ...node,
                state: s.nodeStates[node.id] ?? 'idle',
                badge:
                  s.k === node.id
                    ? 'k (pivot)'
                    : s.activeI === node.id
                      ? 'i (src)'
                      : s.activeJ === node.id
                        ? 'j (dst)'
                        : undefined,
              }));

              const graphEdges = activePreset.edges.map((edge) => ({
                ...edge,
                state: s.edgeStates[edge.id] ?? 'idle',
              }));

              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    {/* Graph SVG */}
                    <div className="xl:col-span-6">
                      <GraphCanvas
                        nodes={graphNodes}
                        edges={graphEdges}
                        directed={true}
                        weighted={true}
                        heightClassName="h-[290px]"
                        caption={`Matrix Layer: ${s.layerLabel} | Intermediate k = ${s.k ?? '-'}`}
                      />
                    </div>

                    {/* V x V DP Distance Matrix */}
                    <div className="xl:col-span-6">
                      <div className="h-full rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3">
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-[#18181B]">
                            Distance Matrix {s.layerLabel}
                          </span>
                          {s.k !== null ? (
                            <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                              Pivot k = {s.k}
                            </span>
                          ) : null}
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse font-mono text-xs">
                            <thead>
                              <tr>
                                <th className="h-8 w-10 border border-[#E2E0D8] bg-[#F3F2EE] text-center text-[#57534E]">
                                  i\j
                                </th>
                                {activePreset.nodes.map((col) => (
                                  <th
                                    key={col.id}
                                    className={`h-8 border border-[#E2E0D8] text-center font-semibold ${
                                      s.k === col.id
                                        ? 'bg-[#FEF3C7] text-[#92400E]'
                                        : 'bg-[#F3F2EE] text-[#18181B]'
                                    }`}
                                  >
                                    {col.label}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {s.matrix.map((row, i) => (
                                <tr key={i}>
                                  <th
                                    className={`h-9 w-10 border border-[#E2E0D8] text-center font-semibold ${
                                      s.k === i
                                        ? 'bg-[#FEF3C7] text-[#92400E]'
                                        : 'bg-[#F3F2EE] text-[#18181B]'
                                    }`}
                                  >
                                    {i}
                                  </th>
                                  {row.map((val, j) => {
                                    const isDiagNeg =
                                      i === j && negDiagSet.has(i);
                                    const isTarget =
                                      s.activeI === i && s.activeJ === j;
                                    const isUpdated = updatedSet.has(`${i}-${j}`);
                                    const isPivotLine =
                                      s.k !== null && (i === s.k || j === s.k);

                                    let cellClass =
                                      'bg-[#FFFFFF] text-[#18181B]';
                                    if (isDiagNeg) {
                                      cellClass =
                                        'bg-[#FEE2E2] font-bold text-[#991B1B] ring-1 ring-inset ring-[#DC2626]';
                                    } else if (isUpdated) {
                                      cellClass =
                                        'bg-[#DCFCE7] font-bold text-[#166534] ring-1 ring-inset ring-[#16A34A]';
                                    } else if (isTarget) {
                                      cellClass =
                                        'bg-[#DBEAFE] font-semibold text-[#1E40AF] ring-1 ring-inset ring-[#2563EB]';
                                    } else if (isPivotLine) {
                                      cellClass =
                                        'bg-[#FEF3C7]/45 text-[#78350F]';
                                    } else if (val === null) {
                                      cellClass = 'bg-[#FFFFFF] text-[#94A3B8]';
                                    }

                                    return (
                                      <td
                                        key={j}
                                        className={`h-9 border border-[#E2E0D8] text-center tabular-nums transition-colors ${cellClass}`}
                                      >
                                        {val === null ? '∞' : val}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live Recurrence Calculation Strip */}
                  {s.calculationDisplay ? (
                    <div
                      className={`rounded border px-3 py-2 font-mono text-xs font-medium ${
                        s.negativeDiagonalIndices.length > 0
                          ? 'border-[#DC2626]/40 bg-[#FEE2E2]/70 text-[#991B1B]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#18181B]'
                      }`}
                    >
                      {s.calculationDisplay}
                    </div>
                  ) : null}
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              return (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 font-mono text-xs">
                  <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3">
                    <div className="text-[10px] text-[#57534E]">Current Matrix</div>
                    <div className="mt-0.5 text-sm font-semibold text-[#18181B]">
                      {s.layerLabel}
                    </div>
                  </div>
                  <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3">
                    <div className="text-[10px] text-[#57534E]">
                      Cells Updated in Step
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#166534]">
                      {s.updatedCells.length}
                    </div>
                  </div>
                  <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3">
                    <div className="text-[10px] text-[#57534E]">
                      Diagonal Status
                    </div>
                    <div
                      className={`mt-0.5 text-sm font-semibold ${
                        s.negativeDiagonalIndices.length > 0
                          ? 'text-[#DC2626]'
                          : 'text-[#166534]'
                      }`}
                    >
                      {s.negativeDiagonalIndices.length > 0
                        ? `D[${s.negativeDiagonalIndices.join(',')}][..] < 0`
                        : 'All D[i][i] >= 0'}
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
