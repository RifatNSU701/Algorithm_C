'use client';

import { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import {
  KNAPSACK_BB_PRESETS,
  KNAPSACK_BB_PSEUDOCODE,
  generateKnapsackBBSteps,
  type KnapsackItemInput,
  type KnapsackStrategy,
} from '@/algorithms/knapsackBB';
import { KNAPSACK_BB_STUDY_DATA } from '@/data/module3';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { StateSpaceTree } from '@/components/visualizers/StateSpaceTree';

export function KnapsackBBVisualizer() {
  const topic = getTopicByRoute('/branch-and-bound/knapsack');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [presetId, setPresetId] = useState<string>(KNAPSACK_BB_PRESETS[0].id);
  const [items, setItems] = useState<KnapsackItemInput[]>(
    KNAPSACK_BB_PRESETS[0].items
  );
  const [capacity, setCapacity] = useState<number>(
    KNAPSACK_BB_PRESETS[0].capacity
  );
  const [strategy, setStrategy] = useState<KnapsackStrategy>('best-first');

  const handleSelectPreset = (nextId: string) => {
    const found =
      KNAPSACK_BB_PRESETS.find((p) => p.id === nextId) ??
      KNAPSACK_BB_PRESETS[0];
    setPresetId(found.id);
    setItems(found.items.map((i) => ({ ...i })));
    setCapacity(found.capacity);
  };

  const handleUpdateItem = (
    idx: number,
    field: 'weight' | 'value',
    rawVal: number
  ) => {
    const safeVal = Number.isFinite(rawVal) ? Math.max(1, Math.min(999, Math.round(rawVal))) : 1;
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: safeVal } : item))
    );
  };

  const handleAddItem = () => {
    if (items.length >= 5) return;
    setItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: `I${prev.length + 1}`,
        weight: 4,
        value: 20,
      },
    ]);
  };

  const handleRemoveItem = (idx: number) => {
    if (items.length <= 2) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const steps = useMemo(
    () => generateKnapsackBBSteps(items, capacity, strategy),
    [capacity, items, strategy]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  const comparisonFooter = (
    <section className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
      <h2 className="text-base font-semibold text-[#18181B]">
        Backtracking vs Branch &amp; Bound (Exam Comparison)
      </h2>
      <div className="mt-3 overflow-x-auto rounded-md border border-[#E2E0D8]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2E0D8] bg-[#F3F2EE]">
              <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                Dimension
              </th>
              <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                Backtracking
              </th>
              <th className="px-3.5 py-2 font-semibold text-[#18181B]">
                Branch &amp; Bound
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E0D8]">
            <tr className="bg-[#FFFFFF]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Primary Problem Type
              </th>
              <td className="px-3.5 py-2 text-[#18181B]">
                Constraint satisfaction / find valid or all states
              </td>
              <td className="px-3.5 py-2 text-[#18181B]">
                Optimization problems (maximize profit / minimize cost)
              </td>
            </tr>
            <tr className="bg-[#FAF9F6]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Traversal Order
              </th>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                Strictly Depth-First Search (DFS / Recursion Stack)
              </td>
              <td className="px-3.5 py-2 font-mono text-[#18181B]">
                Best-First (LCBB Priority Queue), FIFO, or LIFO
              </td>
            </tr>
            <tr className="bg-[#FFFFFF]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Pruning Criterion
              </th>
              <td className="px-3.5 py-2 text-[#18181B]">
                Feasibility / constraint violation (e.g., Queen attack, color conflict)
              </td>
              <td className="px-3.5 py-2 text-[#18181B]">
                Feasibility + Optimistic Bound check (<code>UB &le; bestProfit</code>)
              </td>
            </tr>
            <tr className="bg-[#FAF9F6]">
              <th className="px-3.5 py-2 font-medium text-[#44403C]">
                Classic Examples
              </th>
              <td className="px-3.5 py-2 text-[#18181B]">
                Permutations, N-Queens, m-Coloring, 3-SAT
              </td>
              <td className="px-3.5 py-2 text-[#18181B]">
                0/1 Knapsack, Traveling Salesperson (TSP), Job Assignment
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
                {topic?.lectureTag ?? 'Branch & Bound'}
              </span>
              <span className="rounded border border-[#2563EB]/30 bg-[#DBEAFE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1E40AF]">
                Theory + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Worst O(2^n) · UB Pruning
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              0/1 Knapsack — Branch &amp; Bound
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Compute fractional upper bounds over <code>v/w</code>-sorted items
              and prune infeasible or bound-dominated subtrees under Best-First,
              FIFO, or LIFO search.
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
        studyData={KNAPSACK_BB_STUDY_DATA}
        theoryFooterSlot={comparisonFooter}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={KNAPSACK_BB_PSEUDOCODE}
            pseudocodeTitle="Branch & Bound Pseudocode"
            inputControls={
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#44403C]">
                      Preset:
                    </span>
                    {KNAPSACK_BB_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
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
                      Strategy:
                    </span>
                    <div
                      className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
                      role="group"
                      aria-label="Branch and bound search strategy"
                    >
                      {(
                        [
                          { id: 'best-first', label: 'Best-First (Heap)' },
                          { id: 'fifo', label: 'FIFO (BFS)' },
                          { id: 'lifo', label: 'LIFO (DFS)' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStrategy(opt.id)}
                          className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                            strategy === opt.id
                              ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                              : 'text-[#57534E] hover:text-[#18181B]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Editable Capacity & Items Row */}
                <div className="flex flex-wrap items-center gap-3 border-t border-[#E2E0D8] pt-3">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-[#44403C]">
                    <span>Capacity W:</span>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={capacity}
                      onChange={(e) =>
                        setCapacity(
                          Math.max(1, Math.min(999, Number(e.target.value) || 1))
                        )
                      }
                      aria-label="Knapsack capacity"
                      className="w-16 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-xs font-semibold text-[#18181B]"
                    />
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    {items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-1 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-[11px]"
                      >
                        <span className="font-semibold text-[#18181B]">
                          #{idx + 1}
                        </span>
                        <span className="text-[#57534E]">W:</span>
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={item.weight}
                          onChange={(e) =>
                            handleUpdateItem(idx, 'weight', Number(e.target.value))
                          }
                          aria-label={`Item ${idx + 1} weight`}
                          className="w-11 rounded border border-[#E2E0D8] bg-[#FFFFFF] px-1 py-0.5 text-center text-[#18181B]"
                        />
                        <span className="text-[#57534E]">V:</span>
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={item.value}
                          onChange={(e) =>
                            handleUpdateItem(idx, 'value', Number(e.target.value))
                          }
                          aria-label={`Item ${idx + 1} value`}
                          className="w-11 rounded border border-[#E2E0D8] bg-[#FFFFFF] px-1 py-0.5 text-center text-[#18181B]"
                        />
                        {items.length > 2 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            aria-label={`Remove item ${idx + 1}`}
                            className="ml-0.5 text-[#78716C] hover:text-[#DC2626]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                    ))}

                    {items.length < 5 ? (
                      <button
                        type="button"
                        onClick={handleAddItem}
                        className="inline-flex items-center gap-1 rounded border border-[#E2E0D8] bg-[#FFFFFF] px-2 py-1 text-xs font-medium text-[#18181B] hover:bg-[#F3F2EE]"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add Item</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              return (
                <div className="space-y-3">
                  {/* Live Upper-Bound Arithmetic Banner */}
                  <div className="rounded border border-[#2563EB]/30 bg-[#DBEAFE]/50 px-3.5 py-2 font-mono text-xs font-semibold text-[#1E3A8A]">
                    {s.activeFormula}
                  </div>

                  {/* Branch & Bound State-Space Tree */}
                  <StateSpaceTree
                    nodes={s.treeNodes}
                    activeNodeId={s.activeNodeId}
                    nodeWidth={132}
                    horizontalGap={16}
                    verticalGap={62}
                    maxHeightClassName="max-h-[420px]"
                    caption={`Strategy: ${s.strategy.toUpperCase()} | Best Profit = ${s.bestProfit} | Nodes Expanded = ${s.nodesExpanded} | Pruned = ${s.nodesPruned}`}
                  />
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              return (
                <div className="space-y-4">
                  {/* Summary Metrics */}
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4">
                    <div className="rounded border border-[#16A34A]/40 bg-[#DCFCE7]/50 p-2.5">
                      <div className="text-[10px] text-[#166534]">bestProfit</div>
                      <div className="mt-0.5 text-base font-semibold text-[#166534]">
                        {s.bestProfit}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Best Items</div>
                      <div className="mt-0.5 text-xs font-semibold text-[#18181B]">
                        {s.bestTakenIds.length > 0
                          ? `{${s.bestTakenIds.join(', ')}} (${s.bestWeight}/${s.capacity})`
                          : '-'}
                      </div>
                    </div>
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">Expanded</div>
                      <div className="mt-0.5 text-base font-semibold text-[#18181B]">
                        {s.nodesExpanded}
                      </div>
                    </div>
                    <div className="rounded border border-[#FEE2E2] bg-[#FEE2E2]/40 p-2.5">
                      <div className="text-[10px] text-[#991B1B]">Pruned / Inf</div>
                      <div className="mt-0.5 text-base font-semibold text-[#991B1B]">
                        {s.nodesPruned} ({s.infeasibleCount} inf)
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    {/* Sorted Items Table */}
                    <div className="md:col-span-6">
                      <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                        Items Sorted by v/w Descending (Cap = {s.capacity})
                      </div>
                      <div className="overflow-hidden rounded border border-[#E2E0D8]">
                        <table className="w-full border-collapse text-left font-mono text-xs">
                          <thead className="bg-[#F3F2EE]">
                            <tr className="border-b border-[#E2E0D8]">
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                Item
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                W
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                V
                              </th>
                              <th className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                V / W
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E0D8]">
                            {s.sortedItems.map((item) => {
                              const inBest = s.bestTakenIds.includes(item.label);
                              return (
                                <tr
                                  key={item.id}
                                  className={
                                    inBest ? 'bg-[#DCFCE7]/50' : 'bg-[#FFFFFF]'
                                  }
                                >
                                  <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                    {item.label}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#334155]">
                                    {item.weight}
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#334155]">
                                    {item.value}
                                  </td>
                                  <td className="px-2.5 py-1.5 font-semibold text-[#18181B]">
                                    {Number.isInteger(item.ratio)
                                      ? item.ratio
                                      : item.ratio.toFixed(2)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Live Frontier Container */}
                    <div className="md:col-span-6">
                      <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                        Active{' '}
                        {s.strategy === 'best-first'
                          ? 'Max-Heap (by UB)'
                          : s.strategy === 'fifo'
                            ? 'FIFO Queue'
                            : 'LIFO Stack'}{' '}
                        ({s.frontier.length})
                      </div>
                      <div className="min-h-[120px] max-h-48 space-y-1.5 overflow-y-auto rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                        {s.frontier.length === 0 ? (
                          <span className="text-[#94A3B8]">
                            Frontier is empty
                          </span>
                        ) : (
                          s.frontier.map((f, idx) => (
                            <div
                              key={f.nodeId}
                              className={`flex items-center justify-between rounded border px-2.5 py-1.5 ${
                                idx === 0
                                  ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1E40AF]'
                                  : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#334155]'
                              }`}
                            >
                              <span>
                                <strong>{f.nodeId}</strong> (P={f.profit}, W={f.weight})
                              </span>
                              <span className="font-semibold">
                                UB = {Number.isInteger(f.ub) ? f.ub : f.ub.toFixed(2)}
                              </span>
                            </div>
                          ))
                        )}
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
