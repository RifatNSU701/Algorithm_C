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
  'Algorithm Dijkstra(n, adj, src):',
  '  Set dist[0..n-1] = INF, parent[0..n-1] = -1, settled = false',
  '  Set dist[src] = 0 and push (0, src) into min-heap pq',
  '  While pq is not empty:',
  '    Pop closest vertex pair (d, u) from pq',
  '    If d > dist[u] or settled[u]: skip (stale heap copy)',
  '    Mark settled[u] = true',
  '    For each outgoing edge (u -> v, weight w):',
  '      If not settled[v] and dist[u] + w < dist[v]:',
  '        Update dist[v] = dist[u] + w',
  '        Update parent[v] = u',
  '        Push (dist[v], v) into min-heap pq',
  '  Return final dist[] distances and parent[] tree',
];

export const DIJKSTRA_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>' },
  { code: '#include <queue>', comment: 'For priority_queue min-heap' },
  { code: '#include <climits>', comment: 'Gives us INT_MAX for "infinity"' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'struct Edge {', comment: 'Outgoing directed edge in adj[u]' },
  { code: '    int to, w;' },
  { code: '};' },
  { code: '' },
  { code: 'struct Node {', comment: 'Heap entry holding vertex v and distance d' },
  { code: '    int v, d;' },
  { code: '    bool operator<(const Node& o) const {' },
  { code: '        return d > o.d;', comment: 'Flip < so smallest distance d pops first' },
  { code: '    }' },
  { code: '};' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int n, m, src;', comment: 'Vertices, edges, and source vertex' },
  { code: '    cin >> n >> m >> src;' },
  { code: '    vector<vector<Edge>> adj(n);' },
  { code: '    for (int i = 0; i < m; i++) {' },
  { code: '        int u, v, w;' },
  { code: '        cin >> u >> v >> w;' },
  { code: '        adj[u].push_back({v, w});', comment: 'Add directed edge u -> v' },
  { code: '    }' },
  { code: '    vector<int> dist(n, INT_MAX);', comment: 'Every distance starts at "infinity"' },
  { code: '    vector<int> parent(n, -1);', comment: 'Reconstructs shortest paths later' },
  { code: '    priority_queue<Node> pq;' },
  { code: '    dist[src] = 0;', comment: 'Distance from source to itself is 0' },
  { code: '    pq.push({src, 0});' },
  { code: '    while (!pq.empty()) {' },
  { code: '        int u = pq.top().v;', comment: 'Read closest candidate vertex' },
  { code: '        int d = pq.top().d;', comment: 'Read the distance stored in this heap entry' },
  { code: '        pq.pop();' },
  { code: '        if (d > dist[u]) continue;', comment: 'Stale entry! A better path to u already finished' },
  { code: '        for (const Edge& e : adj[u]) {' },
  { code: '            if (dist[u] != INT_MAX && dist[u] + e.w < dist[e.to]) {' },
  { code: '                dist[e.to] = dist[u] + e.w;', comment: 'Relax: path via u is shorter!' },
  { code: '                parent[e.to] = u;' },
  { code: '                pq.push({e.to, dist[e.to]});', comment: 'Push improved distance (old stays stale)' },
  { code: '            }' },
  { code: '        }' },
  { code: '    }' },
  { code: '    for (int i = 0; i < n; i++) {' },
  { code: '        if (dist[i] == INT_MAX) cout << i << ": INF\\n";' },
  { code: '        else cout << i << ": " << dist[i] << "\\n";' },
  { code: '    }' },
  { code: '    return 0;' },
  { code: '}' },
];

export const DIJKSTRA_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'dijk-minheap',
    title: 'Min-Heap Node Comparator',
    lineRange: [11, 16],
    explanation:
      'Because C++ std::priority_queue pops the largest element by default, `return d > o.d;` reverses the ordering so the vertex with the smallest distance d is always popped first.',
    examTrap:
      'Forgetting `d > o.d` turns pq into a max-heap, visiting farthest vertices first and destroying Dijkstra’s greedy correctness!',
  },
  {
    id: 'dijk-init',
    title: 'Initialize dist[] to INT_MAX & Push Source',
    lineRange: [27, 31],
    explanation:
      'Set every distance to INT_MAX (unreachable) except dist[src] = 0. Pushing {src, 0} seeds the greedy frontier.',
    examTrap:
      'If using INT_MAX directly in addition (`dist[u] + e.w`), always keep `dist[u] != INT_MAX` (or use `1e9`) so signed addition never overflows to a negative number.',
  },
  {
    id: 'dijk-stale',
    title: 'Why `if (d > dist[u]) continue;` Matters',
    lineRange: [32, 36],
    explanation:
      'C++ priority_queue cannot edit an existing heap entry when a shorter path to u is discovered—so we push a NEW smaller `{u, newDist}` pair instead. Later, when the older larger `{u, oldDist}` copy finally pops, `d > dist[u]` catches and skips it immediately.',
    examTrap:
      'Omitting this check re-scans all edges of u with an outdated distance (wasting time up to O(VE)).',
  },
  {
    id: 'dijk-relax',
    title: 'Relax Outgoing Edges',
    lineRange: [37, 43],
    explanation:
      'For each outgoing edge u -> e.to, check if taking the path through u (`dist[u] + e.w`) beats the best distance known for `e.to`. If yes, update dist, record parent, and push to pq.',
    examTrap:
      'Dijkstra only guarantees optimal paths when ALL edge weights are >= 0. A negative edge can improve an already-popped vertex later.',
  },
  {
    id: 'dijk-output',
    title: 'Print Shortest Distances',
    lineRange: [45, 49],
    explanation:
      'Print the shortest distance from src to every vertex 0..n-1, formatting INT_MAX cleanly as INF if a vertex was unreachable.',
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
    explanation: `Set dist[] = INF, parent[] = -1. Set dist[${src}] = 0 and push {${src}, 0} into the min-priority queue.`,
    activePseudocodeLines: [1, 2, 3],
    activeCodeLines: [27, 28, 29, 30, 31],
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
        title: `Skip Outdated Heap Entry {v=${u}, d=${cur.dist}}`,
        explanation: `Popped {${u}, ${cur.dist}}, which is stale because dist[${u}] is already ${dist[u]} (cur.d > dist[${u}]). Execute continue.`,
        activePseudocodeLines: [4, 5, 6],
        activeCodeLines: [32, 33, 34, 35, 36],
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
      title: `Pop & Settle Vertex ${u} (dist[${u}] = ${cur.dist})`,
      explanation: `Extract minimum entry {${u}, ${cur.dist}} from pq and finalize vertex ${u}. Now relax all outgoing edges from ${u}.`,
      activePseudocodeLines: [4, 5, 7],
      activeCodeLines: [32, 33, 34, 35],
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
          explanation: `dist[${u}] + (${w}) = ${candidate} < dist[${v}] (${dist[v]}), yet vertex ${v} was already locked as settled! Dijkstra's greedy assumption breaks on negative edges.`,
          activePseudocodeLines: [8, 9],
          activeCodeLines: [37, 38],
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
          explanation: `Check dist[${u}] + w = ${dist[u]} + ${w} = ${candidate} < ${oldDistStr}. Update dist[${v}] = ${candidate}, parent[${v}] = ${u}, and push {${v}, ${candidate}}.`,
          activePseudocodeLines: [8, 9, 10, 11, 12],
          activeCodeLines: [37, 38, 39, 40, 41],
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
          activePseudocodeLines: [8, 9],
          activeCodeLines: [37, 38],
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
    activePseudocodeLines: [13],
    activeCodeLines: [45, 46, 47, 49],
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
