import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type {
  CodeBlockExplanation,
  CppCodeLine,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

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
  'Algorithm PrimsMST(n, adj, start):',
  '  Set key[0..n-1] = INF, parent[0..n-1] = -1, inMST[0..n-1] = false',
  '  Set key[start] = 0 and push (0, start) into min-heap pq',
  '  While pq is not empty:',
  '    Pop pair (w, u) with smallest edge weight from pq',
  '    If inMST[u] is true: skip (stale heap copy)',
  '    Mark inMST[u] = true and add w to totalWeight',
  '    If parent[u] != -1: add edge (parent[u], u) to MST',
  '    For each neighbor (v, edgeW) of u:',
  '      If not inMST[v] and edgeW < key[v]:',
  '        Update key[v] = edgeW and parent[v] = u',
  '        Push (edgeW, v) into min-heap pq',
  '  Print MST edges (parent[i] - i) and totalWeight',
];

export const PRIMS_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>' },
  { code: '#include <queue>', comment: 'Gives us priority_queue (min-heap)' },
  { code: '#include <climits>', comment: 'Gives us INT_MAX for "infinity"' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'struct Edge {', comment: 'Stores one neighbor edge in adj[u]' },
  { code: '    int to, w;' },
  { code: '};' },
  { code: '' },
  { code: 'struct Node {', comment: 'Item stored inside the min-heap' },
  { code: '    int v, w;', comment: 'Vertex id v and weight w connecting it' },
  { code: '    bool operator<(const Node& o) const {' },
  { code: '        return w > o.w;', comment: 'Flip < because priority_queue is max-heap by default' },
  { code: '    }' },
  { code: '};' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int n, m, start;', comment: 'Vertices, edges, and starting vertex' },
  { code: '    cin >> n >> m >> start;' },
  { code: '    vector<vector<Edge>> adj(n);' },
  { code: '    for (int i = 0; i < m; i++) {' },
  { code: '        int u, v, w;' },
  { code: '        cin >> u >> v >> w;' },
  { code: '        adj[u].push_back({v, w});', comment: 'MST graphs are undirected:' },
  { code: '        adj[v].push_back({u, w});', comment: 'store edge in both directions' },
  { code: '    }' },
  { code: '    vector<int> key(n, INT_MAX);', comment: 'Cheapest edge weight reaching i so far' },
  { code: '    vector<int> parent(n, -1);', comment: 'MST parent that gave vertex i its best key' },
  { code: '    vector<bool> inMST(n, false);', comment: 'Tracks vertices already locked into the MST' },
  { code: '    priority_queue<Node> pq;' },
  { code: '    key[start] = 0;', comment: 'Start vertex enters the tree at cost 0' },
  { code: '    pq.push({start, 0});' },
  { code: '    int totalWeight = 0;' },
  { code: '    while (!pq.empty()) {' },
  { code: '        Node cur = pq.top();', comment: 'Peek cheapest vertex crossing the MST cut' },
  { code: '        pq.pop();' },
  { code: '        int u = cur.v;' },
  { code: '        if (inMST[u]) continue;', comment: 'Skip stale duplicate if u is already settled' },
  { code: '        inMST[u] = true;', comment: 'Lock u into the Minimum Spanning Tree' },
  { code: '        totalWeight += cur.w;' },
  { code: '        for (const Edge& e : adj[u]) {' },
  { code: '            if (!inMST[e.to] && e.w < key[e.to]) {' },
  { code: '                key[e.to] = e.w;', comment: 'Found a lighter cut edge into e.to' },
  { code: '                parent[e.to] = u;' },
  { code: '                pq.push({e.to, e.w});', comment: 'Push better option (old one becomes stale)' },
  { code: '            }' },
  { code: '        }' },
  { code: '    }' },
  { code: '    for (int i = 0; i < n; i++) {' },
  { code: '        if (parent[i] != -1) {', comment: 'Skip start vertex whose parent is -1' },
  { code: '            cout << parent[i] << " - " << i << " (w=" << key[i] << ")\\n";' },
  { code: '        }' },
  { code: '    }' },
  { code: '    cout << "Total MST Weight = " << totalWeight << "\\n";' },
  { code: '    return 0;' },
  { code: '}' },
];

export const PRIMS_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'prims-minheap',
    title: 'Min-Heap Node & Reversed operator<',
    lineRange: [11, 16],
    explanation:
      'C++ std::priority_queue pops whichever element compares "largest" using <. Writing `return w > o.w;` flips the comparison so smaller weights rise to the top of the heap.',
    examTrap:
      'Writing `return w < o.w;` leaves it as a max-heap—Prim’s will pick the HEAVIEST edges first instead of the lightest!',
  },
  {
    id: 'prims-init',
    title: 'Initialize key[], parent[], inMST[] & Seed Start Vertex',
    lineRange: [28, 34],
    explanation:
      'Give every vertex an initial connecting cost of INT_MAX ("infinity"), no parent (-1), and inMST = false. Set start vertex key to 0 so the heap pops it first.',
  },
  {
    id: 'prims-stale',
    title: 'Pop Cheapest Vertex & Skip Stale Heap Copies',
    lineRange: [35, 41],
    explanation:
      'Pop the minimum-weight candidate u. Because C++ priority_queue cannot delete older worse pairs when key[u] shrinks, u may appear multiple times in pq. `if (inMST[u]) continue;` throws away stale duplicates before adding cur.w.',
    examTrap:
      'Forgetting `if (inMST[u]) continue;` is a classic exam bug—it visits u multiple times and double-counts edge weights in totalWeight.',
  },
  {
    id: 'prims-relax',
    title: 'Update Neighbor Cut Keys',
    lineRange: [42, 48],
    explanation:
      'Scan every neighbor e of u that is NOT yet in the MST. Notice Prim’s compares ONLY single edge weight `e.w < key[e.to]` (unlike Dijkstra’s cumulative `dist[u] + e.w`).',
    examTrap:
      'Do NOT write `key[u] + e.w < key[e.to]`! MST measures single edge cost crossing the cut, not path length from start.',
  },
  {
    id: 'prims-output',
    title: 'Print MST Edges & Total Weight',
    lineRange: [50, 56],
    explanation:
      'Every non-root vertex i has its chosen tree edge stored in `(parent[i], i)` with cost `key[i]`. Loop i = 0..n-1 to print all V - 1 MST edges plus `totalWeight`.',
  },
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
    activeCodeLines: [28, 29, 30, 31, 32, 33, 34],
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
        activeCodeLines: [35, 36, 37, 38, 39],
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
      activeCodeLines: [35, 36, 37, 38, 40, 41],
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
          activeCodeLines: [42, 43, 44, 45, 46],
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
          title: `Keep Existing Link to Vertex ${v} (Not Cheaper)`,
          explanation: `Edge (${u}, ${v}) costs ${w}, which is not cheaper than ${v}'s current best link (${key[v]} via ${parent[v]}), so keep ${key[v]}.`,
          activePseudocodeLines: [9, 10],
          activeCodeLines: [42, 43],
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
    activeCodeLines: [50, 51, 52, 55],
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
