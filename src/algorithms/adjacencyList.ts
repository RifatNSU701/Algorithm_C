import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type {
  CodeBlockExplanation,
  CppCodeLine,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export interface AdjBucketEntry {
  to: number;
  weight: number;
  edgeId: string;
  isNew: boolean;
  isTraversed: boolean;
}

export interface AdjacencyListState {
  directed: boolean;
  weighted: boolean;
  phase: 'init' | 'insert' | 'traverse' | 'done';
  buckets: AdjBucketEntry[][];
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
  activeBucketVertex: number | null;
  activeEdgeId: string | null;
  totalEntries: number;
  traversalLog: string[];
}

export const ADJ_LIST_PSEUDOCODE: string[] = [
  'BuildAdjList(V, edges, directed):',
  '  adj[0..V-1] = empty list',
  '  for each (u, v, w) in edges:',
  '    adj[u].push_back((v, w))',
  '    if not directed and u != v:',
  '      adj[v].push_back((u, w))',
  '  for u = 0 to V - 1:',
  '    for each (v, w) in adj[u]:',
  '      print u, v, w',
  '  return adj',
];

export const ADJ_LIST_PSEUDOCODE_EXPLANATIONS = [
  {
    lines: '1 - 2',
    title: 'Initialize V Empty Neighbor Lists',
    explanation:
      'Create one empty dynamic list `adj[u]` for each vertex `0..V-1`. If you skip initializing `V` empty lists first, trying to append to `adj[u]` crashes with an out-of-bounds error.',
  },
  {
    lines: '3 - 6',
    title: 'Store Each Edge (and Mirror if Undirected)',
    explanation:
      'Push `(v, w)` into `adj[u]`. For undirected graphs, you can walk both `u -> v` and `v -> u`, so also push `(u, w)` into `adj[v]`. Forgetting lines 5–6 makes an undirected graph behave as directed.',
  },
  {
    lines: '7 - 10',
    title: 'Scan Neighbors & Return',
    explanation:
      'Visit every vertex `u` and loop only over its own list `adj[u]`. This touches `V + E` (directed) or `V + 2E` (undirected) entries in `O(V + E)` total time—never scanning empty non-edges like a matrix does.',
  },
];

export const ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>', comment: 'Gives us dynamic neighbor lists' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int V, E;', comment: 'V = vertices (0..V-1), E = edges' },
  { code: '    cin >> V >> E;' },
  { code: '    vector<vector<int>> adj(V);', comment: 'V empty lists (one per vertex)' },
  { code: '    for (int i = 0; i < E; i++) {', comment: 'Read all E edges' },
  { code: '        int u, v;' },
  { code: '        cin >> u >> v;' },
  { code: '        adj[u].push_back(v);', comment: 'Connect u -> v' },
  { code: '        adj[v].push_back(u);', comment: 'Undirected: also connect v -> u' },
  { code: '    }' },
  { code: '    for (int u = 0; u < V; u++) {' },
  { code: '        cout << u << ": ";' },
  { code: '        for (int v : adj[u]) {', comment: 'Loop only through real neighbors of u' },
  { code: '            cout << v << " ";' },
  { code: '        }' },
  { code: '        cout << "\\n";' },
  { code: '    }' },
  { code: '    return 0;' },
  { code: '}' },
];

export const ADJ_LIST_CPP_WEIGHTED_UNDIRECTED: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>', comment: 'Gives us vector<vector<...>>' },
  { code: '#include <utility>', comment: 'Gives us pair<int, int> (same as Prim & Dijkstra)' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int V, E;', comment: 'V = vertices (0..V-1), E = edges' },
  { code: '    cin >> V >> E;' },
  { code: '    vector<vector<pair<int, int>>> adj(V);', comment: 'Each pair stores {neighbor v, weight w}' },
  { code: '    for (int i = 0; i < E; i++) {', comment: 'Read all E weighted edges' },
  { code: '        int u, v, w;' },
  { code: '        cin >> u >> v >> w;', comment: 'Edge from u to v with cost w' },
  { code: '        adj[u].push_back({v, w});', comment: 'Add {v, w} to u\'s neighbor list' },
  { code: '        adj[v].push_back({u, w});', comment: 'Undirected: add mirror {u, w} to v\'s list' },
  { code: '    }' },
  { code: '    for (int u = 0; u < V; u++) {' },
  { code: '        cout << u << ": ";' },
  { code: '        for (auto edge : adj[u]) {', comment: 'Read each stored {neighbor, weight} pair' },
  { code: '            int v = edge.first, w = edge.second;', comment: 'Unpack v = neighbor, w = edge weight' },
  { code: '            cout << "(" << v << ", w=" << w << ") ";' },
  { code: '        }' },
  { code: '        cout << "\\n";' },
  { code: '    }' },
  { code: '    return 0;' },
  { code: '}' },
];

export function getAdjListCppCode(directed: boolean, weighted: boolean): CppCodeLine[] {
  const base = weighted
    ? ADJ_LIST_CPP_WEIGHTED_UNDIRECTED
    : ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED;

  if (!directed) return base;
  const reverseCode = weighted
    ? '        adj[v].push_back({u, w});'
    : '        adj[v].push_back(u);';
  return base.filter((line) => line.code !== reverseCode);
}

export function getAdjListCodeExplanations(
  directed: boolean,
  weighted: boolean
): CodeBlockExplanation[] {
  const dOffset = directed ? 1 : 0;

  if (weighted) {
    return [
      {
        id: 'adj-w-headers',
        title: 'Standard Headers & Graph Input Size',
        lineRange: [1, 8],
        explanation:
          'Include <iostream> for input/output, <vector> for lists, and <utility> for pair<int, int>. Read V (number of vertices 0..V-1) and E (number of edges).',
      },
      {
        id: 'adj-w-alloc',
        title: 'Allocate Weighted Adjacency List Using pair<int, int>',
        lineRange: [9, 9],
        explanation:
          'Create `adj` with V empty lists, where each item is `{neighbor v, weight w}`. Using `pair<int, int>` here uses the EXACT same representation you will reuse in Prim’s and Dijkstra’s!',
        examTrap:
          'If a problem uses 1-based vertices (1..V instead of 0..V-1), allocate `adj(V + 1)` so `adj[V]` does not crash out of bounds.',
      },
      {
        id: 'adj-w-insert',
        title: 'Read & Store Each Weighted Edge',
        lineRange: [10, directed ? 14 : 15],
        explanation: directed
          ? 'Loop E times reading `u, v, w` and push `{v, w}` into `adj[u]`. Because the graph is directed (one-way road), ONLY `u` stores an arrow to `v`.'
          : 'Loop E times reading `u, v, w` and push `{v, w}` into `adj[u]` AND `{u, w}` into `adj[v]`. Undirected edges work both ways, so both vertices store the connection.',
        examTrap:
          'Forgetting the mirror `adj[v].push_back({u, w});` on undirected graphs is the #1 bug in MST (Prim) and BFS/DFS problems.',
      },
      {
        id: 'adj-w-traverse',
        title: 'Loop Over Neighbors in O(V + E)',
        lineRange: [16 - dOffset, 24 - dOffset],
        explanation:
          'Outer loop visits each vertex `u`, and inner loop unpacks `v = edge.first` and `w = edge.second`. Even if V = 10,000, the inner loop only visits actual edges—never empty non-edges!',
      },
    ];
  }

  return [
    {
      id: 'adj-u-alloc',
      title: 'Read V, E & Create V Empty Lists',
      lineRange: [6, 8],
      explanation:
        'Unweighted graphs need no weight field, so `vector<vector<int>> adj(V)` creates V dynamic lists of neighbor integers in O(V) space.',
      examTrap:
        'Allocate `adj(V + 1)` when input labels vertices 1..V instead of 0..V-1.',
    },
    {
      id: 'adj-u-insert',
      title: 'Push Directed or Undirected Edges',
      lineRange: [9, directed ? 13 : 14],
      explanation: directed
        ? 'Read E directed edges `u -> v` and append `v` into `adj[u]` in O(1) time.'
        : 'Read E undirected edges `(u, v)` and append to both `adj[u]` and `adj[v]`.',
      examTrap:
        'Missing `adj[v].push_back(u);` turns an undirected graph into a directed one.',
    },
    {
      id: 'adj-u-traverse',
      title: 'Traverse All Edges in O(V + E)',
      lineRange: [15 - dOffset, 22 - dOffset],
      explanation:
        'For each vertex `u`, visit every stored neighbor `v` in `adj[u]`. Isolated vertices finish in O(1) with zero iterations.',
    },
  ];
}

function cloneBuckets(buckets: AdjBucketEntry[][]): AdjBucketEntry[][] {
  return buckets.map((list) =>
    list.map((entry) => ({
      ...entry,
      isNew: false,
      isTraversed: false,
    }))
  );
}

function makeBaseMaps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[],
  settledEdges: Set<string>
): {
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
} {
  const nodeStates: Record<number, SemanticState> = {};
  for (const n of nodes) nodeStates[n.id] = 'idle';

  const edgeStates: Record<string, EdgeVisualState> = {};
  for (const e of edges) {
    edgeStates[e.id] = settledEdges.has(e.id) ? 'selected' : 'idle';
  }
  return { nodeStates, edgeStates };
}

export function generateAdjacencyListSteps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[],
  directed: boolean,
  weighted: boolean
): SimulationStep<AdjacencyListState>[] {
  const steps: SimulationStep<AdjacencyListState>[] = [];
  const n = nodes.length;
  let buckets: AdjBucketEntry[][] = Array.from({ length: n }, () => []);
  const insertedEdges = new Set<string>();
  const traversalLog: string[] = [];

  const lineMap = {
    init: weighted ? [9] : [8],
    loopRead: weighted ? [10, 11, 12] : [9, 10, 11],
    pushU: weighted ? [13] : [12],
    pushV: directed ? [] : weighted ? [14] : [13],
    travOuter: directed ? (weighted ? [15] : [14]) : weighted ? [16] : [15],
    travInner: directed
      ? weighted
        ? [17, 18, 19]
        : [16, 17]
      : weighted
        ? [18, 19, 20]
        : [17, 18],
    done: directed ? (weighted ? [23] : [21]) : weighted ? [24] : [22],
  };

  // Step 0: Initialize V empty buckets
  const initMaps = makeBaseMaps(nodes, edges, insertedEdges);
  steps.push({
    stepIndex: 0,
    title: `Allocate ${n} Empty Adjacency Buckets`,
    explanation: `Initialize adj with V = ${n} empty vectors (O(V) space before reading edges). Graph mode: ${directed ? 'Directed' : 'Undirected'}, ${weighted ? 'Weighted' : 'Unweighted'}.`,
    activePseudocodeLines: [1, 2],
    activeCodeLines: lineMap.init,
    state: {
      directed,
      weighted,
      phase: 'init',
      buckets: cloneBuckets(buckets),
      nodeStates: initMaps.nodeStates,
      edgeStates: initMaps.edgeStates,
      activeBucketVertex: null,
      activeEdgeId: null,
      totalEntries: 0,
      traversalLog: [],
    },
  });

  // Edge insertion steps
  edges.forEach((edge, idx) => {
    const nextBuckets = cloneBuckets(buckets);
    nextBuckets[edge.u].push({
      to: edge.v,
      weight: edge.weight,
      edgeId: edge.id,
      isNew: true,
      isTraversed: false,
    });
    insertedEdges.add(edge.id);

    const mapsU = makeBaseMaps(nodes, edges, insertedEdges);
    mapsU.nodeStates[edge.u] = 'active';
    mapsU.nodeStates[edge.v] = 'frontier';
    mapsU.edgeStates[edge.id] = 'active';

    const pushLabel = weighted
      ? `{${edge.v}, ${edge.weight}}`
      : `${edge.v}`;

    const totalU = nextBuckets.reduce((acc, b) => acc + b.length, 0);
    steps.push({
      stepIndex: steps.length,
      title: `Read Edge ${idx + 1}/${edges.length}: Push ${pushLabel} into adj[${edge.u}]`,
      explanation: `Read (${edge.u}, ${edge.v}${weighted ? `, w=${edge.weight}` : ''}) and append ${pushLabel} to adj[${edge.u}] in O(1) amortized time.`,
      activePseudocodeLines: [3, 4],
      activeCodeLines: [...lineMap.loopRead, ...lineMap.pushU],
      state: {
        directed,
        weighted,
        phase: 'insert',
        buckets: nextBuckets,
        nodeStates: mapsU.nodeStates,
        edgeStates: mapsU.edgeStates,
        activeBucketVertex: edge.u,
        activeEdgeId: edge.id,
        totalEntries: totalU,
        traversalLog: [],
      },
    });
    buckets = nextBuckets;

    if (!directed && edge.u !== edge.v) {
      const symBuckets = cloneBuckets(buckets);
      symBuckets[edge.v].push({
        to: edge.u,
        weight: edge.weight,
        edgeId: edge.id,
        isNew: true,
        isTraversed: false,
      });

      const mapsV = makeBaseMaps(nodes, edges, insertedEdges);
      mapsV.nodeStates[edge.v] = 'active';
      mapsV.nodeStates[edge.u] = 'frontier';
      mapsV.edgeStates[edge.id] = 'active';

      const symLabel = weighted
        ? `{${edge.u}, ${edge.weight}}`
        : `${edge.u}`;
      const totalV = symBuckets.reduce((acc, b) => acc + b.length, 0);

      steps.push({
        stepIndex: steps.length,
        title: `Undirected Mirror: Push ${symLabel} into adj[${edge.v}]`,
        explanation: `Because the graph is undirected, also append ${symLabel} to adj[${edge.v}] so edge (${edge.u}, ${edge.v}) is reachable from both endpoints.`,
        activePseudocodeLines: [5, 6],
        activeCodeLines: lineMap.pushV,
        state: {
          directed,
          weighted,
          phase: 'insert',
          buckets: symBuckets,
          nodeStates: mapsV.nodeStates,
          edgeStates: mapsV.edgeStates,
          activeBucketVertex: edge.v,
          activeEdgeId: edge.id,
          totalEntries: totalV,
          traversalLog: [],
        },
      });
      buckets = symBuckets;
    }
  });

  // Neighbor traversal steps (vertex by vertex)
  const visitedVertices = new Set<number>();
  for (let u = 0; u < n; u++) {
    const travBuckets = cloneBuckets(buckets);
    travBuckets[u] = travBuckets[u].map((entry) => ({
      ...entry,
      isTraversed: true,
    }));

    const maps = makeBaseMaps(nodes, edges, insertedEdges);
    visitedVertices.forEach((v) => {
      maps.nodeStates[v] = 'settled';
    });
    maps.nodeStates[u] = 'active';

    for (const entry of travBuckets[u]) {
      if (maps.nodeStates[entry.to] !== 'active') {
        maps.nodeStates[entry.to] = 'frontier';
      }
      maps.edgeStates[entry.edgeId] = 'candidate';
    }

    const neighborSummary =
      travBuckets[u].length > 0
        ? travBuckets[u]
            .map((e) => (weighted ? `${e.to}(w=${e.weight})` : `${e.to}`))
            .join(', ')
        : 'empty';

    traversalLog.push(`adj[${u}] -> [${neighborSummary}]`);
    const totalEntries = travBuckets.reduce((acc, b) => acc + b.length, 0);

    steps.push({
      stepIndex: steps.length,
      title: `Traverse Neighbors of Vertex ${u} (deg = ${travBuckets[u].length})`,
      explanation:
        travBuckets[u].length > 0
          ? `Iterate over adj[${u}] in O(deg(${u})) time: visits [${neighborSummary}].`
          : `adj[${u}] is empty (out-degree 0); inner loop performs 0 iterations.`,
      activePseudocodeLines: [7, 8, 9],
      activeCodeLines:
        travBuckets[u].length > 0
          ? [...lineMap.travOuter, ...lineMap.travInner]
          : lineMap.travOuter,
      state: {
        directed,
        weighted,
        phase: 'traverse',
        buckets: travBuckets,
        nodeStates: maps.nodeStates,
        edgeStates: maps.edgeStates,
        activeBucketVertex: u,
        activeEdgeId: null,
        totalEntries,
        traversalLog: [...traversalLog],
      },
    });
    visitedVertices.add(u);
  }

  // Final summary step
  const finalBuckets = cloneBuckets(buckets);
  const finalMaps = makeBaseMaps(nodes, edges, insertedEdges);
  for (const node of nodes) finalMaps.nodeStates[node.id] = 'settled';
  const finalTotal = finalBuckets.reduce((acc, b) => acc + b.length, 0);

    steps.push({
      stepIndex: steps.length,
      title: 'All Neighbor Lists Built & Verified',
      explanation: `Every vertex u from 0 to ${n - 1} now stores only its true neighbors (${finalTotal} total list items for ${edges.length} edges).`,
      activePseudocodeLines: [10],
      activeCodeLines: lineMap.done,
    state: {
      directed,
      weighted,
      phase: 'done',
      buckets: finalBuckets,
      nodeStates: finalMaps.nodeStates,
      edgeStates: finalMaps.edgeStates,
      activeBucketVertex: null,
      activeEdgeId: null,
      totalEntries: finalTotal,
      traversalLog: [...traversalLog],
    },
  });

  return steps;
}
