import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type { SemanticState, SimulationStep } from '@/types/simulation';

export interface PrimsPqItem {
  vertex: number;
  weight: number;
  isStale: boolean;
}

export interface PrimsVertexRow {
  vertex: number;
  key: number | null; // null represents INF
  parent: number | null;
  inMST: boolean;
  isUpdated: boolean;
  isActive: boolean;
}

export interface PrimsMstEdge {
  id: string;
  u: number;
  v: number;
  weight: number;
}

export interface PrimsState {
  startVertex: number;
  pq: PrimsPqItem[];
  poppedItem: { vertex: number; weight: number; stale: boolean } | null;
  rows: PrimsVertexRow[];
  mstEdges: PrimsMstEdge[];
  totalWeight: number;
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
}

export const PRIMS_PSEUDOCODE: string[] = [
  'function PrimsMST(n, adj, start):',
  '  key[0..n-1] <- INF; parent[0..n-1] <- -1; inMST[0..n-1] <- false',
  '  key[start] <- 0; pq.push((0, start))',
  '  while pq is not empty:',
  '    (d, u) <- pq.pop_min()',
  '    if inMST[u]: continue',
  '    inMST[u] <- true',
  '    if parent[u] != -1: add (parent[u], u, key[u]) to MST',
  '    for each (v, w) in adj[u]:',
  '      if not inMST[v] and w < key[v]:',
  '        key[v] <- w; parent[v] <- u',
  '        pq.push((w, v))',
  '  return MST, sum(key)',
];

export const PRIMS_CPP_CODE: string[] = [
  '#include <iostream>',
  '#include <vector>',
  '#include <queue>',
  'using namespace std;',
  '',
  'struct Edge {',
  '    int to, w;',
  '};',
  '',
  'struct Node {',
  '    int v, w;',
  '    bool operator<(const Node& o) const {',
  '        return w > o.w;',
  '    }',
  '};',
  '',
  'int main() {',
  '    int n, m, start;',
  '    cin >> n >> m >> start;',
  '    vector<vector<Edge>> adj(n);',
  '    for (int i = 0; i < m; i++) {',
  '        int u, v, w;',
  '        cin >> u >> v >> w;',
  '        adj[u].push_back({v, w});',
  '        adj[v].push_back({u, w});',
  '    }',
  '    const int INF = 1e9;',
  '    vector<int> key(n, INF), parent(n, -1);',
  '    vector<bool> inMST(n, false);',
  '    priority_queue<Node> pq;',
  '    key[start] = 0;',
  '    pq.push({start, 0});',
  '    int totalWeight = 0;',
  '    while (!pq.empty()) {',
  '        Node cur = pq.top();',
  '        pq.pop();',
  '        int u = cur.v;',
  '        if (inMST[u]) continue;',
  '        inMST[u] = true;',
  '        totalWeight += cur.w;',
  '        for (const Edge& e : adj[u]) {',
  '            if (!inMST[e.to] && e.w < key[e.to]) {',
  '                key[e.to] = e.w;',
  '                parent[e.to] = u;',
  '                pq.push({e.to, e.w});',
  '            }',
  '        }',
  '    }',
  '    cout << totalWeight << "\\n";',
  '    return 0;',
  '}',
];

export function generatePrimsSteps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[],
  startVertex: number
): SimulationStep<PrimsState>[] {
  const steps: SimulationStep<PrimsState>[] = [];
  const n = nodes.length;
  const safeStart = startVertex >= 0 && startVertex < n ? startVertex : 0;

  // Build adjacency list preserving deterministic order
  const adj: Array<Array<{ to: number; weight: number; edgeId: string }>> =
    Array.from({ length: n }, () => []);
  const edgeLookup = new Map<string, GraphEdgeSpec>();

  for (const e of edges) {
    adj[e.u].push({ to: e.v, weight: e.weight, edgeId: e.id });
    adj[e.v].push({ to: e.u, weight: e.weight, edgeId: e.id });
    edgeLookup.set(`${e.u}-${e.v}`, e);
    edgeLookup.set(`${e.v}-${e.u}`, e);
  }
  for (const list of adj) {
    list.sort((a, b) => a.to - b.to);
  }

  const INF = Number.POSITIVE_INFINITY;
  const key = Array.from({ length: n }, () => INF);
  const parent = Array.from({ length: n }, () => -1);
  const inMST = Array.from({ length: n }, () => false);
  const pq: Array<{ vertex: number; weight: number; seq: number }> = [];
  let seqCounter = 0;

  const mstEdges: PrimsMstEdge[] = [];
  const mstEdgeIdSet = new Set<string>();
  let totalWeight = 0;

  const sortedPqSnapshot = (): PrimsPqItem[] =>
    [...pq]
      .sort((a, b) => {
        if (a.weight !== b.weight) return a.weight - b.weight;
        if (a.vertex !== b.vertex) return a.vertex - b.vertex;
        return a.seq - b.seq;
      })
      .map((item) => ({
        vertex: item.vertex,
        weight: item.weight,
        isStale: inMST[item.vertex] || item.weight > key[item.vertex],
      }));

  const makeRows = (
    activeV: number | null,
    updatedV: number | null
  ): PrimsVertexRow[] =>
    Array.from({ length: n }, (_, v) => ({
      vertex: v,
      key: Number.isFinite(key[v]) ? key[v] : null,
      parent: parent[v] === -1 ? null : parent[v],
      inMST: inMST[v],
      isUpdated: updatedV === v,
      isActive: activeV === v,
    }));

  const makeVisualMaps = (opts: {
    activeNode?: number | null;
    conflictNode?: number | null;
    frontierNode?: number | null;
    activeEdgeId?: string | null;
    rejectedEdgeId?: string | null;
  }): {
    nodeStates: Record<number, SemanticState>;
    edgeStates: Record<string, EdgeVisualState>;
  } => {
    const nodeStates: Record<number, SemanticState> = {};
    for (let v = 0; v < n; v++) {
      if (opts.conflictNode === v) nodeStates[v] = 'conflict';
      else if (opts.activeNode === v) nodeStates[v] = 'active';
      else if (opts.frontierNode === v) nodeStates[v] = 'frontier';
      else if (inMST[v]) nodeStates[v] = 'settled';
      else if (Number.isFinite(key[v])) nodeStates[v] = 'frontier';
      else nodeStates[v] = 'idle';
    }

    // Highlight candidate edges currently representing parent[v] -> v
    const candidateEdgeIds = new Set<string>();
    for (let v = 0; v < n; v++) {
      if (!inMST[v] && parent[v] !== -1) {
        const cand = edgeLookup.get(`${parent[v]}-${v}`);
        if (cand) candidateEdgeIds.add(cand.id);
      }
    }

    const edgeStates: Record<string, EdgeVisualState> = {};
    for (const e of edges) {
      if (opts.activeEdgeId === e.id) edgeStates[e.id] = 'active';
      else if (opts.rejectedEdgeId === e.id) edgeStates[e.id] = 'rejected';
      else if (mstEdgeIdSet.has(e.id)) edgeStates[e.id] = 'mst';
      else if (candidateEdgeIds.has(e.id)) edgeStates[e.id] = 'candidate';
      else edgeStates[e.id] = 'idle';
    }

    return { nodeStates, edgeStates };
  };

  // Step 0: Initialize arrays and push start vertex
  key[safeStart] = 0;
  pq.push({ vertex: safeStart, weight: 0, seq: seqCounter++ });
  const initVis = makeVisualMaps({ frontierNode: safeStart });

  steps.push({
    stepIndex: 0,
    title: `Initialize Prim's Algorithm from Vertex ${safeStart}`,
    explanation: `Set key[] = INF, parent[] = -1, inMST[] = false. Set key[${safeStart}] = 0 and push {${safeStart}, 0} into the min-priority queue.`,
    activePseudocodeLines: [1, 2, 3],
    activeCodeLines: [27, 28, 29, 30, 31, 32, 33],
    state: {
      startVertex: safeStart,
      pq: sortedPqSnapshot(),
      poppedItem: null,
      rows: makeRows(null, safeStart),
      mstEdges: [],
      totalWeight: 0,
      nodeStates: initVis.nodeStates,
      edgeStates: initVis.edgeStates,
    },
  });

  while (pq.length > 0) {
    // Deterministic min-pop matching C++ min-heap behavior
    pq.sort((a, b) => {
      if (a.weight !== b.weight) return a.weight - b.weight;
      if (a.vertex !== b.vertex) return a.vertex - b.vertex;
      return a.seq - b.seq;
    });
    const top = pq.shift()!;
    const u = top.vertex;

    if (inMST[u]) {
      const staleVis = makeVisualMaps({ conflictNode: u });
      steps.push({
        stepIndex: steps.length,
        title: `Skip Stale Heap Entry {v=${u}, w=${top.weight}}`,
        explanation: `Popped {${u}, ${top.weight}}, but inMST[${u}] is already true (settled earlier with smaller key=${key[u]}). Skip with continue.`,
        activePseudocodeLines: [4, 5, 6],
        activeCodeLines: [35, 36, 37, 38],
        state: {
          startVertex: safeStart,
          pq: sortedPqSnapshot(),
          poppedItem: { vertex: u, weight: top.weight, stale: true },
          rows: makeRows(u, null),
          mstEdges: [...mstEdges],
          totalWeight,
          nodeStates: staleVis.nodeStates,
          edgeStates: staleVis.edgeStates,
        },
      });
      continue;
    }

    inMST[u] = true;
    totalWeight += top.weight;
    let addedEdgeId: string | null = null;
    if (parent[u] !== -1) {
      const e = edgeLookup.get(`${parent[u]}-${u}`);
      if (e) {
        mstEdgeIdSet.add(e.id);
        mstEdges.push({
          id: e.id,
          u: parent[u],
          v: u,
          weight: e.weight,
        });
        addedEdgeId = e.id;
      }
    }

    const settleVis = makeVisualMaps({ activeNode: u });
    steps.push({
      stepIndex: steps.length,
      title:
        parent[u] === -1
          ? `Settle Root Vertex ${u} (w = 0)`
          : `Pop & Settle Vertex ${u} via Edge (${parent[u]}, ${u}, w = ${top.weight})`,
      explanation:
        parent[u] === -1
          ? `Pop {${u}, 0} from min-heap and mark inMST[${u}] = true as the MST root.`
          : `Pop min entry {${u}, ${top.weight}}. Mark inMST[${u}] = true, add edge (${parent[u]}, ${u}) with weight ${top.weight}, totalWeight = ${totalWeight}.`,
      activePseudocodeLines: parent[u] === -1 ? [4, 5, 7] : [4, 5, 7, 8],
      activeCodeLines: [35, 36, 37, 39, 40],
      state: {
        startVertex: safeStart,
        pq: sortedPqSnapshot(),
        poppedItem: { vertex: u, weight: top.weight, stale: false },
        rows: makeRows(u, null),
        mstEdges: [...mstEdges],
        totalWeight,
        nodeStates: settleVis.nodeStates,
        edgeStates: settleVis.edgeStates,
      },
    });

    // Scan neighbors of u
    for (const neighbor of adj[u]) {
      const v = neighbor.to;
      const w = neighbor.weight;

      if (inMST[v]) {
        // Already settled in MST (avoid noisy step for the edge we just came from)
        if (neighbor.edgeId === addedEdgeId || v === parent[u]) continue;
        continue;
      }

      if (w < key[v]) {
        const oldKeyLabel = Number.isFinite(key[v]) ? String(key[v]) : 'INF';
        key[v] = w;
        parent[v] = u;
        pq.push({ vertex: v, weight: w, seq: seqCounter++ });

        const relaxVis = makeVisualMaps({
          activeNode: u,
          frontierNode: v,
          activeEdgeId: neighbor.edgeId,
        });

        steps.push({
          stepIndex: steps.length,
          title: `Update key[${v}]: ${oldKeyLabel} -> ${w} (parent[${v}] = ${u})`,
          explanation: `Edge (${u}, ${v}) has weight ${w} < current key[${v}] (${oldKeyLabel}). Update key[${v}] = ${w}, parent[${v}] = ${u}, and push {${v}, ${w}} to pq.`,
          activePseudocodeLines: [9, 10, 11, 12],
          activeCodeLines: [41, 42, 43, 44, 45],
          state: {
            startVertex: safeStart,
            pq: sortedPqSnapshot(),
            poppedItem: null,
            rows: makeRows(u, v),
            mstEdges: [...mstEdges],
            totalWeight,
            nodeStates: relaxVis.nodeStates,
            edgeStates: relaxVis.edgeStates,
          },
        });
      } else {
        const noImpVis = makeVisualMaps({
          activeNode: u,
          rejectedEdgeId: neighbor.edgeId,
        });

        steps.push({
          stepIndex: steps.length,
          title: `Check Neighbor ${v}: No Update (${w} >= key[${v}]=${key[v]})`,
          explanation: `Edge (${u}, ${v}) has weight ${w} >= existing key[${v}] = ${key[v]}, so keep current parent[${v}] = ${parent[v]} and do not push.`,
          activePseudocodeLines: [9, 10],
          activeCodeLines: [41, 42],
          state: {
            startVertex: safeStart,
            pq: sortedPqSnapshot(),
            poppedItem: null,
            rows: makeRows(u, null),
            mstEdges: [...mstEdges],
            totalWeight,
            nodeStates: noImpVis.nodeStates,
            edgeStates: noImpVis.edgeStates,
          },
        });
      }
    }
  }

  const finalVis = makeVisualMaps({});
  steps.push({
    stepIndex: steps.length,
    title: `Prim's MST Complete — Total Weight = ${totalWeight}`,
    explanation: `Priority queue is empty and all ${n} vertices are settled. Selected ${mstEdges.length} MST edges with total minimum weight ${totalWeight}.`,
    activePseudocodeLines: [13],
    activeCodeLines: [49, 50],
    state: {
      startVertex: safeStart,
      pq: [],
      poppedItem: null,
      rows: makeRows(null, null),
      mstEdges: [...mstEdges],
      totalWeight,
      nodeStates: finalVis.nodeStates,
      edgeStates: finalVis.edgeStates,
    },
  });

  return steps;
}
