import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type {
  CodeBlockExplanation,
  CppCodeLine,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export interface DijkstraPqItem {
  vertex: number;
  dist: number;
  isStale: boolean;
}

export type DijkstraVertexStatus =
  | 'Unvisited'
  | 'Frontier'
  | 'Active'
  | 'Settled'
  | 'Suboptimal Lock';

export interface DijkstraVertexRow {
  vertex: number;
  dist: number | null;
  parent: number | null;
  status: DijkstraVertexStatus;
  pathString: string;
  isUpdated: boolean;
}

export interface DijkstraState {
  sourceVertex: number;
  pq: DijkstraPqItem[];
  rows: DijkstraVertexRow[];
  arithmeticDisplay: string | null;
  poppedBanner: { vertex: number; dist: number; stale: boolean } | null;
  hasGreedyFailure: boolean;
  isComplete: boolean;
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
}

export const DIJKSTRA_PSEUDOCODE: string[] = [
  'Dijkstra(V, adj, s):',
  '  dist[0..V-1] = INF, parent[0..V-1] = -1',
  '  dist[s] = 0; pq.push((0, s))',
  '  while pq not empty:',
  '    (d, u) = pq.popMin()',
  '    if d > dist[u]: continue',
  '    for each (v, w) in adj[u]:',
  '      if dist[u] + w < dist[v]:',
  '        dist[v] = dist[u] + w',
  '        parent[v] = u',
  '        pq.push((dist[v], v))',
  '  return dist, parent',
];

export const DIJKSTRA_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>', comment: 'For adjacency list, dist[], and parent[]' },
  { code: '#include <queue>', comment: 'Gives us priority_queue and greater<> for min-heap' },
  { code: '#include <climits>', comment: 'Gives us INT_MAX ("infinity")' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int V, E, s;', comment: 'V = vertices, E = edges, s = source vertex' },
  { code: '    cin >> V >> E >> s;' },
  { code: '    vector<vector<pair<int, int>>> adj(V);', comment: 'Each pair stores {neighbor v, weight w}' },
  { code: '    for (int i = 0; i < E; i++) {' },
  { code: '        int u, v, w;' },
  { code: '        cin >> u >> v >> w;' },
  { code: '        adj[u].push_back({v, w});', comment: 'Add directed edge u -> v with weight w' },
  { code: '    }' },
  { code: '    vector<int> dist(V, INT_MAX), parent(V, -1);', comment: 'Start all distances at "infinity"' },
  { code: '    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;', comment: 'Min-heap storing {distance, vertex}' },
  { code: '    dist[s] = 0;', comment: 'Distance from source s to itself is 0' },
  { code: '    pq.push({0, s});' },
  { code: '    while (!pq.empty()) {' },
  { code: '        int d = pq.top().first;', comment: 'Shortest distance stored in this heap copy' },
  { code: '        int u = pq.top().second;', comment: 'Candidate vertex to process next' },
  { code: '        pq.pop();' },
  { code: '        if (d > dist[u]) continue;', comment: 'Skip stale copy if a shorter path already beat d' },
  { code: '        for (auto edge : adj[u]) {' },
  { code: '            int v = edge.first, w = edge.second;' },
  { code: '            if (dist[u] != INT_MAX && dist[u] + w < dist[v]) {', comment: 'Found a shorter route to v through u!' },
  { code: '                dist[v] = dist[u] + w;', comment: 'Relax edge: save the shorter total distance' },
  { code: '                parent[v] = u;' },
  { code: '                pq.push({dist[v], v});', comment: 'Push updated {dist, v} pair into min-heap' },
  { code: '            }' },
  { code: '        }' },
  { code: '    }' },
  { code: '    for (int i = 0; i < V; i++) {' },
  { code: '        if (dist[i] == INT_MAX) cout << i << ": INF\\n";' },
  { code: '        else cout << i << ": " << dist[i] << "\\n";' },
  { code: '    }' },
  { code: '    return 0;' },
  { code: '}' },
];

export const DIJKSTRA_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'dijk-adj',
    title: 'Read Directed Weighted Graph into adj[V]',
    lineRange: [8, 15],
    explanation:
      'Use `vector<vector<pair<int, int>>> adj(V)`—the exact same layout used in Adjacency List and Prim\'s! Each edge `u -> v` of weight `w` appends `{v, w}` to `adj[u]`.',
  },
  {
    id: 'dijk-init',
    title: 'Create dist[] Array & STL Min-Heap (greater<>)',
    lineRange: [16, 19],
    explanation:
      'Initialize every distance to `INT_MAX` ("unreachable") except `dist[s] = 0`. Passing `greater<pair<int, int>>` turns C++ `priority_queue` (normally a max-heap) into a min-heap, and putting `dist` FIRST in `{dist, vertex}` ensures the smallest distance always pops first.',
    examTrap:
      'Two classic bugs: (1) Writing `priority_queue<pair<int,int>> pq;` creates a MAX-heap! (2) Always keep `dist[u] != INT_MAX` before adding `dist[u] + w` so unreachable nodes never overflow.',
  },
  {
    id: 'dijk-stale',
    title: 'Pop Closest Candidate & Skip Stale Heap Copies',
    lineRange: [20, 24],
    explanation:
      'C++ `priority_queue` cannot modify an older entry when we discover a better path to `u`, so we simply push a newer, smaller `{dist[u], u}` pair. When an old, larger copy pops later, `if (d > dist[u]) continue;` throws it away immediately.',
    examTrap:
      'Omitting `if (d > dist[u]) continue;` forces Dijkstra to re-scan edges of `u` using outdated distances (slowing it to O(VE)).',
  },
  {
    id: 'dijk-relax',
    title: 'Edge Relaxation ("Check for a Shorter Shortcut")',
    lineRange: [25, 32],
    explanation:
      'For each outgoing edge `(v, w)` from `u`, test whether walking `s -> ... -> u -> v` (`dist[u] + w`) beats the current best `dist[v]`. If yes, update `dist[v]`, save `parent[v] = u`, and push `{dist[v], v}`.',
    examTrap:
      'Dijkstra only guarantees optimal shortest paths when EVERY edge weight `w >= 0`. Negative weights can break already-popped vertices!',
  },
  {
    id: 'dijk-output',
    title: 'Print Shortest Distances from Source s',
    lineRange: [34, 39],
    explanation:
      'Print `dist[i]` for every vertex `0..V-1`, printing `"INF"` if a vertex is still at `INT_MAX` (unreachable from `s`).',
  },
];

function reconstructPath(
  target: number,
  src: number,
  parent: number[],
  dist: number[]
): string {
  if (!Number.isFinite(dist[target])) return 'Unreachable';
  const path: number[] = [];
  let cur = target;
  const guard = new Set<number>();
  while (cur !== -1 && !guard.has(cur)) {
    guard.add(cur);
    path.push(cur);
    if (cur === src) break;
    cur = parent[cur];
  }
  path.reverse();
  return path.join(' -> ');
}

export function generateDijkstraSteps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[],
  sourceVertex: number
): SimulationStep<DijkstraState>[] {
  const steps: SimulationStep<DijkstraState>[] = [];
  const n = nodes.length;
  const src = sourceVertex >= 0 && sourceVertex < n ? sourceVertex : 0;

  const adj: Array<Array<{ to: number; weight: number; edgeId: string }>> =
    Array.from({ length: n }, () => []);
  const edgeLookup = new Map<string, GraphEdgeSpec>();

  for (const e of edges) {
    adj[e.u].push({ to: e.v, weight: e.weight, edgeId: e.id });
    edgeLookup.set(`${e.u}->${e.v}`, e);
  }
  for (const list of adj) {
    list.sort((a, b) => a.to - b.to);
  }

  const INF = Number.POSITIVE_INFINITY;
  const dist = Array.from({ length: n }, () => INF);
  const parent = Array.from({ length: n }, () => -1);
  const settled = Array.from({ length: n }, () => false);
  const suboptimalLocked = new Set<number>();
  const pq: Array<{ vertex: number; dist: number; seq: number }> = [];
  let seqCounter = 0;

  const pqSnapshot = (): DijkstraPqItem[] =>
    [...pq]
      .sort((a, b) => {
        if (a.dist !== b.dist) return a.dist - b.dist;
        if (a.vertex !== b.vertex) return a.vertex - b.vertex;
        return a.seq - b.seq;
      })
      .map((item) => ({
        vertex: item.vertex,
        dist: item.dist,
        isStale: settled[item.vertex] || item.dist > dist[item.vertex],
      }));

  const makeRows = (
    activeV: number | null,
    updatedV: number | null
  ): DijkstraVertexRow[] =>
    Array.from({ length: n }, (_, v) => {
      let status: DijkstraVertexStatus = 'Unvisited';
      if (suboptimalLocked.has(v)) status = 'Suboptimal Lock';
      else if (activeV === v) status = 'Active';
      else if (settled[v]) status = 'Settled';
      else if (Number.isFinite(dist[v])) status = 'Frontier';

      return {
        vertex: v,
        dist: Number.isFinite(dist[v]) ? dist[v] : null,
        parent: parent[v] === -1 ? null : parent[v],
        status,
        pathString: reconstructPath(v, src, parent, dist),
        isUpdated: updatedV === v,
      };
    });

  const makeVisuals = (opts: {
    activeNode?: number | null;
    frontierNode?: number | null;
    conflictNode?: number | null;
    activeEdgeId?: string | null;
    candidateEdgeId?: string | null;
    rejectedEdgeId?: string | null;
  }): {
    nodeStates: Record<number, SemanticState>;
    edgeStates: Record<string, EdgeVisualState>;
  } => {
    const nodeStates: Record<number, SemanticState> = {};
    for (let v = 0; v < n; v++) {
      if (opts.conflictNode === v || suboptimalLocked.has(v)) {
        nodeStates[v] = 'conflict';
      } else if (opts.activeNode === v) {
        nodeStates[v] = 'active';
      } else if (opts.frontierNode === v) {
        nodeStates[v] = 'frontier';
      } else if (settled[v]) {
        nodeStates[v] = 'settled';
      } else if (Number.isFinite(dist[v])) {
        nodeStates[v] = 'frontier';
      } else {
        nodeStates[v] = 'idle';
      }
    }

    const sptEdgeIds = new Set<string>();
    for (let v = 0; v < n; v++) {
      if (parent[v] !== -1) {
        const pe = edgeLookup.get(`${parent[v]}->${v}`);
        if (pe) sptEdgeIds.add(pe.id);
      }
    }

    const edgeStates: Record<string, EdgeVisualState> = {};
    for (const e of edges) {
      if (opts.activeEdgeId === e.id) edgeStates[e.id] = 'active';
      else if (opts.rejectedEdgeId === e.id) edgeStates[e.id] = 'rejected';
      else if (opts.candidateEdgeId === e.id) edgeStates[e.id] = 'candidate';
      else if (sptEdgeIds.has(e.id)) edgeStates[e.id] = 'selected';
      else edgeStates[e.id] = 'idle';
    }
    return { nodeStates, edgeStates };
  };

  // Step 0: Init
  dist[src] = 0;
  pq.push({ vertex: src, dist: 0, seq: seqCounter++ });
  const initVis = makeVisuals({ frontierNode: src });

  steps.push({
    stepIndex: 0,
    title: `Initialize Dijkstra from Source Vertex ${src}`,
    explanation: `Set every distance to INF (not yet reached), set dist[${src}] = 0 for the starting vertex, and push (0, ${src}) into the min-heap.`,
    activePseudocodeLines: [1, 2, 3],
    activeCodeLines: [16, 17, 18, 19],
    state: {
      sourceVertex: src,
      pq: pqSnapshot(),
      rows: makeRows(null, src),
      arithmeticDisplay: `dist[${src}] = 0`,
      poppedBanner: null,
      hasGreedyFailure: false,
      isComplete: false,
      nodeStates: initVis.nodeStates,
      edgeStates: initVis.edgeStates,
    },
  });

  while (pq.length > 0) {
    pq.sort((a, b) => {
      if (a.dist !== b.dist) return a.dist - b.dist;
      if (a.vertex !== b.vertex) return a.vertex - b.vertex;
      return a.seq - b.seq;
    });
    const cur = pq.shift()!;
    const u = cur.vertex;

    if (cur.dist > dist[u] || settled[u]) {
      const staleVis = makeVisuals({ conflictNode: u });
      steps.push({
        stepIndex: steps.length,
        title: `Skip Outdated Heap Copy (${cur.dist}, v=${u})`,
        explanation: `Popped old copy with distance ${cur.dist}, which is worse than our current dist[${u}] = ${dist[u]}. Ignore it and continue.`,
        activePseudocodeLines: [4, 5, 6],
        activeCodeLines: [20, 21, 22, 23, 24],
        state: {
          sourceVertex: src,
          pq: pqSnapshot(),
          rows: makeRows(null, null),
          arithmeticDisplay: `Skip stale: cur.d (${cur.dist}) > dist[${u}] (${dist[u]})`,
          poppedBanner: { vertex: u, dist: cur.dist, stale: true },
          hasGreedyFailure: suboptimalLocked.size > 0,
          isComplete: false,
          nodeStates: staleVis.nodeStates,
          edgeStates: staleVis.edgeStates,
        },
      });
      continue;
    }

    settled[u] = true;
    const popVis = makeVisuals({ activeNode: u });
    steps.push({
      stepIndex: steps.length,
      title: `Pick & Settle Closest Vertex ${u} (dist[${u}] = ${cur.dist})`,
      explanation: `Pop (${cur.dist}, ${u}) from the min-heap. Because all edges are non-negative, Vertex ${u} is now permanently settled at distance ${cur.dist}. Scan its outgoing neighbors next.`,
      activePseudocodeLines: [4, 5],
      activeCodeLines: [20, 21, 22, 23],
      state: {
        sourceVertex: src,
        pq: pqSnapshot(),
        rows: makeRows(u, null),
        arithmeticDisplay: `Popped min: u = ${u}, dist[${u}] = ${cur.dist}`,
        poppedBanner: { vertex: u, dist: cur.dist, stale: false },
        hasGreedyFailure: suboptimalLocked.size > 0,
        isComplete: false,
        nodeStates: popVis.nodeStates,
        edgeStates: popVis.edgeStates,
      },
    });

    for (const edge of adj[u]) {
      const v = edge.to;
      const w = edge.weight;
      const candidate = dist[u] + w;
      const oldDistStr = Number.isFinite(dist[v]) ? String(dist[v]) : 'INF';

      if (settled[v] && candidate < dist[v]) {
        // Negative-edge greedy failure demonstration
        suboptimalLocked.add(v);
        const failVis = makeVisuals({
          activeNode: u,
          conflictNode: v,
          rejectedEdgeId: edge.edgeId,
        });
        steps.push({
          stepIndex: steps.length,
          title: `Greedy Failure on Negative Edge (${u} -> ${v}, w=${w})`,
          explanation: `Path through ${u} gives ${dist[u]} + (${w}) = ${candidate} < dist[${v}] (${dist[v]}), but Vertex ${v} was already locked in earlier! Greedy choice fails when edges are negative.`,
          activePseudocodeLines: [7, 8],
          activeCodeLines: [25, 26, 27],
          state: {
            sourceVertex: src,
            pq: pqSnapshot(),
            rows: makeRows(u, null),
            arithmeticDisplay: `FAIL: dist[${u}] (${dist[u]}) + (${w}) = ${candidate} < locked dist[${v}] (${dist[v]})`,
            poppedBanner: null,
            hasGreedyFailure: true,
            isComplete: false,
            nodeStates: failVis.nodeStates,
            edgeStates: failVis.edgeStates,
          },
        });
        continue;
      }

      if (!settled[v] && candidate < dist[v]) {
        dist[v] = candidate;
        parent[v] = u;
        pq.push({ vertex: v, dist: candidate, seq: seqCounter++ });

        const relaxVis = makeVisuals({
          activeNode: u,
          frontierNode: v,
          activeEdgeId: edge.edgeId,
        });

        steps.push({
          stepIndex: steps.length,
          title: `Relax (${u} -> ${v}): dist[${v}] updated ${oldDistStr} -> ${candidate}`,
          explanation: `Found a shorter route to Vertex ${v}! Going through ${u} costs ${dist[u]} + ${w} = ${candidate} < ${oldDistStr}. Update dist[${v}] = ${candidate}, parent[${v}] = ${u}, and push (${candidate}, ${v}).`,
          activePseudocodeLines: [7, 8, 9, 10, 11],
          activeCodeLines: [25, 26, 27, 28, 29, 30],
          state: {
            sourceVertex: src,
            pq: pqSnapshot(),
            rows: makeRows(u, v),
            arithmeticDisplay: `${dist[u]} + (${w}) = ${candidate} < ${oldDistStr}  ->  dist[${v}] = ${candidate}`,
            poppedBanner: null,
            hasGreedyFailure: suboptimalLocked.size > 0,
            isComplete: false,
            nodeStates: relaxVis.nodeStates,
            edgeStates: relaxVis.edgeStates,
          },
        });
      } else {
        const noRelaxVis = makeVisuals({
          activeNode: u,
          candidateEdgeId: edge.edgeId,
        });

        steps.push({
          stepIndex: steps.length,
          title: `Keep Current Distance to Vertex ${v} (No Shorter Path)`,
          explanation: `No shorter path to Vertex ${v}: ${dist[u]} + ${w} = ${candidate} is not better than current distance ${oldDistStr}, so keep ${oldDistStr}.`,
          activePseudocodeLines: [7, 8],
          activeCodeLines: [25, 26, 27],
          state: {
            sourceVertex: src,
            pq: pqSnapshot(),
            rows: makeRows(u, null),
            arithmeticDisplay: `${dist[u]} + (${w}) = ${candidate} >= ${oldDistStr}  (No update)`,
            poppedBanner: null,
            hasGreedyFailure: suboptimalLocked.size > 0,
            isComplete: false,
            nodeStates: noRelaxVis.nodeStates,
            edgeStates: noRelaxVis.edgeStates,
          },
        });
      }
    }
  }

  const finalVis = makeVisuals({});
  steps.push({
    stepIndex: steps.length,
    title:
      suboptimalLocked.size > 0
        ? 'Dijkstra Finished (Suboptimal Distances Due to Negative Edge)'
        : `Dijkstra Complete from Source ${src}`,
    explanation:
      suboptimalLocked.size > 0
        ? `Min-heap is empty, but negative edge weights caused suboptimal locked distances for vertex ${Array.from(suboptimalLocked).join(', ')}. Use Bellman–Ford instead.`
        : `Min-heap is empty. Shortest distances and parent[] paths from vertex ${src} are finalized.`,
    activePseudocodeLines: [12],
    activeCodeLines: [34, 35, 36, 37, 38],
    state: {
      sourceVertex: src,
      pq: [],
      rows: makeRows(null, null),
      arithmeticDisplay:
        suboptimalLocked.size > 0
          ? 'Warning: Greedy lock produced suboptimal path(s).'
          : `All reachable vertices settled from source ${src}.`,
      poppedBanner: null,
      hasGreedyFailure: suboptimalLocked.size > 0,
      isComplete: true,
      nodeStates: finalVis.nodeStates,
      edgeStates: finalVis.edgeStates,
    },
  });

  return steps;
}
