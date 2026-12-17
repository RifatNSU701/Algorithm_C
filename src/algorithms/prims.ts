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
  'PrimsMST(V, adj, s):',
  '  key[0..V-1] = INF; parent[0..V-1] = -1; inMST[0..V-1] = false',
  '  key[s] = 0; pq.push((0, s))',
  '  while not pq.empty():',
  '    (w, u) = pq.pop_min()',
  '    if inMST[u]: continue',
  '    inMST[u] = true; totalWeight += w',
  '    for each (v, wt) in adj[u]:',
  '      if not inMST[v] and wt < key[v]:',
  '        key[v] = wt; parent[v] = u',
  '        pq.push((wt, v))',
  '  for v = 0 to V - 1:',
  '    if parent[v] != -1: print parent[v], v, key[v]',
  '  return totalWeight',
];

export const PRIMS_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>', comment: 'For adjacency list and key/parent/inMST arrays' },
  { code: '#include <queue>', comment: 'Gives us priority_queue and greater<> for min-heap' },
  { code: '#include <climits>', comment: 'Gives us INT_MAX ("infinity")' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int V, E, s;', comment: 'V = vertices, E = edges, s = starting vertex' },
  { code: '    cin >> V >> E >> s;' },
  { code: '    vector<vector<pair<int, int>>> adj(V);', comment: 'Each pair stores {neighbor v, edge weight w}' },
  { code: '    for (int i = 0; i < E; i++) {' },
  { code: '        int u, v, w;' },
  { code: '        cin >> u >> v >> w;' },
  { code: '        adj[u].push_back({v, w});', comment: 'MST graphs are undirected:' },
  { code: '        adj[v].push_back({u, w});', comment: 'push edge in both directions' },
  { code: '    }' },
  { code: '    vector<int> key(V, INT_MAX), parent(V, -1);', comment: 'Best edge cost & parent reaching each vertex' },
  { code: '    vector<bool> inMST(V, false);', comment: 'Tracks which vertices are locked into the MST' },
  { code: '    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;', comment: 'Min-heap storing {weight, vertex}' },
  { code: '    key[s] = 0;', comment: 'Start vertex enters the MST at cost 0' },
  { code: '    pq.push({0, s});' },
  { code: '    int totalWeight = 0;' },
  { code: '    while (!pq.empty()) {' },
  { code: '        int w = pq.top().first;', comment: 'Smallest connecting edge weight' },
  { code: '        int u = pq.top().second;', comment: 'Vertex on the outside of the cut' },
  { code: '        pq.pop();' },
  { code: '        if (inMST[u]) continue;', comment: 'Skip stale copy if u was already added earlier' },
  { code: '        inMST[u] = true;', comment: 'Lock u permanently into the MST' },
  { code: '        totalWeight += w;', comment: 'Add this winning bridge weight to total' },
  { code: '        for (auto edge : adj[u]) {' },
  { code: '            int v = edge.first, wt = edge.second;' },
  { code: '            if (!inMST[v] && wt < key[v]) {', comment: 'Found a cheaper bridge into unvisited neighbor v' },
  { code: '                key[v] = wt;', comment: 'Save cheaper edge weight (NOT key[u] + wt!)' },
  { code: '                parent[v] = u;' },
  { code: '                pq.push({wt, v});', comment: 'Push improved option to min-heap' },
  { code: '            }' },
  { code: '        }' },
  { code: '    }' },
  { code: '    for (int v = 0; v < V; v++) {' },
  { code: '        if (parent[v] != -1) {', comment: 'Skip start vertex s which has no parent' },
  { code: '            cout << parent[v] << " - " << v << " (w=" << key[v] << ")\\n";' },
  { code: '        }' },
  { code: '    }' },
  { code: '    cout << "Total MST Weight = " << totalWeight << "\\n";' },
  { code: '    return 0;' },
  { code: '}' },
];

export const PRIMS_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'prims-adj',
    title: 'Read Undirected Weighted Graph into adj[V]',
    lineRange: [8, 16],
    explanation:
      'Use `vector<vector<pair<int, int>>> adj(V)`—the exact same layout as Adjacency List and Dijkstra! Since MST works on undirected graphs, append `{v, w}` to `adj[u]` AND `{u, w}` to `adj[v]`.',
    examTrap:
      'Forgetting `adj[v].push_back({u, w});` leaves edges one-way and can leave half the graph disconnected from `s`.',
  },
  {
    id: 'prims-minheap',
    title: 'Initialize Arrays & Create STL Min-Heap',
    lineRange: [17, 22],
    explanation:
      'By default, C++ `priority_queue` is a MAX-heap (largest pops first). Passing `vector<pair<int, int>>, greater<pair<int, int>>` flips it into a MIN-heap so the SMALLEST `w` pops first! Storing `{w, u}` (weight FIRST) ensures C++ compares weights before vertex IDs.',
    examTrap:
      'Two classic traps: (1) Writing `priority_queue<pair<int,int>> pq;` gives a MAX-heap picking the heaviest edges! (2) Pushing `{u, w}` instead of `{w, u}` sorts by vertex ID instead of edge weight.',
  },
  {
    id: 'prims-stale',
    title: 'Pop Cheapest Bridge & Skip Stale Heap Copies',
    lineRange: [23, 29],
    explanation:
      'Pop `{w, u}` from the min-heap. C++ priority_queue cannot edit an existing heap item when `key[u]` improves, so multiple copies of `u` can sit inside `pq`. As soon as the cheapest copy locks `inMST[u] = true`, any older worse copy is thrown away by `if (inMST[u]) continue;`!',
    examTrap:
      'Omitting `if (inMST[u]) continue;` adds `u` multiple times and inflates `totalWeight` above the real MST cost.',
  },
  {
    id: 'prims-relax',
    title: 'Update Neighbor Cut Keys (Single Edge Cost Only!)',
    lineRange: [30, 37],
    explanation:
      'Look at every neighbor `v` not yet in the MST. If the single wire `wt` from `u` to `v` is cheaper than `v`’s best wire so far (`wt < key[v]`), save `key[v] = wt`, `parent[v] = u`, and push `{wt, v}`.',
    examTrap:
      'Do NOT compare `key[u] + wt < key[v]`! Adding `key[u]` gives Dijkstra’s shortest-path tree, NOT a Minimum Spanning Tree.',
  },
  {
    id: 'prims-output',
    title: 'Print Chosen MST Edges & Total Weight',
    lineRange: [39, 45],
    explanation:
      'Every vertex `v` except start `s` has its chosen tree edge saved in `(parent[v], v)` with cost `key[v]`. Print those `V - 1` edges and `totalWeight`.',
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
    activeCodeLines: [17, 18, 19, 20, 21, 22],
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
        activeCodeLines: [23, 24, 25, 26, 27],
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
      activePseudocodeLines: [4, 5, 7],
      activeCodeLines: [23, 24, 25, 26, 28, 29],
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
          activePseudocodeLines: [8, 9, 10, 11],
          activeCodeLines: [30, 31, 32, 33, 34, 35],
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
          activePseudocodeLines: [8, 9],
          activeCodeLines: [30, 31, 32],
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
    activePseudocodeLines: [12, 13, 14],
    activeCodeLines: [39, 40, 41, 44],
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
