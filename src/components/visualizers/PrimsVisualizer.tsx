'use client';

import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { MST_EXAM_PRESETS } from '@/data/graphs';
import {
  PRIMS_CPP_CODE,
  PRIMS_PSEUDOCODE,
  generatePrimsSteps,
} from '@/algorithms/prims';
import { PRIMS_STUDY_DATA } from '@/data/module1';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { GraphCanvas } from '@/components/visualizers/GraphCanvas';

export function PrimsVisualizer() {
  const topic = getTopicByRoute('/graphs/prims');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [presetId, setPresetId] = useState<string>(MST_EXAM_PRESETS[0].id);
  const [startVertex, setStartVertex] = useState<number>(0);

  const activePreset = useMemo(
    () =>
      MST_EXAM_PRESETS.find((p) => p.id === presetId) ?? MST_EXAM_PRESETS[0],
    [presetId]
  );

  const safeStart =
    startVertex >= 0 && startVertex < activePreset.nodes.length
      ? startVertex
      : 0;

  const steps = useMemo(
    () =>
      generatePrimsSteps(activePreset.nodes, activePreset.edges, safeStart),
    [activePreset, safeStart]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  const comparisonTableFooter = (
    <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
      <h2 className="text-base font-semibold text-[#18181B]">
        Prim&apos;s vs Kruskal&apos;s Comparison (Exam High-Yield)
      </h2>
      <div className="mt-3 overflow-x-auto rounded-md border border-[#E2E0D8]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2E0D8] bg-[#F3F2EE]">
              <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                Dimension
              </th>
              <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                Prim&apos;s Algorithm
              </th>
              <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                Kruskal&apos;s Algorithm
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E0D8]">
            <tr className="bg-[#FFFFFF]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Growth Strategy
              </th>
              <td className="px-3.5 py-2 text-[#18181B]">
                Grows a single connected tree from a start vertex
              </td>
              <td className="px-3.5 py-2 text-[#18181B]">
                Merges multiple forests globally from lightest edge up
              </td>
            </tr>
            <tr className="bg-[#FAF9F6]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Primary Data Structures
              </th>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                Adjacency List + Min Priority Queue
              </td>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                Sorted Edge List + Disjoint Set Union (DSU)
              </td>
            </tr>
            <tr className="bg-[#FFFFFF]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Time Complexity
              </th>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                O((V + E) log V) binary heap; O(V^2) array
              </td>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                O(E log E) = O(E log V)
              </td>
            </tr>
            <tr className="bg-[#FAF9F6]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Best Suited For
              </th>
              <td className="px-3.5 py-2 text-[#18181B]">
                Dense graphs (especially O(V^2) without heap)
              </td>
              <td className="px-3.5 py-2 text-[#18181B]">
                Sparse graphs or edge-list input; disconnected forests
              </td>
            </tr>
            <tr className="bg-[#FFFFFF]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Cycle Avoidance
              </th>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                inMST[v] boolean flag
              </td>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                find(u) != find(v) in DSU
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'L-15'}
              </span>
              <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                Code + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Time O((V + E) log V)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              Prim&apos;s Algorithm
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Grow a single MST tree using a min-priority queue of candidate
              vertex keys, skipping stale heap entries via <code>inMST[u]</code>.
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
        studyData={PRIMS_STUDY_DATA}
        theoryFooterSlot={comparisonTableFooter}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={PRIMS_PSEUDOCODE}
            cppCode={PRIMS_CPP_CODE}
            defaultCodeTab="cpp"
            inputControls={
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Exam Graph:
                  </span>
                  {MST_EXAM_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setPresetId(preset.id);
                        setStartVertex(0);
                      }}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        presetId === preset.id
                          ? 'border-[#18181B] bg-[#18181B] text-[#FFFFFF]'
                          : 'border-[#E2E0D8] bg-[#FAF9F6] text-[#44403C] hover:bg-[#F3F2EE]'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#44403C]">
                  <span>Start Vertex:</span>
                  <select
                    value={safeStart}
                    onChange={(e) => setStartVertex(Number(e.target.value))}
                    aria-label="Start vertex"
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
                const keyText =
                  row && row.key !== null ? `key=${row.key}` : 'key=∞';
                return {
                  ...node,
                  state: s.nodeStates[node.id] ?? 'idle',
                  badge: keyText,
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
                    directed={false}
                    weighted={true}
                    heightClassName="h-[320px]"
                    caption={`Start = ${s.startVertex} | MST Edges: ${s.mstEdges.length}/${activePreset.nodes.length - 1} | Total Weight = ${s.totalWeight}`}
                  />

                  {s.poppedItem ? (
                    <div
                      className={`rounded border px-3 py-2 font-mono text-xs ${
                        s.poppedItem.stale
                          ? 'border-[#DC2626]/40 bg-[#FEE2E2]/60 text-[#991B1B]'
                          : 'border-[#D97706]/40 bg-[#FEF3C7]/60 text-[#92400E]'
                      }`}
                    >
                      {s.poppedItem.stale
                        ? `Popped stale heap entry {v=${s.poppedItem.vertex}, w=${s.poppedItem.weight}} — ignored because inMST[${s.poppedItem.vertex}] == true`
                        : `Popped minimum entry {v=${s.poppedItem.vertex}, w=${s.poppedItem.weight}} — vertex ${s.poppedItem.vertex} settled into MST`}
                    </div>
                  ) : null}
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;

              return (
                <div className="space-y-4">
                  {/* Top Summary Strip */}
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        Total MST Weight
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#166534]">
                        {s.totalWeight}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        MST Edges
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#18181B]">
                        {s.mstEdges.length} / {activePreset.nodes.length - 1}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        Heap Size
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#18181B]">
                        {s.pq.length}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    {/* Vertex State Table */}
                    <div className="md:col-span-7">
                      <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                        Vertex Table (key, parent, inMST)
                      </div>
                      <div className="overflow-x-auto rounded border border-[#E2E0D8]">
                        <table className="w-full border-collapse text-left font-mono text-xs">
                          <thead className="bg-[#F3F2EE]">
                            <tr className="border-b border-[#E2E0D8]">
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                Vertex
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                key
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                parent
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                inMST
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
                                    : row.isActive
                                      ? 'bg-[#FEF3C7]/60'
                                      : row.inMST
                                        ? 'bg-[#DCFCE7]/40'
                                        : 'bg-[#FFFFFF]'
                                }
                              >
                                <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  {row.vertex}
                                </td>
                                <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  {row.key === null ? '∞' : row.key}
                                </td>
                                <td className="px-2.5 py-1.5 text-[#334155]">
                                  {row.parent === null ? '-1' : row.parent}
                                </td>
                                <td className="px-2.5 py-1.5">
                                  <span
                                    className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                      row.inMST
                                        ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                                        : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]'
                                    }`}
                                  >
                                    {row.inMST ? 'true' : 'false'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Min-Priority Queue + MST Edge List */}
                    <div className="space-y-4 md:col-span-5">
                      <div>
                        <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Min-Priority Queue (w, v)
                        </div>
                        <div className="min-h-[80px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                          {s.pq.length === 0 ? (
                            <span className="text-[#94A3B8]">pq is empty</span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {s.pq.map((item, idx) => (
                                <span
                                  key={`${item.vertex}-${item.weight}-${idx}`}
                                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                                    item.isStale
                                      ? 'border-[#DC2626]/40 bg-[#FEE2E2] text-[#991B1B] line-through'
                                      : idx === 0
                                        ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                                        : 'border-[#2563EB]/40 bg-[#DBEAFE] text-[#1E40AF]'
                                  }`}
                                  title={
                                    item.isStale
                                      ? 'Stale heap entry (vertex already settled or superseded)'
                                      : undefined
                                  }
                                >
                                  ({item.weight}, v={item.vertex})
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Accepted MST Edges
                        </div>
                        <div className="min-h-[72px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                          {s.mstEdges.length === 0 ? (
                            <span className="text-[#94A3B8]">
                              No MST edges added yet
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {s.mstEdges.map((e) => (
                                <span
                                  key={e.id}
                                  className="rounded border border-[#16A34A]/50 bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534]"
                                >
                                  ({e.u}, {e.v}, w={e.weight})
                                </span>
                              ))}
                            </div>
                          )}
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
