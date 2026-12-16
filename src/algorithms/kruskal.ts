import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type {
  CodeBlockExplanation,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export type KruskalEdgeStatus = 'pending' | 'checking' | 'in_mst' | 'cycle';

export interface KruskalSortedEdgeItem {
  id: string;
  u: number;
  v: number;
  weight: number;
  status: KruskalEdgeStatus;
}

export interface DsuRowSnapshot {
  vertex: number;
  parent: number;
  rank: number;
  root: number;
  isHighlighted: boolean;
}

export interface KruskalState {
  sortedEdges: KruskalSortedEdgeItem[];
  dsuRows: DsuRowSnapshot[];
  totalWeight: number;
  mstEdgeCount: number;
  targetEdgeCount: number;
  lastCheckSummary: string;
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
}

export const KRUSKAL_PSEUDOCODE: string[] = [
  'Algorithm KruskalMST(V, edges):',
  '  Put each vertex v in its own set: parent[v] = v, rank[v] = 0',
  '  Sort all edges ascending by weight w (smallest weight first)',
  '  mst = empty list, totalWeight = 0',
  '  For each edge (u, v, w) in sorted edges:',
  '    Find component roots rootU = find(u), rootV = find(v)',
  '    If rootU != rootV (different trees -> no cycle):',
  '      Add (u, v, w) to mst and totalWeight += w',
  '      Merge sets using unionByRank(rootU, rootV)',
  '      If mst has V - 1 edges: stop early',
  '    Else: skip (u, v, w) because it creates a cycle',
  '  Return mst and totalWeight',
  '',
  'Helper find(x):',
  '  If parent[x] != x: parent[x] = find(parent[x])',
  '  Return parent[x]',
];

export const KRUSKAL_PSEUDOCODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'kruskal-init',
    title: 'Disjoint Set Initialization & Edge Sort',
    lineRange: [1, 4],
    explanation:
      'Start with V separate 1-vertex trees (parent[v] = v) and sort all edges lightest-first in O(E log E) time. Sorting is the dominant time cost of Kruskal’s algorithm.',
    examTrap:
      'Unlike Prim’s, Kruskal’s algorithm does NOT start from a specific root vertex — it can pick disconnected light edges across the graph simultaneously.',
  },
  {
    id: 'kruskal-check',
    title: 'Pick Lightest Edge & Test for Cycles with DSU',
    lineRange: [5, 6],
    explanation:
      'For the next cheapest edge (u, v, w), ask the Disjoint Set Union (find) whether u and v already share the same root representative.',
    examTrap:
      'Never use a plain visited[] boolean array here! Two already-visited vertices in DIFFERENT disconnected trees can still be safely joined without creating a cycle.',
  },
  {
    id: 'kruskal-union',
    title: 'Accept Safe Edge & Merge Components (Cut Property)',
    lineRange: [7, 10],
    explanation:
      'When find(u) != find(v), edge (u, v) safely bridges two separate components. Add it to the MST, merge the two sets via unionByRank, and stop immediately once V - 1 edges are chosen.',
  },
  {
    id: 'kruskal-cycle-find',
    title: 'Reject Cycle & Path-Compressed find(x)',
    lineRange: [11, 16],
    explanation:
      'If find(u) == find(v), u and v already have a path between them, so adding (u, v) closes a cycle (skipped by the Cycle Property). Path compression flattens trees so find() takes O(alpha(V)) ~ O(1).',
  },
];

function snapshotDsu(
  n: number,
  parent: number[],
  rank: number[],
  highlighted: Set<number>
): DsuRowSnapshot[] {
  // Compute current root without mutating path-compression array for display
  const getRootReadOnly = (x: number): number => {
    let cur = x;
    while (parent[cur] !== cur) cur = parent[cur];
    return cur;
  };

  return Array.from({ length: n }, (_, v) => ({
    vertex: v,
    parent: parent[v],
    rank: rank[v],
    root: getRootReadOnly(v),
    isHighlighted: highlighted.has(v),
  }));
}

function buildEdgeVisualMap(
  allEdges: GraphEdgeSpec[],
  statusById: Record<string, KruskalEdgeStatus>
): Record<string, EdgeVisualState> {
  const out: Record<string, EdgeVisualState> = {};
  for (const edge of allEdges) {
    const st = statusById[edge.id] ?? 'pending';
    if (st === 'in_mst') out[edge.id] = 'mst';
    else if (st === 'cycle') out[edge.id] = 'rejected';
    else if (st === 'checking') out[edge.id] = 'active';
    else out[edge.id] = 'idle';
  }
  return out;
}

export function generateKruskalSteps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[]
): SimulationStep<KruskalState>[] {
  const steps: SimulationStep<KruskalState>[] = [];
  const n = nodes.length;
  const targetEdgeCount = Math.max(0, n - 1);

  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = Array.from({ length: n }, () => 0);

  const findWithCompression = (x: number): number => {
    if (parent[x] !== x) {
      parent[x] = findWithCompression(parent[x]);
    }
    return parent[x];
  };

  const unionByRank = (rx: number, ry: number) => {
    if (rx === ry) return;
    if (rank[rx] < rank[ry]) {
      parent[rx] = ry;
    } else if (rank[rx] > rank[ry]) {
      parent[ry] = rx;
    } else {
      parent[ry] = rx;
      rank[rx] += 1;
    }
  };

  const unsortedCopy: KruskalSortedEdgeItem[] = edges.map((e) => ({
    id: e.id,
    u: e.u,
    v: e.v,
    weight: e.weight,
    status: 'pending',
  }));

  const statusById: Record<string, KruskalEdgeStatus> = {};
  for (const e of edges) statusById[e.id] = 'pending';

  const makeNodeStates = (
    activeSet: Set<number>,
    conflictSet: Set<number>,
    settledSet: Set<number>
  ): Record<number, SemanticState> => {
    const map: Record<number, SemanticState> = {};
    for (const node of nodes) {
      if (conflictSet.has(node.id)) map[node.id] = 'conflict';
      else if (activeSet.has(node.id)) map[node.id] = 'active';
      else if (settledSet.has(node.id)) map[node.id] = 'settled';
      else map[node.id] = 'idle';
    }
    return map;
  };

  // Step 0: Initialize DSU
  steps.push({
    stepIndex: 0,
    title: `Initialize ${n} Disjoint Sets`,
    explanation: `Create ${n} singleton DSU sets (parent[v] = v, rank[v] = 0). We need V - 1 = ${targetEdgeCount} safe edges for a spanning tree.`,
    activePseudocodeLines: [1, 2],
    state: {
      sortedEdges: unsortedCopy.map((e) => ({ ...e })),
      dsuRows: snapshotDsu(n, parent, rank, new Set()),
      totalWeight: 0,
      mstEdgeCount: 0,
      targetEdgeCount,
      lastCheckSummary: 'DSU initialized; edge list unsorted.',
      nodeStates: makeNodeStates(new Set(), new Set(), new Set()),
      edgeStates: buildEdgeVisualMap(edges, statusById),
    },
  });

  // Step 1: Sort edges ascending by weight
  const sorted = [...edges].sort((a, b) => {
    if (a.weight !== b.weight) return a.weight - b.weight;
    if (a.u !== b.u) return a.u - b.u;
    return a.v - b.v;
  });

  const makeSortedItems = (): KruskalSortedEdgeItem[] =>
    sorted.map((e) => ({
      id: e.id,
      u: e.u,
      v: e.v,
      weight: e.weight,
      status: statusById[e.id],
    }));

  steps.push({
    stepIndex: steps.length,
    title: `Sort All ${sorted.length} Edges by Ascending Weight`,
    explanation: `Order edges from lightest (${sorted[0]?.weight ?? 0}) to heaviest (${sorted[sorted.length - 1]?.weight ?? 0}) so Kruskal always tests the cheapest remaining cut edge first.`,
    activePseudocodeLines: [3, 4],
    state: {
      sortedEdges: makeSortedItems(),
      dsuRows: snapshotDsu(n, parent, rank, new Set()),
      totalWeight: 0,
      mstEdgeCount: 0,
      targetEdgeCount,
      lastCheckSummary: 'All edges sorted ascending by weight.',
      nodeStates: makeNodeStates(new Set(), new Set(), new Set()),
      edgeStates: buildEdgeVisualMap(edges, statusById),
    },
  });

  let totalWeight = 0;
  let mstEdgeCount = 0;
  const touchedInMst = new Set<number>();

  for (const edge of sorted) {
    if (mstEdgeCount >= targetEdgeCount) break;

    // Step A: Pop and run find(u), find(v)
    statusById[edge.id] = 'checking';
    const ru = findWithCompression(edge.u);
    const rv = findWithCompression(edge.v);
    const pairHighlight = new Set<number>([edge.u, edge.v, ru, rv]);

    steps.push({
      stepIndex: steps.length,
      title: `Check Edge (${edge.u}, ${edge.v}) with Weight ${edge.weight}`,
      explanation: `Pop lightest remaining edge (${edge.u}, ${edge.v}, w=${edge.weight}). Run find(${edge.u}) = ${ru} and find(${edge.v}) = ${rv}.`,
      activePseudocodeLines: [5, 6, 14, 15, 16],
      state: {
        sortedEdges: makeSortedItems(),
        dsuRows: snapshotDsu(n, parent, rank, pairHighlight),
        totalWeight,
        mstEdgeCount,
        targetEdgeCount,
        lastCheckSummary: `Testing (${edge.u}, ${edge.v}, w=${edge.weight}): find(${edge.u})=${ru}, find(${edge.v})=${rv}`,
        nodeStates: makeNodeStates(new Set([edge.u, edge.v]), new Set(), touchedInMst),
        edgeStates: buildEdgeVisualMap(edges, statusById),
      },
    });

    // Step B: Accept & Union OR Reject Cycle
    if (ru !== rv) {
      unionByRank(ru, rv);
      statusById[edge.id] = 'in_mst';
      totalWeight += edge.weight;
      mstEdgeCount += 1;
      touchedInMst.add(edge.u);
      touchedInMst.add(edge.v);

      steps.push({
        stepIndex: steps.length,
        title: `ACCEPT & UNION (${edge.u}, ${edge.v}, w=${edge.weight})`,
        explanation: `find(${edge.u})=${ru} != find(${edge.v})=${rv}, so (${edge.u}, ${edge.v}) bridges two disjoint components (Cut Property). Add to MST (weight ${totalWeight}) and union(${ru}, ${rv}).`,
        activePseudocodeLines: [7, 8, 9],
        state: {
          sortedEdges: makeSortedItems(),
          dsuRows: snapshotDsu(n, parent, rank, pairHighlight),
          totalWeight,
          mstEdgeCount,
          targetEdgeCount,
          lastCheckSummary: `ACCEPTED (${edge.u}, ${edge.v}, w=${edge.weight}) — union(${ru}, ${rv})`,
          nodeStates: makeNodeStates(new Set(), new Set(), touchedInMst),
          edgeStates: buildEdgeVisualMap(edges, statusById),
        },
      });

      if (mstEdgeCount === targetEdgeCount) {
        steps.push({
          stepIndex: steps.length,
          title: `MST Complete — Stopped Early at ${mstEdgeCount} Edges`,
          explanation: `Reached V - 1 = ${targetEdgeCount} MST edges with total minimum weight ${totalWeight}. Any remaining edges are skipped.`,
          activePseudocodeLines: [10, 12],
          state: {
            sortedEdges: makeSortedItems(),
            dsuRows: snapshotDsu(n, parent, rank, new Set()),
            totalWeight,
            mstEdgeCount,
            targetEdgeCount,
            lastCheckSummary: `Complete: ${mstEdgeCount}/${targetEdgeCount} edges selected, Total Weight = ${totalWeight}.`,
            nodeStates: makeNodeStates(
              new Set(),
              new Set(),
              new Set(nodes.map((nd) => nd.id))
            ),
            edgeStates: buildEdgeVisualMap(edges, statusById),
          },
        });
        break;
      }
    } else {
      statusById[edge.id] = 'cycle';
      steps.push({
        stepIndex: steps.length,
        title: `REJECT — CYCLE (${edge.u}, ${edge.v}, w=${edge.weight})`,
        explanation: `find(${edge.u}) == find(${edge.v}) == ${ru}: both vertices already belong to the same set, so adding (${edge.u}, ${edge.v}) would form a cycle (Cycle Property).`,
        activePseudocodeLines: [11],
        state: {
          sortedEdges: makeSortedItems(),
          dsuRows: snapshotDsu(n, parent, rank, pairHighlight),
          totalWeight,
          mstEdgeCount,
          targetEdgeCount,
          lastCheckSummary: `REJECTED (${edge.u}, ${edge.v}, w=${edge.weight}) — Cycle within component root ${ru}.`,
          nodeStates: makeNodeStates(
            new Set(),
            new Set([edge.u, edge.v]),
            touchedInMst
          ),
          edgeStates: buildEdgeVisualMap(edges, statusById),
        },
      });
    }
  }

  return steps;
}
