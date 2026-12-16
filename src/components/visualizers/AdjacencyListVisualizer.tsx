'use client';

import { useMemo, useState } from 'react';
import { Check, Grid3X3, Plus, RotateCcw } from 'lucide-react';
import { ADJ_LIST_PRESETS, type GraphEdgeSpec } from '@/data/graphs';
import {
  ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED,
  ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
  ADJ_LIST_PSEUDOCODE,
  generateAdjacencyListSteps,
  getAdjListCppCode,
} from '@/algorithms/adjacencyList';
import { ADJACENCY_LIST_STUDY_DATA } from '@/data/module1';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { GraphCanvas } from '@/components/visualizers/GraphCanvas';

export function AdjacencyListVisualizer() {
  const topic = getTopicByRoute('/graphs/adjacency-list');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [presetId, setPresetId] = useState<string>(ADJ_LIST_PRESETS[0].id);
  const [directed, setDirected] = useState<boolean>(false);
  const [weighted, setWeighted] = useState<boolean>(true);
  const [showMatrixCompare, setShowMatrixCompare] = useState<boolean>(true);

  const activePreset = useMemo(
    () =>
      ADJ_LIST_PRESETS.find((p) => p.id === presetId) ?? ADJ_LIST_PRESETS[0],
    [presetId]
  );

  const [edges, setEdges] = useState<GraphEdgeSpec[]>(activePreset.edges);
  const [newU, setNewU] = useState<number>(0);
  const [newV, setNewV] = useState<number>(2);
  const [newW, setNewW] = useState<number>(4);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSelectPreset = (nextId: string) => {
    const found =
      ADJ_LIST_PRESETS.find((p) => p.id === nextId) ?? ADJ_LIST_PRESETS[0];
    setPresetId(found.id);
    setEdges(found.edges);
    setNewU(0);
    setNewV(Math.min(2, found.nodes.length - 1));
    setFormError(null);
  };

  const handleResetGraph = () => {
    setEdges(activePreset.edges);
    setFormError(null);
  };

  const handleAddEdge = (e: React.FormEvent) => {
    e.preventDefault();
    if (newU === newV) {
      setFormError('Choose two distinct vertices u and v.');
      return;
    }
    const duplicate = edges.some((edge) =>
      directed
        ? edge.u === newU && edge.v === newV
        : (edge.u === newU && edge.v === newV) ||
          (edge.u === newV && edge.v === newU)
    );
    if (duplicate) {
      setFormError(
        `Edge (${newU}, ${newV}) already exists in ${directed ? 'directed' : 'undirected'} mode.`
      );
      return;
    }

    const safeWeight = Number.isFinite(newW) ? Math.max(1, Math.min(99, Math.round(newW))) : 1;
    setEdges((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}-${prev.length}`,
        u: newU,
        v: newV,
        weight: safeWeight,
      },
    ]);
    setFormError(null);
  };

  const steps = useMemo(
    () =>
      generateAdjacencyListSteps(
        activePreset.nodes,
        edges,
        directed,
        weighted
      ),
    [activePreset.nodes, directed, edges, weighted]
  );

  const cppCode = useMemo(
    () => getAdjListCppCode(directed, weighted),
    [directed, weighted]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  const theoryTemplatesFooter = (
    <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
      <h2 className="text-base font-semibold text-[#18181B]">
        Exam-Ready C++ Templates (Unweighted vs Weighted)
      </h2>
      <p className="mt-1 text-xs text-[#57534E]">
        Both forms are comment-free STL C++. For a directed graph, simply omit
        the reverse <code>adj[v].push_back(...)</code> line.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-md border border-[#E2E0D8]">
          <div className="border-b border-[#E2E0D8] bg-[#F3F2EE] px-3 py-2 font-mono text-xs font-semibold text-[#18181B]">
            Unweighted: vector&lt;vector&lt;int&gt;&gt; adj(n)
          </div>
          <pre className="overflow-x-auto bg-[#FAF9F6] p-3 font-mono text-xs leading-5 text-[#1E293B]">
            {ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED.join('\n')}
          </pre>
        </div>

        <div className="overflow-hidden rounded-md border border-[#E2E0D8]">
          <div className="border-b border-[#E2E0D8] bg-[#F3F2EE] px-3 py-2 font-mono text-xs font-semibold text-[#18181B]">
            Weighted: struct Edge &#123; int to, w; &#125;
          </div>
          <pre className="overflow-x-auto bg-[#FAF9F6] p-3 font-mono text-xs leading-5 text-[#1E293B]">
            {ADJ_LIST_CPP_WEIGHTED_UNDIRECTED.join('\n')}
          </pre>
        </div>
      </div>
    </section>
  );

  return (
    <div className="space-y-5">
      {/* Topic Header */}
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'L-14'}
              </span>
              <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
                Code + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Space O(V + E)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              Adjacency List Representation
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Trace how edges populate <code>adj[u]</code> linked buckets in{' '}
              <code>O(V + E)</code> space compared to an{' '}
              <code>O(V^2)</code> Adjacency Matrix.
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
        studyData={ADJACENCY_LIST_STUDY_DATA}
        theoryFooterSlot={theoryTemplatesFooter}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={ADJ_LIST_PSEUDOCODE}
            cppCode={cppCode}
            defaultCodeTab="cpp"
            inputControls={
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Preset + Graph Mode Toggles */}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2 text-xs font-medium text-[#44403C]">
                      <span>Preset:</span>
                      <select
                        value={presetId}
                        onChange={(e) => handleSelectPreset(e.target.value)}
                        aria-label="Graph preset"
                        className="rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#18181B] focus:border-[#475569] focus:outline-none"
                      >
                        {ADJ_LIST_PRESETS.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div
                      className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
                      role="group"
                      aria-label="Directionality"
                    >
                      <button
                        type="button"
                        onClick={() => setDirected(false)}
                        className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                          !directed
                            ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                            : 'text-[#57534E] hover:text-[#18181B]'
                        }`}
                      >
                        Undirected
                      </button>
                      <button
                        type="button"
                        onClick={() => setDirected(true)}
                        className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                          directed
                            ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                            : 'text-[#57534E] hover:text-[#18181B]'
                        }`}
                      >
                        Directed
                      </button>
                    </div>

                    <div
                      className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
                      role="group"
                      aria-label="Weight mode"
                    >
                      <button
                        type="button"
                        onClick={() => setWeighted(true)}
                        className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                          weighted
                            ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                            : 'text-[#57534E] hover:text-[#18181B]'
                        }`}
                      >
                        Weighted
                      </button>
                      <button
                        type="button"
                        onClick={() => setWeighted(false)}
                        className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                          !weighted
                            ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                            : 'text-[#57534E] hover:text-[#18181B]'
                        }`}
                      >
                        Unweighted
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowMatrixCompare((prev) => !prev)}
                    aria-pressed={showMatrixCompare}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      showMatrixCompare
                        ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                        : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F3F2EE]'
                    }`}
                  >
                    <Grid3X3 className="h-3.5 w-3.5" />
                    <span>Matrix vs List Comparison</span>
                  </button>
                </div>

                {/* Add Edge Form */}
                <form
                  onSubmit={handleAddEdge}
                  className="flex flex-wrap items-center gap-2 border-t border-[#E2E0D8] pt-3"
                >
                  <span className="text-xs font-medium text-[#44403C]">
                    Add Edge:
                  </span>
                  <label className="flex items-center gap-1 text-xs text-[#57534E]">
                    <span>u</span>
                    <select
                      value={newU}
                      onChange={(e) => setNewU(Number(e.target.value))}
                      aria-label="Source vertex u"
                      className="rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#18181B]"
                    >
                      {activePreset.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center gap-1 text-xs text-[#57534E]">
                    <span>v</span>
                    <select
                      value={newV}
                      onChange={(e) => setNewV(Number(e.target.value))}
                      aria-label="Target vertex v"
                      className="rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#18181B]"
                    >
                      {activePreset.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {weighted ? (
                    <label className="flex items-center gap-1 text-xs text-[#57534E]">
                      <span>w</span>
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={newW}
                        onChange={(e) => setNewW(Number(e.target.value))}
                        aria-label="Edge weight w"
                        className="w-16 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#18181B]"
                      />
                    </label>
                  ) : null}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-md border border-[#18181B] bg-[#18181B] px-2.5 py-1 text-xs font-medium text-[#FFFFFF] hover:bg-[#27272A]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Edge</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetGraph}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#44403C] hover:bg-[#F3F2EE]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset Edges</span>
                  </button>

                  {formError ? (
                    <span className="text-xs font-medium text-[#DC2626]">
                      {formError}
                    </span>
                  ) : null}
                </form>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              const n = activePreset.nodes.length;

              const graphNodes = activePreset.nodes.map((node) => ({
                ...node,
                state: s.nodeStates[node.id] ?? 'idle',
                badge: `deg=${s.buckets[node.id]?.length ?? 0}`,
              }));

              const graphEdges = edges.map((edge) => ({
                ...edge,
                state: s.edgeStates[edge.id] ?? 'idle',
              }));

              // Build equivalent adjacency matrix for side-by-side comparison
              const matrix: Array<Array<number | null>> = Array.from(
                { length: n },
                () => Array.from({ length: n }, () => null)
              );
              for (let u = 0; u < n; u++) {
                for (const entry of s.buckets[u] ?? []) {
                  matrix[u][entry.to] = s.weighted ? entry.weight : 1;
                }
              }

              return (
                <div className="space-y-4">
                  {/* Dual View: Graph SVG + Live vector<vector<...>> Buckets */}
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <div className="xl:col-span-6">
                      <GraphCanvas
                        nodes={graphNodes}
                        edges={graphEdges}
                        directed={s.directed}
                        weighted={s.weighted}
                        heightClassName="h-[290px]"
                        caption={`V = ${n}, E = ${edges.length} (${s.directed ? 'Directed' : 'Undirected'})`}
                      />
                    </div>

                    <div className="xl:col-span-6">
                      <div className="h-full rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-[#18181B]">
                            {s.weighted
                              ? 'vector<vector<Edge>> adj'
                              : 'vector<vector<int>> adj'}
                          </span>
                          <span className="font-mono text-[11px] text-[#57534E]">
                            {s.totalEntries} list node{s.totalEntries === 1 ? '' : 's'}
                          </span>
                        </div>

                        <div className="space-y-2">
                          {s.buckets.map((bucket, u) => {
                            const isActiveRow = s.activeBucketVertex === u;
                            return (
                              <div
                                key={u}
                                className={`flex items-center gap-2 rounded border px-2.5 py-1.5 transition-colors ${
                                  isActiveRow
                                    ? 'border-[#D97706] bg-[#FEF3C7]/60'
                                    : 'border-[#E2E0D8] bg-[#FFFFFF]'
                                }`}
                              >
                                <span
                                  className={`flex h-6 w-12 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold ${
                                    isActiveRow
                                      ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                                      : 'border-[#475569]/40 bg-[#F1F5F9] text-[#18181B]'
                                  }`}
                                >
                                  adj[{u}]
                                </span>
                                <span className="font-mono text-xs text-[#78716C]">
                                  &rarr;
                                </span>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {bucket.length === 0 ? (
                                    <span className="font-mono text-[11px] italic text-[#94A3B8]">
                                      empty
                                    </span>
                                  ) : (
                                    bucket.map((entry, idx) => (
                                      <span
                                        key={`${entry.edgeId}-${idx}`}
                                        className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                                          entry.isNew
                                            ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                                            : entry.isTraversed
                                              ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                                              : 'border-[#16A34A]/50 bg-[#DCFCE7] text-[#166534]'
                                        }`}
                                      >
                                        {s.weighted
                                          ? `{${entry.to}, w=${entry.weight}}`
                                          : `${entry.to}`}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Toggleable Adjacency Matrix Comparison */}
                  {showMatrixCompare ? (
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3">
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#18181B]">
                            Side-by-Side Comparison: Adjacency Matrix ({n} &times; {n})
                          </span>
                          <p className="text-[11px] text-[#57534E]">
                            Matrix always allocates {n * n} cells ({s.weighted ? 'INF/0' : '0'} entries wasted on absent edges), whereas the Adjacency List stores {n} headers + {s.totalEntries} entries.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="rounded border border-[#16A34A]/40 bg-[#DCFCE7] px-2 py-0.5 text-[#166534]">
                            List: {n + s.totalEntries} units O(V + E)
                          </span>
                          <span className="rounded border border-[#DC2626]/30 bg-[#FEE2E2] px-2 py-0.5 text-[#991B1B]">
                            Matrix: {n * n} cells O(V&sup2;)
                          </span>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="border-collapse font-mono text-xs">
                          <thead>
                            <tr>
                              <th className="h-7 w-9 border border-[#E2E0D8] bg-[#F3F2EE] text-center text-[#57534E]">
                                u\v
                              </th>
                              {activePreset.nodes.map((col) => (
                                <th
                                  key={col.id}
                                  className="h-7 w-10 border border-[#E2E0D8] bg-[#F3F2EE] text-center font-semibold text-[#18181B]"
                                >
                                  {col.label}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {matrix.map((row, u) => (
                              <tr key={u}>
                                <th className="h-7 w-9 border border-[#E2E0D8] bg-[#F3F2EE] text-center font-semibold text-[#18181B]">
                                  {u}
                                </th>
                                {row.map((cell, v) => (
                                  <td
                                    key={v}
                                    className={`h-7 w-10 border border-[#E2E0D8] text-center tabular-nums ${
                                      cell !== null
                                        ? 'bg-[#DCFCE7] font-semibold text-[#166534]'
                                        : 'bg-[#FFFFFF] text-[#CBD5E1]'
                                    }`}
                                  >
                                    {cell !== null ? cell : s.weighted ? '∞' : '0'}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              const n = activePreset.nodes.length;
              return (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Memory &amp; Degree Summary
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                      <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                        <div className="text-[10px] text-[#57534E]">Vertices (V)</div>
                        <div className="mt-0.5 text-sm font-semibold text-[#18181B]">
                          {n}
                        </div>
                      </div>
                      <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                        <div className="text-[10px] text-[#57534E]">Edges (E)</div>
                        <div className="mt-0.5 text-sm font-semibold text-[#18181B]">
                          {edges.length}
                        </div>
                      </div>
                      <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                        <div className="text-[10px] text-[#57534E]">
                          List Entries
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-[#166534]">
                          {s.totalEntries}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Neighbor Traversal Output
                    </div>
                    <div className="min-h-[68px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs text-[#334155]">
                      {s.traversalLog.length === 0 ? (
                        <span className="text-[#94A3B8]">
                          Traversal runs after all edges are pushed...
                        </span>
                      ) : (
                        <div className="space-y-0.5">
                          {s.traversalLog.map((line, idx) => (
                            <div key={idx}>{line}</div>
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
