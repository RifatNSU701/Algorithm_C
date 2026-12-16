'use client';

import { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import {
  THREE_SAT_PRESETS,
  THREE_SAT_PSEUDOCODE,
  formatLiteral,
  generateThreeSatSteps,
  type SatClause,
  type SatLiteral,
} from '@/algorithms/threeSat';
import { THREE_SAT_STUDY_DATA } from '@/data/module4';
import { getTopicByRoute } from '@/data/syllabus';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import { SimulationShell } from '@/components/engine/SimulationShell';
import { TopicTabs } from '@/components/study/TopicTabs';
import { StateSpaceTree } from '@/components/visualizers/StateSpaceTree';

export function ThreeSatVisualizer() {
  const topic = getTopicByRoute('/complexity/three-sat');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const [presetId, setPresetId] = useState<string>(THREE_SAT_PRESETS[0].id);
  const [numVars, setNumVars] = useState<number>(THREE_SAT_PRESETS[0].numVars);
  const [clauses, setClauses] = useState<SatClause[]>(
    THREE_SAT_PRESETS[0].clauses
  );

  // Custom Clause Builder state
  const [lit1, setLit1] = useState<SatLiteral>({ varIndex: 0, negated: false });
  const [lit2, setLit2] = useState<SatLiteral>({ varIndex: 1, negated: false });
  const [lit3, setLit3] = useState<SatLiteral>({ varIndex: 2, negated: false });

  const handleSelectPreset = (id: string) => {
    const found =
      THREE_SAT_PRESETS.find((p) => p.id === id) ?? THREE_SAT_PRESETS[0];
    setPresetId(found.id);
    setNumVars(found.numVars);
    setClauses(found.clauses.map((c) => ({ ...c, literals: [...c.literals] })));
    setLit1({ varIndex: 0, negated: false });
    setLit2({ varIndex: 1, negated: false });
    setLit3({ varIndex: 2, negated: false });
  };

  const literalOptions = useMemo(() => {
    const opts: Array<{ label: string; value: string; lit: SatLiteral }> = [];
    for (let v = 0; v < numVars; v++) {
      opts.push({
        label: `x${v + 1}`,
        value: `${v}:0`,
        lit: { varIndex: v, negated: false },
      });
      opts.push({
        label: `¬x${v + 1}`,
        value: `${v}:1`,
        lit: { varIndex: v, negated: true },
      });
    }
    return opts;
  }, [numVars]);

  const parseLitValue = (encoded: string): SatLiteral => {
    const [vStr, negStr] = encoded.split(':');
    return { varIndex: Number(vStr), negated: negStr === '1' };
  };

  const handleAddClause = () => {
    if (clauses.length >= 10) return;
    setClauses((prev) => [
      ...prev,
      {
        id: `C${prev.length + 1}-${Date.now()}`,
        literals: [lit1, lit2, lit3],
      },
    ]);
  };

  const handleRemoveClause = (idx: number) => {
    if (clauses.length <= 1) return;
    setClauses((prev) => prev.filter((_, i) => i !== idx));
  };

  const steps = useMemo(
    () => generateThreeSatSteps(numVars, clauses),
    [clauses, numVars]
  );

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#44403C]">
                {topic?.lectureTag ?? 'Complexity'}
              </span>
              <span className="rounded border border-[#2563EB]/30 bg-[#DBEAFE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1E40AF]">
                Theory + Simulation
              </span>
              <span className="font-mono text-[11px] text-[#57534E]">
                Search O(2^n · m) · Verify O(m)
              </span>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              3-SAT Problem &amp; State-Space Tree
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Trace Boolean truth-assignment branching over 3-CNF clauses,
              watching falsified clauses prune subtrees early and satisfying
              assignments turn green at the leaves.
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
        studyData={THREE_SAT_STUDY_DATA}
        simulationSlot={
          <SimulationShell
            steps={steps}
            pseudocode={THREE_SAT_PSEUDOCODE}
            pseudocodeTitle="3-SAT Backtracking"
            inputControls={
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#44403C]">
                    Presets:
                  </span>
                  {THREE_SAT_PRESETS.map((preset) => (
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

                {/* Custom Clause Builder */}
                <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E0D8] pt-3">
                  <span className="text-xs font-medium text-[#44403C]">
                    Add Clause:
                  </span>
                  <span className="font-mono text-xs text-[#57534E]">(</span>
                  <select
                    value={`${lit1.varIndex}:${lit1.negated ? 1 : 0}`}
                    onChange={(e) => setLit1(parseLitValue(e.target.value))}
                    aria-label="Clause literal 1"
                    className="rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#18181B]"
                  >
                    {literalOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-xs text-[#57534E]">&or;</span>
                  <select
                    value={`${lit2.varIndex}:${lit2.negated ? 1 : 0}`}
                    onChange={(e) => setLit2(parseLitValue(e.target.value))}
                    aria-label="Clause literal 2"
                    className="rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#18181B]"
                  >
                    {literalOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-xs text-[#57534E]">&or;</span>
                  <select
                    value={`${lit3.varIndex}:${lit3.negated ? 1 : 0}`}
                    onChange={(e) => setLit3(parseLitValue(e.target.value))}
                    aria-label="Clause literal 3"
                    className="rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#18181B]"
                  >
                    {literalOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-xs text-[#57534E]">)</span>

                  <button
                    type="button"
                    onClick={handleAddClause}
                    disabled={clauses.length >= 10}
                    className="inline-flex items-center gap-1 rounded border border-[#18181B] bg-[#18181B] px-2.5 py-1 text-xs font-medium text-[#FFFFFF] disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add</span>
                  </button>

                  {/* Active Clause Chips with remove */}
                  <div className="flex flex-wrap items-center gap-1.5 pl-1">
                    {clauses.map((c, idx) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#18181B]"
                      >
                        <span>
                          ({c.literals.map(formatLiteral).join(' ∨ ')})
                        </span>
                        {clauses.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveClause(idx)}
                            aria-label={`Remove clause ${idx + 1}`}
                            className="text-[#78716C] hover:text-[#DC2626]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            }
            renderCanvas={(step) => {
              const s = step.state;
              return (
                <div className="space-y-4">
                  {/* Live Variable Assignments + Clause Evaluator */}
                  <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-3.5">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#18181B]">
                        Current Truth Assignment &amp; Live Clause Evaluator
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {s.assignments.map((val, idx) => (
                          <span
                            key={idx}
                            className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold ${
                              val === true
                                ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                                : val === false
                                  ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                                  : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#64748B]'
                            }`}
                          >
                            x{idx + 1} ={' '}
                            {val === null ? '?' : val ? 'T' : 'F'}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {s.clauses.map((cl) => {
                        const cardBorder =
                          cl.status === 'satisfied'
                            ? 'border-[#16A34A]/50 bg-[#DCFCE7]/35'
                            : cl.status === 'falsified'
                              ? 'border-[#DC2626] bg-[#FEE2E2]/55'
                              : 'border-[#E2E0D8] bg-[#FFFFFF]';
                        const badgeClass =
                          cl.status === 'satisfied'
                            ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                            : cl.status === 'falsified'
                              ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                              : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]';

                        return (
                          <div
                            key={cl.id}
                            className={`flex items-center justify-between gap-2 rounded border px-3 py-2 font-mono text-xs ${cardBorder}`}
                          >
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="mr-1 font-semibold text-[#57534E]">
                                {cl.label}:
                              </span>
                              <span>(</span>
                              {cl.literals.map((lit, lIdx) => (
                                <span
                                  key={lIdx}
                                  className="inline-flex items-center gap-1"
                                >
                                  <span
                                    className={`rounded px-1.5 py-0.5 font-semibold ${
                                      lit.value === 'true'
                                        ? 'bg-[#DCFCE7] text-[#166534]'
                                        : lit.value === 'false'
                                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                                          : 'bg-[#F1F5F9] text-[#475569]'
                                    }`}
                                  >
                                    {lit.text}
                                  </span>
                                  {lIdx < 2 ? (
                                    <span className="text-[#78716C]">&or;</span>
                                  ) : null}
                                </span>
                              ))}
                              <span>)</span>
                            </div>

                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}
                            >
                              {cl.status === 'satisfied'
                                ? 'Satisfied'
                                : cl.status === 'falsified'
                                  ? 'FALSIFIED -> PRUNE'
                                  : 'Pending'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Binary Truth Assignment State-Space Tree */}
                  <StateSpaceTree
                    nodes={s.treeNodes}
                    activeNodeId={s.activeNodeId}
                    nodeWidth={96}
                    horizontalGap={12}
                    verticalGap={54}
                    maxHeightClassName="max-h-[380px]"
                    caption="Green leaves = satisfying truth assignments | Red = falsified clause pruned"
                  />
                </div>
              );
            }}
            renderInspector={(step) => {
              const s = step.state;
              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <div className="rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5">
                      <div className="text-[10px] text-[#57534E]">
                        Variables / Depth
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#18181B]">
                        {s.depth} / {s.numVars}
                      </div>
                    </div>
                    <div className="rounded border border-[#16A34A]/40 bg-[#DCFCE7]/50 p-2.5">
                      <div className="text-[10px] text-[#166534]">
                        SAT Solutions
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#166534]">
                        {s.satisfyingAssignments.length}
                      </div>
                    </div>
                    <div className="rounded border border-[#FEE2E2] bg-[#FEE2E2]/40 p-2.5">
                      <div className="text-[10px] text-[#991B1B]">
                        Pruned Branches
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[#991B1B]">
                        {s.prunedCount}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                      Satisfying Truth Assignments Found
                    </div>
                    <div className="min-h-[42px] rounded border border-[#E2E0D8] bg-[#FAF9F6] p-2.5 font-mono text-xs">
                      {s.satisfyingAssignments.length === 0 ? (
                        <span className="text-[#94A3B8]">
                          {s.isComplete
                            ? 'UNSATISFIABLE — 0 satisfying assignments'
                            : 'No satisfying leaf reached yet...'}
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {s.satisfyingAssignments.map((sol, idx) => (
                            <span
                              key={idx}
                              className="rounded border border-[#16A34A]/50 bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#166534]"
                            >
                              {sol}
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
