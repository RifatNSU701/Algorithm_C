'use client';

import { useMemo, useState } from 'react';
import { BookOpen, Check } from 'lucide-react';
import { MST_EXAM_PRESETS } from '@/data/graphs';
import {
  KRUSKAL_PSEUDOCODE,
  generateKruskalSteps,
  type KruskalEdgeStatus,
} from '@/algorithms/kruskal';
import { KRUSKAL_STUDY_DATA } from '@/data/module1';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { GraphCanvas } from '@/components/visualizers/GraphCanvas';

const STATUS_BADGE: Record<
  KruskalEdgeStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Pending',
    className: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
  },
  checking: {
    label: 'Checked',
    className: 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]',
  },
  in_mst: {
    label: 'In MST',
    className: 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]',
  },
  cycle: {
    label: 'Cycle',
    className: 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]',
  },
};

function MstPropertiesCallout() {
  const [activeProp, setActiveProp] = useState<'cut' | 'cycle'>('cut');

  return (
    <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-[#18181B]">
            MST Cut &amp; Cycle Property Reference
          </h2>
        </div>

        <div className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5">
          <button
            type="button"
            onClick={() => setActiveProp('cut')}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
              activeProp === 'cut'
                ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            Cut Property (Safe Edge)
          </button>
          <button
            type="button"
            onClick={() => setActiveProp('cycle')}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
              activeProp === 'cycle'
                ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            Cycle Property (Redundant Edge)
          </button>
        </div>
      </div>

      {activeProp === 'cut' ? (
        <div className="mt-3 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="font-mono text-xs font-semibold text-[#166534]">
              CUT PROPERTY &rarr; WHY KRUSKAL ACCEPTS
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#44403C]">
              Partition vertices into two disjoint sets <code>(S, V - S)</code>.
              Among all edges crossing the cut, the minimum-weight crossing edge{' '}
              <code>e*</code> is <strong>safe</strong> and belongs to an MST.
              When Kruskal connects two separate DSU components, it picks the
              lightest edge across that component&apos;s cut.
            </p>
          </div>

          <div className="md:col-span-5">
            <svg
              viewBox="0 0 280 120"
              role="img"
              aria-label="MST Cut Property mini diagram"
              className="h-28 w-full rounded border border-[#E2E0D8] bg-[#FAF9F6]"
            >
              <rect
                x="14"
                y="14"
                width="92"
                height="92"
                rx="12"
                fill="#DBEAFE"
                stroke="#2563EB"
                strokeDasharray="4 3"
              />
              <text x="24" y="30" className="font-mono text-[10px] font-semibold" fill="#1E40AF">
                Set S
              </text>
              <rect
                x="174"
                y="14"
                width="92"
                height="92"
                rx="12"
                fill="#F1F5F9"
                stroke="#475569"
                strokeDasharray="4 3"
              />
              <text x="184" y="30" className="font-mono text-[10px] font-semibold" fill="#334155">
                V - S
              </text>
              <line x1="140" y1="6" x2="140" y2="114" stroke="#94A3B8" strokeDasharray="3 3" />
              <line x1="84" y1="52" x2="196" y2="52" stroke="#16A34A" strokeWidth="3" />
              <line x1="84" y1="84" x2="196" y2="84" stroke="#94A3B8" strokeWidth="1.5" />
              <circle cx="84" cy="52" r="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
              <circle cx="196" cy="52" r="10" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
              <circle cx="84" cy="84" r="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
              <circle cx="196" cy="84" r="10" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
              <rect x="122" y="34" width="36" height="16" rx="4" fill="#DCFCE7" stroke="#16A34A" />
              <text x="140" y="45" textAnchor="middle" className="font-mono text-[9px] font-bold" fill="#166534">
                w = 3
              </text>
              <rect x="122" y="88" width="36" height="16" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
              <text x="140" y="99" textAnchor="middle" className="font-mono text-[9px]" fill="#475569">
                w = 9
              </text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="font-mono text-xs font-semibold text-[#991B1B]">
              CYCLE PROPERTY &rarr; WHY KRUSKAL REJECTS
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#44403C]">
              For any simple cycle <code>C</code> in the graph, the strictly
              heaviest edge <code>e_max</code> on <code>C</code> can{' '}
              <strong>never</strong> belong to any MST (removing it and keeping
              the lighter path keeps vertices connected at lower cost). When{' '}
              <code>find(u) == find(v)</code>, the current edge is the heaviest
              edge completing that cycle.
            </p>
          </div>

          <div className="md:col-span-5">
            <svg
              viewBox="0 0 280 120"
              role="img"
              aria-label="MST Cycle Property mini diagram"
              className="h-28 w-full rounded border border-[#E2E0D8] bg-[#FAF9F6]"
            >
              <line x1="70" y1="88" x2="140" y2="26" stroke="#16A34A" strokeWidth="2.5" />
              <line x1="140" y1="26" x2="210" y2="88" stroke="#16A34A" strokeWidth="2.5" />
              <line
                x1="70"
                y1="88"
                x2="210"
                y2="88"
                stroke="#DC2626"
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
              <circle cx="140" cy="26" r="11" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
              <circle cx="70" cy="88" r="11" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
              <circle cx="210" cy="88" r="11" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
              <text x="90" y="50" className="font-mono text-[10px] font-bold" fill="#166534">
                2
              </text>
              <text x="184" y="50" className="font-mono text-[10px] font-bold" fill="#166534">
                4
              </text>
              <rect x="108" y="94" width="64" height="18" rx="4" fill="#FEE2E2" stroke="#DC2626" />
              <text x="140" y="106" textAnchor="middle" className="font-mono text-[9px] font-bold" fill="#991B1B">
                w=9 (Drop)
              </text>
            </svg>
          </div>
        </div>
      )}
    </section>
  );
}

export function KruskalVisualizer() {
  const topic = getTopicByRoute('/graphs/kruskal');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [presetId, setPresetId] = useState<string>(MST_EXAM_PRESETS[0].id);
  const [showPropertyCard, setShowPropertyCard] = useState<boolean>(false);

  const activePreset = useMemo(
    () =>
      MST_EXAM_PRESETS.find((p) => p.id === presetId) ?? MST_EXAM_PRESETS[0],
    [presetId]
  );

  const steps = useMemo(
    () => generateKruskalSteps(activePreset.nodes, activePreset.edges),
    [activePreset]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'L-15'}
              </span>
              <span className="rounded border border-[#2563EB]/30 bg-[#DBEAFE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1E40AF]">
                Theory + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Time O(E log E)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              MST Properties &amp; Kruskal&apos;s Algorithm
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Sort edges ascending by weight and merge disjoint components using
              Disjoint Set Union (Path Compression + Union by Rank).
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
        studyData={KRUSKAL_STUDY_DATA}
        theoryBannerSlot={<MstPropertiesCallout />}
        simulationSlot={
          <div className="space-y-4">
            {showPropertyCard ? <MstPropertiesCallout /> : null}

            <SimulationShell
              steps={steps}
              pseudocode={KRUSKAL_PSEUDOCODE}
              pseudocodeTitle="Kruskal + DSU Pseudocode"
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
                        onClick={() => setPresetId(preset.id)}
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

                  <button
                    type="button"
                    onClick={() => setShowPropertyCard((prev) => !prev)}
                    aria-pressed={showPropertyCard}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      showPropertyCard
                        ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                        : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F3F2EE]'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>MST Cut &amp; Cycle Property</span>
                  </button>
                </div>
              }
              renderCanvas={(step) => {
                const s = step.state;
                const dsuByVertex = new Map(s.dsuRows.map((r) => [r.vertex, r]));

                const graphNodes = activePreset.nodes.map((node) => {
                  const row = dsuByVertex.get(node.id);
                  return {
                    ...node,
                    state: s.nodeStates[node.id] ?? 'idle',
                    badge: row ? `r=${row.root}` : undefined,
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
                      caption={`MST Progress: ${s.mstEdgeCount} / ${s.targetEdgeCount} edges | Total Weight = ${s.totalWeight} | Node badges show DSU root (r)`}
                    />
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#334155]">
                      {s.lastCheckSummary}
                    </div>
                  </div>
                );
              }}
              renderInspector={(step) => {
                const s = step.state;

                return (
                  <div className="space-y-4">
                    {/* Metrics Row */}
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
                          {s.mstEdgeCount} / {s.targetEdgeCount}
                        </div>
                      </div>
                      <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                        <div className="text-[10px] text-[#57534E]">
                          Total Edges
                        </div>
                        <div className="mt-0.5 text-base font-semibold text-[#18181B]">
                          {s.sortedEdges.length}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* Sorted Edge Queue */}
                      <div>
                        <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Sorted Edge Queue
                        </div>
                        <div className="max-h-64 overflow-y-auto rounded border border-[#E2E0D8]">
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
                                  Status
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E0D8]">
                              {s.sortedEdges.map((edge) => {
                                const badge = STATUS_BADGE[edge.status];
                                return (
                                  <tr
                                    key={edge.id}
                                    className={
                                      edge.status === 'checking'
                                        ? 'bg-[#FEF3C7]/40'
                                        : 'bg-[#FFFFFF]'
                                    }
                                  >
                                    <td className="px-2.5 py-1.5 text-[#18181B]">
                                      ({edge.u}, {edge.v})
                                    </td>
                                    <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                      {edge.weight}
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

                      {/* DSU Table */}
                      <div>
                        <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                          Disjoint Set Union (DSU)
                        </div>
                        <div className="overflow-x-auto rounded border border-[#E2E0D8]">
                          <table className="w-full border-collapse text-left font-mono text-xs">
                            <thead className="bg-[#F3F2EE]">
                              <tr className="border-b border-[#E2E0D8]">
                                <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  Vertex
                                </th>
                                <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  Parent
                                </th>
                                <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  Rank
                                </th>
                                <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                  Root
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E0D8]">
                              {s.dsuRows.map((row) => (
                                <tr
                                  key={row.vertex}
                                  className={
                                    row.isHighlighted
                                      ? 'bg-[#FEF3C7]/60'
                                      : 'bg-[#FFFFFF]'
                                  }
                                >
                                  <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                    {row.vertex}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#334155]">
                                    {row.parent}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#334155]">
                                    {row.rank}
                                  </td>
                                  <td className="px-2.5 py-1.5 font-semibold text-[#166534]">
                                    {row.root}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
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
