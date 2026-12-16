import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type {
  CodeBlockExplanation,
  CppCodeLine,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export interface BellmanFordEdgeRow {
  id: string;
  index: number;
  u: number;
  v: number;
  weight: number;
  isActive: boolean;
  outcome: 'pending' | 'relaxed' | 'no-change' | 'unreachable' | 'cycle-edge';
}

export interface BellmanFordPassHistoryRow {
  passLabel: string;
  dists: Array<number | null>;
  relaxedCount: number;
  isCyclePass?: boolean;
}

export interface BellmanFordState {
  sourceVertex: number;
  currentPass: number;
  totalRelaxPasses: number;
  isCycleCheckPass: boolean;
  hasNegativeCycle: boolean;
  activeEdgeIndex: number | null;
  dist: Array<number | null>;
  parent: Array<number | null>;
  updatedVertex: number | null;
  edgeRows: BellmanFordEdgeRow[];
  passHistory: BellmanFordPassHistoryRow[];
  arithmeticDisplay: string | null;
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
}

export const BELLMAN_FORD_PSEUDOCODE: string[] = [
  'Algorithm BellmanFord(n, edges, src):',
  '  Set dist[0..n-1] = INF and parent[0..n-1] = -1',
  '  Set dist[src] = 0',
  '  Repeat pass = 1 to n - 1 times (exactly V - 1 passes):',
  '    For each directed edge (u -> v, weight w):',
  '      If dist[u] < INF and dist[u] + w < dist[v]:',
  '        Update dist[v] = dist[u] + w',
  '        Update parent[v] = u',
  '  Run Pass V check over every edge (u -> v, w):',
  '    If dist[u] < INF and dist[u] + w < dist[v]:',
  '      Return NEGATIVE_CYCLE_DETECTED',
  '  Return final dist[] and parent[]',
];

export const BELLMAN_FORD_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>' },
  { code: '#include <climits>', comment: 'Gives us INT_MAX for "infinity"' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'struct Edge {', comment: 'Flat edge record: source u -> target v with weight w' },
  { code: '    int u, v, w;' },
  { code: '};' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int n, m, src;', comment: 'n = vertices, m = edges, src = source' },
  { code: '    cin >> n >> m >> src;' },
  { code: '    vector<Edge> edges(m);', comment: 'Bellman-Ford loops over edges, so a flat list is best' },
  { code: '    for (int i = 0; i < m; i++) {' },
  { code: '        cin >> edges[i].u >> edges[i].v >> edges[i].w;' },
  { code: '    }' },
  { code: '    vector<int> dist(n, INT_MAX);', comment: 'Start every distance at "infinity"' },
  { code: '    vector<int> parent(n, -1);' },
  { code: '    dist[src] = 0;', comment: 'Only source is reachable at step 0' },
  { code: '    for (int pass = 1; pass <= n - 1; pass++) {', comment: 'Max simple path has V - 1 edges' },
  { code: '        for (const Edge& e : edges) {' },
  { code: '            if (dist[e.u] != INT_MAX && dist[e.u] + e.w < dist[e.v]) {' },
  { code: '                dist[e.v] = dist[e.u] + e.w;', comment: 'Relax edge e: found a shorter path' },
  { code: '                parent[e.v] = e.u;' },
  { code: '            }' },
  { code: '        }' },
  { code: '    }' },
  { code: '    bool hasNegCycle = false;' },
  { code: '    for (const Edge& e : edges) {', comment: 'Pass V check: can anything STILL decrease?' },
  { code: '        if (dist[e.u] != INT_MAX && dist[e.u] + e.w < dist[e.v]) {' },
  { code: '            hasNegCycle = true;', comment: 'Yes -> reachable negative-weight cycle!' },
  { code: '        }' },
  { code: '    }' },
  { code: '    if (hasNegCycle) {' },
  { code: '        cout << "Negative-weight cycle detected!\\n";' },
  { code: '    } else {' },
  { code: '        for (int i = 0; i < n; i++) {' },
  { code: '            if (dist[i] == INT_MAX) cout << i << ": INF\\n";' },
  { code: '            else cout << i << ": " << dist[i] << "\\n";' },
  { code: '        }' },
  { code: '    }' },
  { code: '    return 0;' },
  { code: '}' },
];

export const BELLMAN_FORD_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'bf-struct',
    title: 'Flat Edge List Representation',
    lineRange: [6, 15],
    explanation:
      'Unlike Dijkstra, Bellman–Ford does not need an adjacency list (`adj[]`) because every pass blindly relaxes all `m` edges in order. A single `vector<Edge>` keeps the code tiny and clean.',
  },
  {
    id: 'bf-init',
    title: 'Initialize Distances to INT_MAX',
    lineRange: [17, 19],
    explanation:
      'Set every vertex distance to INT_MAX except dist[src] = 0. Always pair INT_MAX with `dist[e.u] != INT_MAX` before adding edge weights.',
    examTrap:
      'Forgetting `dist[e.u] != INT_MAX` causes BOTH signed integer overflow (`INT_MAX + negative`) AND false relaxations starting from unreachable vertices!',
  },
  {
    id: 'bf-passes',
    title: 'Run Exactly V - 1 Relaxation Passes',
    lineRange: [20, 27],
    explanation:
      'Any shortest simple path between two vertices can have at most V - 1 edges. Pass k guarantees every shortest path using <= k edges is settled.',
    examTrap:
      'Writing `pass < n - 1` (only V - 2 passes) stops 1 pass too early on worst-case path graphs; writing `pass <= n` mixes Pass V into the relaxation loop!',
  },
  {
    id: 'bf-cycle',
    title: 'Pass V Negative-Cycle Check & Output',
    lineRange: [28, 42],
    explanation:
      'Run one extra pass after V - 1 passes. If ANY reachable edge can STILL decrease a distance on Pass V, a reachable negative-weight cycle exists (you can loop it forever for lower cost).',
  },
];

export function generateBellmanFordSteps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[],
  sourceVertex: number
): SimulationStep<BellmanFordState>[] {
  const steps: SimulationStep<BellmanFordState>[] = [];
  const n = nodes.length;
  const totalRelaxPasses = Math.max(0, n - 1);
  const src = sourceVertex >= 0 && sourceVertex < n ? sourceVertex : 0;

  const INF = Number.POSITIVE_INFINITY;
  const dist = Array.from({ length: n }, () => INF);
  const parent = Array.from({ length: n }, () => -1);
  const cycleEdgeIds = new Set<string>();
  const cycleVertices = new Set<number>();
  const edgeLookup = new Map<string, GraphEdgeSpec>();
  for (const e of edges) edgeLookup.set(`${e.u}->${e.v}`, e);

  const snapshotDists = (): Array<number | null> =>
    dist.map((d) => (Number.isFinite(d) ? d : null));
  const snapshotParents = (): Array<number | null> =>
    parent.map((p) => (p === -1 ? null : p));

  const passHistory: BellmanFordPassHistoryRow[] = [];

  const makeVisuals = (opts: {
    activeEdgeId?: string | null;
    activeU?: number | null;
    targetV?: number | null;
    relaxedV?: number | null;
    conflictEdgeId?: string | null;
    allSettled?: boolean;
  }): {
    nodeStates: Record<number, SemanticState>;
    edgeStates: Record<string, EdgeVisualState>;
  } => {
    const nodeStates: Record<number, SemanticState> = {};
    for (let v = 0; v < n; v++) {
      if (cycleVertices.has(v)) nodeStates[v] = 'conflict';
      else if (opts.relaxedV === v) nodeStates[v] = 'frontier';
      else if (opts.activeU === v) nodeStates[v] = 'active';
      else if (opts.targetV === v) nodeStates[v] = 'frontier';
      else if (opts.allSettled && Number.isFinite(dist[v])) nodeStates[v] = 'settled';
      else if (Number.isFinite(dist[v])) nodeStates[v] = 'settled';
      else nodeStates[v] = 'idle';
    }

    const parentEdgeIds = new Set<string>();
    for (let v = 0; v < n; v++) {
      if (parent[v] !== -1) {
        const pe = edgeLookup.get(`${parent[v]}->${v}`);
        if (pe) parentEdgeIds.add(pe.id);
      }
    }

    const edgeStates: Record<string, EdgeVisualState> = {};
    for (const e of edges) {
      if (cycleEdgeIds.has(e.id) || opts.conflictEdgeId === e.id) {
        edgeStates[e.id] = 'rejected';
      } else if (opts.activeEdgeId === e.id) {
        edgeStates[e.id] = 'active';
      } else if (parentEdgeIds.has(e.id)) {
        edgeStates[e.id] = 'selected';
      } else {
        edgeStates[e.id] = 'idle';
      }
    }
    return { nodeStates, edgeStates };
  };

  // Step 0: Initialize
  dist[src] = 0;
  passHistory.push({
    passLabel: 'Init',
    dists: snapshotDists(),
    relaxedCount: 0,
  });

  const initVis = makeVisuals({ activeU: src });
  steps.push({
    stepIndex: 0,
    title: `Initialize Bellman–Ford from Source Vertex ${src}`,
    explanation: `Set dist[] = INF, parent[] = -1, and dist[${src}] = 0. Run V - 1 = ${totalRelaxPasses} full edge-list passes, followed by Pass V = ${n} for negative-cycle detection.`,
    activePseudocodeLines: [1, 2, 3],
    activeCodeLines: [17, 18, 19],
    state: {
      sourceVertex: src,
      currentPass: 0,
      totalRelaxPasses,
      isCycleCheckPass: false,
      hasNegativeCycle: false,
      activeEdgeIndex: null,
      dist: snapshotDists(),
      parent: snapshotParents(),
      updatedVertex: src,
      edgeRows: edges.map((e, i) => ({
        id: e.id,
        index: i,
        u: e.u,
        v: e.v,
        weight: e.weight,
        isActive: false,
        outcome: 'pending',
      })),
      passHistory: passHistory.map((r) => ({ ...r, dists: [...r.dists] })),
      arithmeticDisplay: `dist[${src}] = 0`,
      nodeStates: initVis.nodeStates,
      edgeStates: initVis.edgeStates,
    },
  });

  // V - 1 Relaxation Passes
  for (let pass = 1; pass <= totalRelaxPasses; pass++) {
    let passRelaxCount = 0;
    const passEdgeOutcomes: Array<BellmanFordEdgeRow['outcome']> = edges.map(
      () => 'pending'
    );

    for (let idx = 0; idx < edges.length; idx++) {
      const e = edges[idx];
      const uReachable = Number.isFinite(dist[e.u]);
      const oldV = Number.isFinite(dist[e.v]) ? String(dist[e.v]) : 'INF';

      let title = '';
      let explanation = '';
      let arithmeticDisplay = '';
      let activePseudo: number[] = [4, 5, 6];
      let activeCpp: number[] = [20, 21, 22];
      let relaxedV: number | null = null;

      if (!uReachable) {
        passEdgeOutcomes[idx] = 'unreachable';
        title = `Pass ${pass}/${totalRelaxPasses} · Edge (${e.u} -> ${e.v}, w=${e.weight}) Skipped`;
        explanation = `dist[${e.u}] is INF, so guard (dist[${e.u}] < INF) fails; cannot relax (${e.u} -> ${e.v}).`;
        arithmeticDisplay = `dist[${e.u}] = INF -> guard false (skip)`;
      } else {
        const candidate = dist[e.u] + e.weight;
        if (candidate < dist[e.v]) {
          dist[e.v] = candidate;
          parent[e.v] = e.u;
          passRelaxCount += 1;
          passEdgeOutcomes[idx] = 'relaxed';
          relaxedV = e.v;
          activePseudo = [4, 5, 6, 7, 8];
          activeCpp = [20, 21, 22, 23, 24];
          title = `Pass ${pass}/${totalRelaxPasses} · Relax (${e.u} -> ${e.v}): ${oldV} -> ${candidate}`;
          explanation = `dist[${e.u}] + (${e.weight}) = ${candidate} < ${oldV}. Update dist[${e.v}] = ${candidate} and parent[${e.v}] = ${e.u}.`;
          arithmeticDisplay = `${dist[e.u]} + (${e.weight}) = ${candidate} < ${oldV}  ->  dist[${e.v}] = ${candidate}`;
        } else {
          passEdgeOutcomes[idx] = 'no-change';
          title = `Pass ${pass}/${totalRelaxPasses} · Keep dist[${e.v}] = ${oldV} (No Shorter Path)`;
          explanation = `No shorter path via (${e.u} -> ${e.v}): ${dist[e.u]} + (${e.weight}) = ${candidate} is not smaller than ${oldV}, so keep ${oldV}.`;
          arithmeticDisplay = `${dist[e.u]} + (${e.weight}) = ${candidate} >= ${oldV}  (Keep ${oldV})`;
        }
      }

      const vis = makeVisuals({
        activeEdgeId: e.id,
        activeU: e.u,
        targetV: e.v,
        relaxedV,
      });

      steps.push({
        stepIndex: steps.length,
        title,
        explanation,
        activePseudocodeLines: activePseudo,
        activeCodeLines: activeCpp,
        state: {
          sourceVertex: src,
          currentPass: pass,
          totalRelaxPasses,
          isCycleCheckPass: false,
          hasNegativeCycle: false,
          activeEdgeIndex: idx,
          dist: snapshotDists(),
          parent: snapshotParents(),
          updatedVertex: relaxedV,
          edgeRows: edges.map((edge, i) => ({
            id: edge.id,
            index: i,
            u: edge.u,
            v: edge.v,
            weight: edge.weight,
            isActive: i === idx,
            outcome: passEdgeOutcomes[i],
          })),
          passHistory: passHistory.map((r) => ({ ...r, dists: [...r.dists] })),
          arithmeticDisplay,
          nodeStates: vis.nodeStates,
          edgeStates: vis.edgeStates,
        },
      });
    }

    passHistory.push({
      passLabel: `Pass ${pass}`,
      dists: snapshotDists(),
      relaxedCount: passRelaxCount,
    });
  }

  // Pass V: Negative-Cycle Detection Pass
  let hasNegativeCycle = false;
  const cycleOutcomes: Array<BellmanFordEdgeRow['outcome']> = edges.map(
    () => 'pending'
  );

  for (let idx = 0; idx < edges.length; idx++) {
    const e = edges[idx];
    const uReachable = Number.isFinite(dist[e.u]);
    const oldV = Number.isFinite(dist[e.v]) ? String(dist[e.v]) : 'INF';

    let title = '';
    let explanation = '';
    let arithmeticDisplay = '';
    let activePseudo: number[] = [9, 10];
    let activeCpp: number[] = [29, 30];
    let conflictEdgeId: string | null = null;

    if (!uReachable) {
      cycleOutcomes[idx] = 'unreachable';
      title = `Pass ${n} (Cycle Check) · Edge (${e.u} -> ${e.v}) Unreachable`;
      explanation = `dist[${e.u}] = INF; unreachable from source ${src}.`;
      arithmeticDisplay = `dist[${e.u}] = INF -> guard false`;
    } else {
      const candidate = dist[e.u] + e.weight;
      if (candidate < dist[e.v]) {
        hasNegativeCycle = true;
        cycleEdgeIds.add(e.id);
        cycleVertices.add(e.u);
        cycleVertices.add(e.v);
        cycleOutcomes[idx] = 'cycle-edge';
        conflictEdgeId = e.id;
        activePseudo = [9, 10, 11];
        activeCpp = [29, 30, 31];
        title = `Pass ${n} (Cycle Check) · NEGATIVE CYCLE on (${e.u} -> ${e.v}, w=${e.weight})!`;
        explanation = `After V - 1 = ${totalRelaxPasses} passes, dist[${e.u}] + (${e.weight}) = ${candidate} STILL < dist[${e.v}] (${oldV}). A reachable negative-weight cycle exists!`;
        arithmeticDisplay = `CYCLE: ${dist[e.u]} + (${e.weight}) = ${candidate} < ${oldV} on Pass V!`;
      } else {
        cycleOutcomes[idx] = 'no-change';
        title = `Pass ${n} (Cycle Check) · Edge (${e.u} -> ${e.v}) Safe`;
        explanation = `dist[${e.u}] + (${e.weight}) = ${candidate} >= dist[${e.v}] (${oldV}). No further relaxation possible on this edge.`;
        arithmeticDisplay = `${dist[e.u]} + (${e.weight}) = ${candidate} >= ${oldV}  (Safe)`;
      }
    }

    const vis = makeVisuals({
      activeEdgeId: conflictEdgeId ? null : e.id,
      activeU: e.u,
      targetV: e.v,
      conflictEdgeId,
    });

    steps.push({
      stepIndex: steps.length,
      title,
      explanation,
      activePseudocodeLines: activePseudo,
      activeCodeLines: activeCpp,
      state: {
        sourceVertex: src,
        currentPass: n,
        totalRelaxPasses,
        isCycleCheckPass: true,
        hasNegativeCycle,
        activeEdgeIndex: idx,
        dist: snapshotDists(),
        parent: snapshotParents(),
        updatedVertex: null,
        edgeRows: edges.map((edge, i) => ({
          id: edge.id,
          index: i,
          u: edge.u,
          v: edge.v,
          weight: edge.weight,
          isActive: i === idx,
          outcome: cycleOutcomes[i],
        })),
        passHistory: passHistory.map((r) => ({ ...r, dists: [...r.dists] })),
        arithmeticDisplay,
        nodeStates: vis.nodeStates,
        edgeStates: vis.edgeStates,
      },
    });
  }

  passHistory.push({
    passLabel: `Pass ${n} (Check)`,
    dists: snapshotDists(),
    relaxedCount: cycleEdgeIds.size,
    isCyclePass: true,
  });

  const finalVis = makeVisuals({ allSettled: !hasNegativeCycle });
  steps.push({
    stepIndex: steps.length,
    title: hasNegativeCycle
      ? 'Bellman–Ford Result: NEGATIVE CYCLE DETECTED'
      : `Bellman–Ford Complete — Shortest Paths Converged`,
    explanation: hasNegativeCycle
      ? `Pass ${n} found ${cycleEdgeIds.size} edge(s) that still decrease distances, proving shortest paths are undefined due to a negative-weight cycle.`
      : `Pass ${n} confirmed zero relaxations across all ${edges.length} edges. Shortest distances from source ${src} are guaranteed optimal.`,
    activePseudocodeLines: hasNegativeCycle ? [11] : [12],
    activeCodeLines: hasNegativeCycle ? [34, 35] : [36, 37, 38, 39],
    state: {
      sourceVertex: src,
      currentPass: n,
      totalRelaxPasses,
      isCycleCheckPass: true,
      hasNegativeCycle,
      activeEdgeIndex: null,
      dist: snapshotDists(),
      parent: snapshotParents(),
      updatedVertex: null,
      edgeRows: edges.map((edge, i) => ({
        id: edge.id,
        index: i,
        u: edge.u,
        v: edge.v,
        weight: edge.weight,
        isActive: false,
        outcome: cycleEdgeIds.has(edge.id) ? 'cycle-edge' : 'no-change',
      })),
      passHistory: passHistory.map((r) => ({ ...r, dists: [...r.dists] })),
      arithmeticDisplay: hasNegativeCycle
        ? 'Result: NEGATIVE CYCLE DETECTED'
        : 'Result: OK (No reachable negative cycle)',
      nodeStates: finalVis.nodeStates,
      edgeStates: finalVis.edgeStates,
    },
  });

  return steps;
}
