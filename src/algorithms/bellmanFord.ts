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
  'BellmanFord(V, edges, s):',
  '  dist[0..V-1] = INF, parent[0..V-1] = -1',
  '  dist[s] = 0',
  '  for pass = 1 to V - 1:',
  '    for each (u, v, w) in edges:',
  '      if dist[u] != INF and dist[u] + w < dist[v]:',
  '        dist[v] = dist[u] + w',
  '        parent[v] = u',
  '  for each (u, v, w) in edges:',
  '    if dist[u] != INF and dist[u] + w < dist[v]:',
  '      return NEGATIVE_CYCLE',
  '  return dist, parent',
];

export const BELLMAN_FORD_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>', comment: 'For edge list, dist[], and parent[]' },
  { code: '#include <climits>', comment: 'Gives us INT_MAX ("infinity")' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'struct Edge {', comment: 'Stores one directed edge: u -> v with weight w' },
  { code: '    int u, v, w;' },
  { code: '};' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int V, E, s;', comment: 'V = vertices, E = edges, s = source vertex' },
  { code: '    cin >> V >> E >> s;' },
  { code: '    vector<Edge> edges(E);', comment: 'Bellman-Ford loops over all E edges directly' },
  { code: '    for (int i = 0; i < E; i++) {' },
  { code: '        cin >> edges[i].u >> edges[i].v >> edges[i].w;' },
  { code: '    }' },
  { code: '    vector<int> dist(V, INT_MAX), parent(V, -1);', comment: 'Start all distances at "infinity"' },
  { code: '    dist[s] = 0;', comment: 'Source vertex starts at distance 0' },
  { code: '    for (int pass = 1; pass <= V - 1; pass++) {', comment: 'A simple shortest path uses at most V - 1 edges' },
  { code: '        for (const Edge& e : edges) {' },
  { code: '            if (dist[e.u] != INT_MAX && dist[e.u] + e.w < dist[e.v]) {' },
  { code: '                dist[e.v] = dist[e.u] + e.w;', comment: 'Relax edge: shorter route found!' },
  { code: '                parent[e.v] = e.u;' },
  { code: '            }' },
  { code: '        }' },
  { code: '    }' },
  { code: '    bool hasNegCycle = false;' },
  { code: '    for (const Edge& e : edges) {', comment: 'Pass V check: can ANY edge still improve a distance?' },
  { code: '        if (dist[e.u] != INT_MAX && dist[e.u] + e.w < dist[e.v]) {' },
  { code: '            hasNegCycle = true;', comment: 'Yes -> reachable negative-weight cycle!' },
  { code: '        }' },
  { code: '    }' },
  { code: '    if (hasNegCycle) {' },
  { code: '        cout << "Negative-weight cycle detected!\\n";' },
  { code: '    } else {' },
  { code: '        for (int i = 0; i < V; i++) {' },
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
    title: 'Store a Simple Flat List of Edges',
    lineRange: [6, 16],
    explanation:
      'Unlike Prim\'s or Dijkstra\'s, Bellman–Ford does not need `adj[u]` because every pass checks ALL `E` edges blindly in a row. Storing `vector<Edge> edges(E)` with `{u, v, w}` keeps the code tiny and fast to write.',
  },
  {
    id: 'bf-init',
    title: 'Initialize dist[] to INT_MAX & Set dist[s] = 0',
    lineRange: [17, 18],
    explanation:
      'Set every distance to `INT_MAX` except `dist[s] = 0`. Always keep `dist[e.u] != INT_MAX` before adding edge weight `e.w`.',
    examTrap:
      'Forgetting `dist[e.u] != INT_MAX` causes BOTH signed integer overflow (`INT_MAX + negative`) AND false relaxations starting from unreached vertices!',
  },
  {
    id: 'bf-passes',
    title: 'Run Exactly V - 1 Full Relaxation Passes',
    lineRange: [19, 26],
    explanation:
      'Because any simple path across `V` vertices uses at most `V - 1` edges, Pass `k` locks in every shortest path of length `<= k` edges. After `V - 1` passes, all shortest paths have finished updating.',
    examTrap:
      'Looping `pass < V - 1` runs only `V - 2` passes (missing the longest path!); looping `pass <= V` mixes the cycle-check pass into the main passes.',
  },
  {
    id: 'bf-cycle',
    title: 'Pass V Negative-Cycle Check & Print Output',
    lineRange: [27, 42],
    explanation:
      'Run ONE extra pass after the `V - 1` passes. If any edge can STILL lower a distance on Pass `V`, you could loop around a negative cycle forever to reduce costs, so set `hasNegCycle = true`.',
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
    explanation: `Set every distance to INF, set dist[${src}] = 0 for the start vertex, and prepare to relax all edges for V - 1 = ${totalRelaxPasses} full passes (plus 1 cycle check).`,
    activePseudocodeLines: [1, 2, 3],
    activeCodeLines: [17, 18],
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
      let activeCpp: number[] = [19, 20, 21];
      let relaxedV: number | null = null;

      if (!uReachable) {
        passEdgeOutcomes[idx] = 'unreachable';
        title = `Pass ${pass}/${totalRelaxPasses} · Edge (${e.u} -> ${e.v}, w=${e.weight}) Skipped`;
        explanation = `Vertex ${e.u} has not been reached yet (dist[${e.u}] = INF), so skip edge (${e.u} -> ${e.v}) for now.`;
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
          activeCpp = [19, 20, 21, 22, 23];
          title = `Pass ${pass}/${totalRelaxPasses} · Relax (${e.u} -> ${e.v}): ${oldV} -> ${candidate}`;
          explanation = `Found a shorter route to ${e.v}! dist[${e.u}] + (${e.weight}) = ${candidate} < ${oldV}. Update dist[${e.v}] = ${candidate} and parent[${e.v}] = ${e.u}.`;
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
    let activeCpp: number[] = [28, 29];
    let conflictEdgeId: string | null = null;

    if (!uReachable) {
      cycleOutcomes[idx] = 'unreachable';
      title = `Pass ${n} (Cycle Check) · Edge (${e.u} -> ${e.v}) Unreachable`;
      explanation = `Vertex ${e.u} is still INF (unreachable from source ${src}), so skip it.`;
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
        activeCpp = [28, 29, 30];
        title = `Pass ${n} (Cycle Check) · NEGATIVE CYCLE on (${e.u} -> ${e.v}, w=${e.weight})!`;
        explanation = `Even after V - 1 = ${totalRelaxPasses} passes, dist[${e.u}] + (${e.weight}) = ${candidate} STILL improves dist[${e.v}] (${oldV})! That proves a negative-weight cycle exists.`;
        arithmeticDisplay = `CYCLE: ${dist[e.u]} + (${e.weight}) = ${candidate} < ${oldV} on Pass V!`;
      } else {
        cycleOutcomes[idx] = 'no-change';
        title = `Pass ${n} (Cycle Check) · Edge (${e.u} -> ${e.v}) Safe`;
        explanation = `No shorter path on Pass ${n}: ${dist[e.u]} + (${e.weight}) = ${candidate} >= ${oldV}, so this edge is safe.`;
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
    activeCodeLines: hasNegativeCycle ? [33, 34] : [36, 37, 38, 41],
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
