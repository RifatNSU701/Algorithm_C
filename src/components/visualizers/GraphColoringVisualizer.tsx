'use client';

import { useMemo, useState } from 'react';
import { GRAPH_COLORING_PRESETS } from '@/data/graphs';
import {
  GRAPH_COLORING_PSEUDOCODE,
  GRAPH_COLORING_PSEUDOCODE_EXPLANATIONS,
  MATTE_GRAPH_COLORS,
  generateGraphColoringSteps,
} from '@/algorithms/graphColoring';
import { GRAPH_COLORING_STUDY_DATA } from '@/data/module3';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicHeaderBanner } from '@/components/study/TopicHeaderBanner';
import { TopicTabs } from '@/components/study/TopicTabs';
import { GraphCanvas } from '@/components/visualizers/GraphCanvas';
import { StateSpaceTree } from '@/components/visualizers/StateSpaceTree';

export function GraphColoringVisualizer() {

  const [presetId, setPresetId] = useState<string>(
    GRAPH_COLORING_PRESETS[0].id
  );
  const [mColors, setMColors] = useState<number>(3);

  const activePreset = useMemo(
    () =>
      GRAPH_COLORING_PRESETS.find((p) => p.id === presetId) ??
      GRAPH_COLORING_PRESETS[0],
    [presetId]
  );

  const steps = useMemo(
    () =>
      generateGraphColoringSteps(
        activePreset.nodes,
        activePreset.edges,
        mColors
      ),
    [activePreset, mColors]
  );

  const chromaticNumber = activePreset.id === 'gc-triangle4' ? 3 : 4;

  return (
    <div className="space-y-5">
      <TopicHeaderBanner
        route="/backtracking/graph-coloring"
        plainSummary="Assigns at most m colors to graph vertices so no two connected neighbors share the same color."
      />

      <TopicTabs
        studyData={GRAPH_COLORING_STUDY_DATA}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={GRAPH_COLORING_PSEUDOCODE}
            pseudocodeTitle="m-Coloring"
            pseudocodeExplanations={GRAPH_COLORING_PSEUDOCODE_EXPLANATIONS}
            inputControls={
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Preset Graph:
                  </span>
                  {GRAPH_COLORING_PRESETS.map((preset) => (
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

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Max Colors (m):
                  </span>
                  <div
                    className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
                    role="group"
                    aria-label="Maximum colors m"
                  >
                    {[2, 3, 4].map((mVal) => (
                      <button
                        key={mVal}
                        type="button"
                        onClick={() => setMColors(mVal)}
                        className={`rounded px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                          mColors === mVal
                            ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                            : 'text-[#57534E] hover:text-[#18181B]'
                        }`}
                      >
                        m = {mVal}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;

              const graphNodes = activePreset.nodes.map((node) => {
                const c = s.colors[node.id] ?? 0;
                const token = c > 0 ? MATTE_GRAPH_COLORS[c - 1] : null;
                return {
                  ...node,
                  state: s.nodeStates[node.id] ?? 'idle',
                  fillOverride: token?.fill,
                  strokeOverride: token?.stroke,
                  badgeTextOverride: token?.text,
                  badge: token ? `${token.short} · ${token.name}` : 'uncolored',
                };
              });

              const graphEdges = activePreset.edges.map((edge) => ({
                ...edge,
                state: s.edgeStates[edge.id] ?? 'idle',
              }));

              return (
                <div className="space-y-4">
                  {/* Available Matte Color Legend Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#44403C]">
                        Palette (m = {s.m}):
                      </span>
                      {MATTE_GRAPH_COLORS.slice(0, s.m).map((c) => (
                        <span
                          key={c.id}
                          className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold"
                          style={{
                            backgroundColor: c.fill,
                            borderColor: c.stroke,
                            color: c.text,
                          }}
                        >
                          {c.short}: {c.name}
                        </span>
                      ))}
                    </div>

                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        s.m < chromaticNumber ? 'text-[#991B1B]' : 'text-[#166534]'
                      }`}
                    >
                      χ(G) = {chromaticNumber}{' '}
                      {s.m < chromaticNumber
                        ? `(m=${s.m} will fail)`
                        : `(m=${s.m} feasible)`}
                    </span>
                  </div>

                  {/* Dual Pane: Graph SVG + State-Space Tree */}
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <div className="xl:col-span-6">
                      <GraphCanvas
                        nodes={graphNodes}
                        edges={graphEdges}
                        directed={false}
                        weighted={false}
                        heightClassName="h-[300px]"
                        caption="Red dashed border/edge indicates adjacent neighbor conflict"
                      />
                    </div>

                    <div className="xl:col-span-6">
                      <StateSpaceTree
                        nodes={s.treeNodes}
                        activeNodeId={s.activeNodeId}
                        nodeWidth={96}
                        horizontalGap={12}
                        verticalGap={50}
                        maxHeightClassName="max-h-[300px]"
                        caption="State-Space Tree (branches pruned immediately on conflict)"
                      />
                    </div>
                  </div>
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              return (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  {/* color[] Assignment Array */}
                  <div className="md:col-span-6">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      <span>color[] Assignment Array</span>
                      <span>Backtracks: {s.backtracks}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {s.colors.map((c, v) => {
                        const token = c > 0 ? MATTE_GRAPH_COLORS[c - 1] : null;
                        const isConflict =
                          s.conflictNeighbor !== null &&
                          (v === s.activeVertex || v === s.conflictNeighbor);
                        return (
                          <div
                            key={v}
                            className="flex items-center justify-between rounded border px-2.5 py-2 font-mono text-xs"
                            style={{
                              backgroundColor: token ? token.fill : '#FFFFFF',
                              borderColor: isConflict
                                ? '#DC2626'
                                : (token?.stroke ?? '#E2E0D8'),
                              color: token ? token.text : '#57534E',
                            }}
                          >
                            <span className="font-bold">v{v}</span>
                            <span className="font-semibold">
                              {token ? `${token.short} (${token.name})` : '0'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 rounded border border-[#2563EB]/30 bg-[#DBEAFE]/50 px-3 py-2 text-xs text-[#1E3A8A]">
                      <span className="font-semibold">
                        Chromatic Number χ(G) = {chromaticNumber}:
                      </span>{' '}
                      Minimum colors required for {activePreset.name.split('(')[0].trim()}.
                    </div>
                  </div>

                  {/* Conflict Check Log */}
                  <div className="md:col-span-6">
                    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Adjacency Conflict &amp; Assignment Log
                    </div>
                    <div className="max-h-40 overflow-y-auto rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-[11px] text-[#334155]">
                      {s.conflictLog.length === 0 ? (
                        <span className="text-[#94A3B8]">
                          No color checks performed yet...
                        </span>
                      ) : (
                        <div className="space-y-1">
                          {s.conflictLog.slice(-8).map((entry, idx) => (
                            <div
                              key={idx}
                              className={
                                entry.includes('CONFLICT')
                                  ? 'font-semibold text-[#991B1B]'
                                  : entry.includes('Backtrack')
                                    ? 'text-[#92400E]'
                                    : 'text-[#166534]'
                              }
                            >
                              {entry}
                            </div>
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
