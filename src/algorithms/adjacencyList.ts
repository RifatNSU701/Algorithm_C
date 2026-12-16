import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type { SemanticState, SimulationStep } from '@/types/simulation';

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
  'function BuildAndTraverseAdjList(V, edges, directed):',
  '  adj <- array of V empty lists',
  '  for each (u, v, w) in edges:',
  '    adj[u].push_back((v, w))',
  '    if not directed and u != v:',
  '      adj[v].push_back((u, w))',
  '  for u <- 0 to V - 1:',
  '    for each neighbor in adj[u]:',
  '      visit(u, neighbor)',
];

export const ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED: string[] = [
  '#include <iostream>',
  '#include <vector>',
  'using namespace std;',
  '',
  'int main() {',
  '    int n, m;',
  '    cin >> n >> m;',
  '    vector<vector<int>> adj(n);',
  '    for (int i = 0; i < m; i++) {',
  '        int u, v;',
  '        cin >> u >> v;',
  '        adj[u].push_back(v);',
  '        adj[v].push_back(u);',
  '    }',
  '    for (int u = 0; u < n; u++) {',
  '        for (int v : adj[u]) {',
  '            cout << u << " -> " << v << "\\n";',
  '        }',
  '    }',
  '    return 0;',
  '}',
];

export const ADJ_LIST_CPP_WEIGHTED_UNDIRECTED: string[] = [
  '#include <iostream>',
  '#include <vector>',
  'using namespace std;',
  '',
  'struct Edge {',
  '    int to, w;',
  '};',
  '',
  'int main() {',
  '    int n, m;',
  '    cin >> n >> m;',
  '    vector<vector<Edge>> adj(n);',
  '    for (int i = 0; i < m; i++) {',
  '        int u, v, w;',
  '        cin >> u >> v >> w;',
  '        adj[u].push_back({v, w});',
  '        adj[v].push_back({u, w});',
  '    }',
  '    for (int u = 0; u < n; u++) {',
  '        for (const Edge& e : adj[u]) {',
  '            cout << u << " -> " << e.to << " (" << e.w << ")\\n";',
  '        }',
  '    }',
  '    return 0;',
  '}',
];

export function getAdjListCppCode(directed: boolean, weighted: boolean): string[] {
  const base = weighted
    ? ADJ_LIST_CPP_WEIGHTED_UNDIRECTED
    : ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED;

  if (!directed) return base;
  const reverseLine = weighted
    ? '        adj[v].push_back({u, w});'
    : '        adj[v].push_back(u);';
  return base.filter((line) => line !== reverseLine);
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
        ? [19, 20]
        : [15, 16]
      : weighted
        ? [20, 21]
        : [16, 17],
    done: directed ? (weighted ? [23] : [19]) : weighted ? [24] : [20],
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
