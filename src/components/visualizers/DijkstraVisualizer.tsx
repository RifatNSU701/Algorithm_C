'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { DIJKSTRA_PRESETS } from '@/data/graphs';
import {
  DIJKSTRA_CODE_EXPLANATIONS,
  DIJKSTRA_CPP_CODE,
  DIJKSTRA_PSEUDOCODE,
  generateDijkstraSteps,
  type DijkstraVertexStatus,
} from '@/algorithms/dijkstra';
import { DIJKSTRA_STUDY_DATA } from '@/data/module2';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicHeaderBanner } from '@/components/study/TopicHeaderBanner';
import { TopicTabs } from '@/components/study/TopicTabs';
import { GraphCanvas } from '@/components/visualizers/GraphCanvas';

const STATUS_STYLE: Record<DijkstraVertexStatus, string> = {
  Unvisited: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
  Frontier: 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]',
  Active: 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]',
  Settled: 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]',
  'Suboptimal Lock': 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]',
};

export function DijkstraVisualizer() {
  const [presetId, setPresetId] = useState<string>(DIJKSTRA_PRESETS[0].id);
  const [sourceVertex, setSourceVertex] = useState<number>(0);

  const activePreset = useMemo(
    () =>
      DIJKSTRA_PRESETS.find((p) => p.id === presetId) ?? DIJKSTRA_PRESETS[0],
    [presetId]
  );

  const safeSource =
    sourceVertex >= 0 && sourceVertex < activePreset.nodes.length
      ? sourceVertex
      : 0;

  const steps = useMemo(
    () =>
      generateDijkstraSteps(activePreset.nodes, activePreset.edges, safeSource),
    [activePreset, safeSource]
  );

  return (
    <div className="space-y-5">
      <TopicHeaderBanner
        route="/graphs/dijkstra"
        plainSummary="Finds the shortest path from one source to every other vertex when all edge weights are non-negative."
      />

      <TopicTabs
        studyData={DIJKSTRA_STUDY_DATA}
        simulationSlot={
          <div className="space-y-4">
            {activePreset.hasNegativeEdge ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-[#EA580C] bg-[#FFEDD5] px-4 py-3 text-xs text-[#9A3412]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
                <div>
                  <div className="font-bold">
                    Watch Dijkstra Fail (Negative Edge): Why Greedy Locking Breaks
                  </div>
                  <p className="mt-0.5 leading-relaxed">
                    This graph has a negative edge (<code>2 &rarr; 1, weight = -2</code>).
                    Step through and watch Dijkstra lock Vertex <code>1</code> too early at
                    cost <code>4</code>—missing the cheaper route{' '}
                    <code>0 &rarr; 2 &rarr; 1</code> (cost <code>5 - 2 = 3</code>), which leaves
                    Vertex <code>3</code> stuck at <code>5</code> instead of the true shortest
                    distance <code>4</code>!
                  </p>
                </div>
              </div>
            ) : null}

            <SimulationShell
              steps={steps}
              pseudocode={DIJKSTRA_PSEUDOCODE}
              cppCode={DIJKSTRA_CPP_CODE}
              codeExplanations={DIJKSTRA_CODE_EXPLANATIONS}
              defaultCodeTab="cpp"
              inputControls={
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#44403C]">
                      Preset Graph:
                    </span>
                    {DIJKSTRA_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPresetId(preset.id);
                          setSourceVertex(0);
                        }}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          presetId === preset.id
                            ? preset.hasNegativeEdge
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
                const rowMap = new Map(s.rows.map((r) => [r.vertex, r]));

                const graphNodes = activePreset.nodes.map((node) => {
                  const row = rowMap.get(node.id);
                  const dStr = row && row.dist !== null ? `d=${row.dist}` : 'd=∞';
                  return {
                    ...node,
                    state: s.nodeStates[node.id] ?? 'idle',
                    badge: dStr,
                  };
                });

                const graphEdges = activePreset.edges.map((edge) => ({
                  ...edge,
                  state: s.edgeStates[edge.id] ?? 'idle',
                }));

                return (
                  <div className="space-y-3">
                    <GraphCanvas
                      nodes={graphNodes}
                      edges={graphEdges}
                      directed={true}
                      weighted={true}
                      heightClassName="h-[320px]"
                      caption={`Source = ${s.sourceVertex} | Green edges show current shortest-path tree (parent[])`}
                    />

                    {s.arithmeticDisplay ? (
                      <div
                        className={`rounded border px-3 py-2 font-mono text-xs font-medium ${
                          s.hasGreedyFailure && s.arithmeticDisplay.includes('FAIL')
                            ? 'border-[#DC2626]/40 bg-[#FEE2E2]/70 text-[#991B1B]'
                            : s.poppedBanner?.stale
                              ? 'border-[#DC2626]/40 bg-[#FEE2E2]/60 text-[#991B1B]'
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
                    {/* Min-Heap Queue */}
                    <div>
                      <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                        Min-Heap Priority Queue (dist, vertex)
                      </div>
                      <div className="min-h-[44px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                        {s.pq.length === 0 ? (
                          <span className="text-[#94A3B8]">pq is empty</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {s.pq.map((item, idx) => (
                              <span
                                key={`${item.vertex}-${item.dist}-${idx}`}
                                className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${
                                  item.isStale
                                    ? 'border-[#DC2626]/40 bg-[#FEE2E2] text-[#991B1B] line-through'
                                    : idx === 0
                                      ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                                      : 'border-[#2563EB]/40 bg-[#DBEAFE] text-[#1E40AF]'
                                }`}
                              >
                                ({item.dist}, v={item.vertex})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Vertex Table + Path Reconstruction */}
                    <div>
                      <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                        Distance Table &amp; Shortest Path Reconstruction
                      </div>
                      <div className="overflow-x-auto rounded border border-[#E2E0D8]">
                        <table className="w-full border-collapse text-left font-mono text-xs">
                          <thead className="bg-[#F3F2EE]">
                            <tr className="border-b border-[#E2E0D8]">
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                Vertex
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                dist[]
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                parent[]
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                Status
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                Path from {s.sourceVertex}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E0D8]">
                            {s.rows.map((row) => (
                              <tr
                                key={row.vertex}
                                className={
                                  row.isUpdated
                                    ? 'bg-[#DBEAFE]/60'
                                    : row.status === 'Active'
                                      ? 'bg-[#FEF3C7]/60'
                                      : row.status === 'Suboptimal Lock'
                                        ? 'bg-[#FEE2E2]/50'
                                        : 'bg-[#FFFFFF]'
                                }
                              >
                                <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  {row.vertex}
                                </td>
                                <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  {row.dist === null ? '∞' : row.dist}
                                </td>
                                <td className="px-2.5 py-1.5 text-[#334155]">
                                  {row.parent === null ? '-1' : row.parent}
                                </td>
                                <td className="px-2.5 py-1.5">
                                  <span
                                    className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[row.status]}`}
                                  >
                                    {row.status}
                                  </span>
                                </td>
                                <td className="px-2.5 py-1.5 text-[#334155]">
                                  {row.pathString}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
          </div>
        }
      />
    </div>
  );
}
