'use client';

import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { BELLMAN_FORD_PRESETS } from '@/data/graphs';
import {
  BELLMAN_FORD_CPP_CODE,
  BELLMAN_FORD_PSEUDOCODE,
  generateBellmanFordSteps,
  type BellmanFordEdgeRow,
} from '@/algorithms/bellmanFord';
import { BELLMAN_FORD_STUDY_DATA } from '@/data/module2';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { GraphCanvas } from '@/components/visualizers/GraphCanvas';

const OUTCOME_BADGE: Record<
  BellmanFordEdgeRow['outcome'],
  { label: string; className: string }
> = {
  pending: {
    label: 'Pending',
    className: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
  },
  relaxed: {
    label: 'Relaxed',
    className: 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]',
  },
  'no-change': {
    label: 'No Change',
    className: 'border-[#CBD5E1] bg-[#FFFFFF] text-[#57534E]',
  },
  unreachable: {
    label: 'u = INF',
    className: 'border-[#CBD5E1] bg-[#F3F2EE] text-[#78716C]',
  },
  'cycle-edge': {
    label: 'Neg Cycle!',
    className: 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]',
  },
};

export function BellmanFordVisualizer() {
  const topic = getTopicByRoute('/graphs/bellman-ford');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [presetId, setPresetId] = useState<string>(BELLMAN_FORD_PRESETS[0].id);
  const [sourceVertex, setSourceVertex] = useState<number>(0);

  const activePreset = useMemo(
    () =>
      BELLMAN_FORD_PRESETS.find((p) => p.id === presetId) ??
      BELLMAN_FORD_PRESETS[0],
    [presetId]
  );

  const safeSource =
    sourceVertex >= 0 && sourceVertex < activePreset.nodes.length
      ? sourceVertex
      : 0;

  const steps = useMemo(
    () =>
      generateBellmanFordSteps(
        activePreset.nodes,
        activePreset.edges,
        safeSource
      ),
    [activePreset, safeSource]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'L-16'}
              </span>
              <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                Code + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Time O(V · E)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              Bellman–Ford Algorithm
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Relax all edges for <code>V - 1</code> passes to handle negative
              edge weights, then run Pass <code>V</code> to detect negative
              cycles.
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
        studyData={BELLMAN_FORD_STUDY_DATA}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={BELLMAN_FORD_PSEUDOCODE}
            cppCode={BELLMAN_FORD_CPP_CODE}
            defaultCodeTab="cpp"
            inputControls={
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Preset Graph:
                  </span>
                  {BELLMAN_FORD_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setPresetId(preset.id);
                        setSourceVertex(0);
                      }}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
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

                <label className="flex items-center gap-2 text-xs font-medium text-[#44403C]">
                  <span>Source Vertex:</span>
                  <select
                    value={safeSource}
                    onChange={(e) => setSourceVertex(Number(e.target.value))}
                    aria-label="Source vertex"
                    className="rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs font-semibold text-[#18181B]"
                  >
                    {activePreset.nodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        Vertex {node.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              const graphNodes = activePreset.nodes.map((node) => {
                const d = s.dist[node.id];
                return {
                  ...node,
                  state: s.nodeStates[node.id] ?? 'idle',
                  badge: d === null ? 'd=∞' : `d=${d}`,
                };
              });

              const graphEdges = activePreset.edges.map((edge) => ({
                ...edge,
                state: s.edgeStates[edge.id] ?? 'idle',
              }));

              return (
                <div className="space-y-3">
                  {/* Pass Banner Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          s.hasNegativeCycle
                            ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                            : s.isCycleCheckPass
                              ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                              : 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                        }`}
                      >
                        {s.currentPass === 0
                          ? 'Initialization'
                          : s.isCycleCheckPass
                            ? `Pass ${s.currentPass} (Negative-Cycle Check)`
                            : `Pass ${s.currentPass} of ${s.totalRelaxPasses}`}
                      </span>
                      <span className="font-mono text-xs text-[#44403C]">
                        Source = {s.sourceVertex}
                      </span>
                    </div>

                    {s.hasNegativeCycle ? (
                      <span className="font-mono text-xs font-semibold text-[#DC2626]">
                        Negative-Weight Cycle Detected!
                      </span>
                    ) : null}
                  </div>

                  <GraphCanvas
                    nodes={graphNodes}
                    edges={graphEdges}
                    directed={true}
                    weighted={true}
                    heightClassName="h-[310px]"
                    caption="Amber = edge currently checked | Green = parent[] tree edge | Red dashed = edge violating optimality on Pass V"
                  />

                  {s.arithmeticDisplay ? (
                    <div
                      className={`rounded border px-3 py-2 font-mono text-xs font-medium ${
                        s.arithmeticDisplay.includes('CYCLE')
                          ? 'border-[#DC2626]/50 bg-[#FEE2E2]/70 text-[#991B1B]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#18181B]'
                      }`}
                    >
                      {s.arithmeticDisplay}
                    </div>
                  ) : null}
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;

              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    {/* Edge List Table */}
                    <div className="md:col-span-5">
                      <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                        Edge List (Pass {s.currentPass === 0 ? '-' : s.currentPass})
                      </div>
                      <div className="max-h-60 overflow-y-auto rounded border border-[#E2E0D8]">
                        <table className="w-full border-collapse text-left font-mono text-xs">
                          <thead className="sticky top-0 bg-[#F3F2EE]">
                            <tr className="border-b border-[#E2E0D8]">
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                Edge
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                w
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                Outcome
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E0D8]">
                            {s.edgeRows.map((row) => {
                              const badge = OUTCOME_BADGE[row.outcome];
                              return (
                                <tr
                                  key={row.id}
                                  className={
                                    row.isActive
                                      ? 'bg-[#FEF3C7]/60'
                                      : 'bg-[#FFFFFF]'
                                  }
                                >
                                  <td className="px-2.5 py-1.5 text-[#18181B]">
                                    {row.u} &rarr; {row.v}
                                  </td>
                                  <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                    {row.weight}
                                  </td>
                                  <td className="px-2.5 py-1.5">
                                    <span
                                      className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badge.className}`}
                                    >
                                      {badge.label}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Current dist[] / parent[] + Pass Evolution Table */}
                    <div className="space-y-4 md:col-span-7">
                      <div>
                        <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Pass-by-Pass dist[] Evolution (Exam Hand-Trace)
                        </div>
                        <div className="overflow-x-auto rounded border border-[#E2E0D8]">
                          <table className="w-full border-collapse text-left font-mono text-xs">
                            <thead className="bg-[#F3F2EE]">
                              <tr className="border-b border-[#E2E0D8]">
                                <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  Pass
                                </th>
                                {activePreset.nodes.map((node) => (
                                  <th
                                    key={node.id}
                                    className="px-2.5 py-1.5 text-center font-semibold text-[#18181B]"
                                  >
                                    d[{node.label}]
                                  </th>
                                ))}
                                <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  Relaxed
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E0D8]">
                              {s.passHistory.map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className={
                                    row.isCyclePass
                                      ? s.hasNegativeCycle
                                        ? 'bg-[#FEE2E2]/50'
                                        : 'bg-[#DCFCE7]/40'
                                      : 'bg-[#FFFFFF]'
                                  }
                                >
                                  <td className="whitespace-nowrap px-2.5 py-1.5 font-semibold text-[#18181B]">
                                    {row.passLabel}
                                  </td>
                                  {row.dists.map((d, vIdx) => (
                                    <td
                                      key={vIdx}
                                      className="px-2.5 py-1.5 text-center tabular-nums text-[#334155]"
                                    >
                                      {d === null ? '∞' : d}
                                    </td>
                                  ))}
                                  <td className="px-2.5 py-1.5 text-center font-semibold text-[#18181B]">
                                    {row.relaxedCount}
                                  </td>
                                </tr>
                              ))}
                              {/* Live in-progress row */}
                              {s.currentPass > 0 &&
                              s.passHistory.length <= s.currentPass ? (
                                <tr className="bg-[#FEF3C7]/40">
                                  <td className="whitespace-nowrap px-2.5 py-1.5 font-semibold text-[#92400E]">
                                    Pass {s.currentPass} (live)
                                  </td>
                                  {s.dist.map((d, vIdx) => (
                                    <td
                                      key={vIdx}
                                      className={`px-2.5 py-1.5 text-center tabular-nums font-semibold ${
                                        s.updatedVertex === vIdx
                                          ? 'bg-[#DBEAFE] text-[#1E40AF]'
                                          : 'text-[#18181B]'
                                      }`}
                                    >
                                      {d === null ? '∞' : d}
                                    </td>
                                  ))}
                                  <td className="px-2.5 py-1.5 text-center text-[#57534E]">
                                    …
                                  </td>
                                </tr>
                              ) : null}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Current parent[] Pointers
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {s.parent.map((p, v) => (
                            <span
                              key={v}
                              className="rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs text-[#18181B]"
                            >
                              p[{v}] ={' '}
                              <span className="font-semibold">
                                {p === null ? '-1' : p}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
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
