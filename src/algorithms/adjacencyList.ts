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
  'Algorithm BuildAndPrintAdjList(V, edges, directed):',
  '  Create array adj with V empty lists (one list per vertex)',
  '  For each edge (u, v, w) in edges:',
  '    Add (v, w) to neighbor list adj[u]',
  '    If graph is undirected and u != v:',
  '      Add (u, w) to neighbor list adj[v]',
  '  For each vertex u from 0 to V - 1:',
  '    For each neighbor (v, w) inside adj[u]:',
  '      Print edge u -> (v, w)',
];

export const ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For reading input (cin) and printing output (cout)' },
  { code: '#include <vector>', comment: 'Gives us dynamic arrays (vector)' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int n, m;', comment: 'n = number of vertices (0..n-1), m = edges' },
  { code: '    cin >> n >> m;' },
  { code: '    vector<vector<int>> adj(n);', comment: 'n empty lists: adj[u] holds neighbors of u' },
  { code: '    for (int i = 0; i < m; i++) {', comment: 'Read each of the m edges one by one' },
  { code: '        int u, v;' },
  { code: '        cin >> u >> v;' },
  { code: '        adj[u].push_back(v);', comment: 'Connect u -> v' },
  { code: '        adj[v].push_back(u);', comment: 'Undirected graph: also connect v -> u' },
  { code: '    }' },
  { code: '    for (int u = 0; u < n; u++) {', comment: 'Visit each vertex u from 0 to n - 1' },
  { code: '        cout << u << ": ";' },
  { code: '        for (int v : adj[u]) {', comment: 'Loop ONLY through u\'s actual neighbors (fast!)' },
  { code: '            cout << v << " ";' },
  { code: '        }' },
  { code: '        cout << "\\n";' },
  { code: '    }' },
  { code: '    return 0;' },
  { code: '}' },
];

export const ADJ_LIST_CPP_WEIGHTED_UNDIRECTED: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>', comment: 'For vector<vector<Edge>>' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'struct Edge {', comment: 'Bundle neighbor vertex + cost together' },
  { code: '    int to, weight;' },
  { code: '};' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int n, m;', comment: 'n = vertices (0..n-1), m = edges' },
  { code: '    cin >> n >> m;' },
  { code: '    vector<vector<Edge>> adj(n);', comment: 'Each vertex gets a list of outgoing Edge structs' },
  { code: '    for (int i = 0; i < m; i++) {' },
  { code: '        int u, v, w;' },
  { code: '        cin >> u >> v >> w;', comment: 'Read edge (u, v) with cost w' },
  { code: '        adj[u].push_back({v, w});', comment: 'Add {v, w} to u\'s neighbor list' },
  { code: '        adj[v].push_back({u, w});', comment: 'Undirected graph: add mirror {u, w} to v' },
  { code: '    }' },
  { code: '    for (int u = 0; u < n; u++) {' },
  { code: '        cout << u << ": ";' },
  { code: '        for (const Edge& e : adj[u]) {', comment: 'Read each stored neighbor of u without copying' },
  { code: '            cout << "(" << e.to << ", w=" << e.weight << ") ";' },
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
        id: 'adj-w-struct',
        title: 'Define Edge Struct',
        lineRange: [5, 7],
        explanation:
          'When edges have weights, storing a single int is not enough. Defining struct Edge { int to, weight; } lets each bucket hold both where the edge goes and how much it costs.',
        examTrap:
          'Alternatively you can use pair<int, int> (where .first = neighbor, .second = weight), but a named struct Edge is much harder to mix up on an exam.',
      },
      {
        id: 'adj-w-alloc',
        title: 'Create V Empty Neighbor Lists',
        lineRange: [10, 12],
        explanation:
          'Read n (vertices) and m (edges), then build vector<vector<Edge>> adj(n). This reserves O(V) empty lists—unlike an adjacency matrix that immediately wastes O(V^2) memory.',
        examTrap:
          'If exam input labels vertices 1..n (1-based) instead of 0..n-1, allocate adj(n + 1) so accessing adj[n] never goes out of bounds!',
      },
      {
        id: 'adj-w-insert',
        title: 'Read & Store Each Weighted Edge',
        lineRange: [13, directed ? 17 : 18],
        explanation: directed
          ? 'Loop m times reading u, v, w and push {v, w} into adj[u]. Because the graph is directed, only u points to v (total entries stored = E).'
          : 'Loop m times reading u, v, w and push {v, w} into adj[u] AND {u, w} into adj[v]. Because the graph is undirected, both endpoints store the edge (total entries = 2E).',
        examTrap:
          'Forgetting the mirror adj[v].push_back({u, w}) on undirected graphs is the #1 bug in Prim/Kruskal/BFS problems.',
      },
      {
        id: 'adj-w-traverse',
        title: 'Traverse All Neighbors in O(V + E)',
        lineRange: [19 - dOffset, 25 - dOffset],
        explanation:
          'Outer loop visits each vertex u, and the inner loop touches ONLY the actual edges leaving u. Total work across the whole graph is Theta(V + E), never Theta(V^2).',
      },
    ];
  }

  return [
    {
      id: 'adj-u-alloc',
      title: 'Allocate Unweighted Adjacency Lists',
      lineRange: [6, 8],
      explanation:
        'For unweighted graphs, each bucket only needs a list of neighbor IDs: vector<vector<int>> adj(n). Memory used is strictly O(V + E).',
      examTrap:
        'Check whether input vertices start at 0 or 1; use adj(n + 1) for 1-based vertices.',
    },
    {
      id: 'adj-u-insert',
      title: 'Read Edges Into Buckets',
      lineRange: [9, directed ? 13 : 14],
      explanation: directed
        ? 'Read m directed edges (u -> v) and append v to adj[u] in O(1) amortized time per edge.'
        : 'Read m undirected edges (u, v) and append to BOTH adj[u] and adj[v].',
      examTrap:
        'In an undirected graph, missing `adj[v].push_back(u);` makes traversal see only half of every edge.',
    },
    {
      id: 'adj-u-traverse',
      title: 'Print / Scan Neighbors in O(V + E)',
      lineRange: [15 - dOffset, 21 - dOffset],
      explanation:
        'Iterate u = 0..n-1 and range-for over adj[u]. Even for isolated vertices, checking an empty adj[u] takes O(1) time.',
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
    init: weighted ? [12] : [8],
    loopRead: weighted ? [13, 14, 15] : [9, 10, 11],
    pushU: weighted ? [16] : [12],
    pushV: directed ? [] : weighted ? [17] : [13],
    travOuter: directed ? (weighted ? [18] : [14]) : weighted ? [19] : [15],
    travInner: directed
      ? weighted
        ? [20, 21]
        : [16, 17]
      : weighted
        ? [21, 22]
        : [17, 18],
    done: directed ? (weighted ? [25] : [21]) : weighted ? [26] : [22],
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
    title: 'Adjacency List Complete',
    explanation: `All ${edges.length} edge(s) stored across ${n} buckets using ${finalTotal} total list entries (${directed ? 'E' : '2E'}), achieving O(V + E) space and full traversal time.`,
    activePseudocodeLines: [9],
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
