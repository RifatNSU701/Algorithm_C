import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type { SemanticState, SimulationStep } from '@/types/simulation';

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
  'function KruskalMST(V, edges):',
  '  for v <- 0 to V - 1: parent[v] <- v; rank[v] <- 0',
  '  sort edges ascending by weight w',
  '  mst <- [], totalWeight <- 0',
  '  for each (u, v, w) in edges:',
  '    ru <- find(u); rv <- find(v)',
  '    if ru != rv:',
  '      mst.append((u, v, w)); totalWeight += w',
  '      unionByRank(ru, rv)',
  '      if |mst| == V - 1: break',
  '    else: reject (u, v, w)  // forms cycle',
  '  return mst, totalWeight',
  '',
  'function find(x):',
  '  if parent[x] != x: parent[x] <- find(parent[x])',
  '  return parent[x]',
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
