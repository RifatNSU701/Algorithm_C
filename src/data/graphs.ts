export interface GraphNodeSpec {
  id: number;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdgeSpec {
  id: string;
  u: number;
  v: number;
  weight: number;
}

export interface GraphPreset {
  id: string;
  name: string;
  description: string;
  nodes: GraphNodeSpec[];
  edges: GraphEdgeSpec[];
  hasNegativeEdge?: boolean;
  hasNegativeCycle?: boolean;
}

export const ADJ_LIST_PRESETS: GraphPreset[] = [
  {
    id: 'l14-sparse',
    name: 'Lecture L-14 Graph (5V, 6E)',
    description: 'Standard 5-vertex exam graph ideal for tracing adj[u] lists.',
    nodes: [
      { id: 0, label: '0', x: 110, y: 110 },
      { id: 1, label: '1', x: 310, y: 65 },
      { id: 2, label: '2', x: 520, y: 110 },
      { id: 3, label: '3', x: 185, y: 270 },
      { id: 4, label: '4', x: 445, y: 270 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 4 },
      { id: 'e1', u: 0, v: 3, weight: 2 },
      { id: 'e2', u: 1, v: 2, weight: 5 },
      { id: 'e3', u: 1, v: 4, weight: 3 },
      { id: 'e4', u: 3, v: 4, weight: 7 },
      { id: 'e5', u: 2, v: 4, weight: 1 },
    ],
  },
  {
    id: 'l14-dag',
    name: '6-Vertex Sparse Graph (6V, 7E)',
    description: 'Larger sparse graph contrasting O(V + E) vs O(V^2) matrix.',
    nodes: [
      { id: 0, label: '0', x: 95, y: 175 },
      { id: 1, label: '1', x: 225, y: 75 },
      { id: 2, label: '2', x: 225, y: 275 },
      { id: 3, label: '3', x: 410, y: 75 },
      { id: 4, label: '4', x: 410, y: 275 },
      { id: 5, label: '5', x: 545, y: 175 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 3 },
      { id: 'e1', u: 0, v: 2, weight: 6 },
      { id: 'e2', u: 1, v: 3, weight: 2 },
      { id: 'e3', u: 1, v: 2, weight: 4 },
      { id: 'e4', u: 2, v: 4, weight: 5 },
      { id: 'e5', u: 3, v: 5, weight: 8 },
      { id: 'e6', u: 4, v: 5, weight: 1 },
    ],
  },
];

export const MST_EXAM_PRESETS: GraphPreset[] = [
  {
    id: 'mst-clrs',
    name: 'CLRS-Style Exam Graph (7V, 11E)',
    description:
      'Classic 7-vertex weighted graph with cycle edges and heap key updates.',
    nodes: [
      { id: 0, label: '0', x: 90, y: 180 },
      { id: 1, label: '1', x: 215, y: 75 },
      { id: 2, label: '2', x: 215, y: 280 },
      { id: 3, label: '3', x: 350, y: 180 },
      { id: 4, label: '4', x: 475, y: 75 },
      { id: 5, label: '5', x: 475, y: 280 },
      { id: 6, label: '6', x: 565, y: 180 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 7 },
      { id: 'e1', u: 0, v: 2, weight: 5 },
      { id: 'e2', u: 1, v: 2, weight: 8 },
      { id: 'e3', u: 1, v: 3, weight: 9 },
      { id: 'e4', u: 1, v: 4, weight: 7 },
      { id: 'e5', u: 2, v: 3, weight: 15 },
      { id: 'e6', u: 2, v: 5, weight: 6 },
      { id: 'e7', u: 3, v: 4, weight: 5 },
      { id: 'e8', u: 3, v: 5, weight: 8 },
      { id: 'e9', u: 4, v: 6, weight: 9 },
      { id: 'e10', u: 5, v: 6, weight: 11 },
    ],
  },
  {
    id: 'mst-lecture',
    name: 'Compact Cycle-Heavy Graph (6V, 10E)',
    description:
      '6-vertex weighted graph highlighting DSU cycle rejection and stale priority-queue pops.',
    nodes: [
      { id: 0, label: '0', x: 110, y: 180 },
      { id: 1, label: '1', x: 245, y: 70 },
      { id: 2, label: '2', x: 245, y: 285 },
      { id: 3, label: '3', x: 415, y: 70 },
      { id: 4, label: '4', x: 415, y: 285 },
      { id: 5, label: '5', x: 540, y: 180 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 4 },
      { id: 'e1', u: 0, v: 2, weight: 3 },
      { id: 'e2', u: 1, v: 2, weight: 1 },
      { id: 'e3', u: 1, v: 3, weight: 2 },
      { id: 'e4', u: 2, v: 3, weight: 4 },
      { id: 'e5', u: 2, v: 4, weight: 5 },
      { id: 'e6', u: 3, v: 4, weight: 7 },
      { id: 'e7', u: 3, v: 5, weight: 6 },
      { id: 'e8', u: 4, v: 5, weight: 2 },
      { id: 'e9', u: 1, v: 4, weight: 8 },
    ],
  },
];

export const DIJKSTRA_PRESETS: GraphPreset[] = [
  {
    id: 'dijkstra-standard',
    name: 'Standard Exam Directed Graph (6V, 9E)',
    description:
      'Non-negative directed graph with multiple relaxations and path updates.',
    nodes: [
      { id: 0, label: '0', x: 90, y: 180 },
      { id: 1, label: '1', x: 230, y: 75 },
      { id: 2, label: '2', x: 230, y: 280 },
      { id: 3, label: '3', x: 400, y: 75 },
      { id: 4, label: '4', x: 400, y: 280 },
      { id: 5, label: '5', x: 550, y: 180 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 4 },
      { id: 'e1', u: 0, v: 2, weight: 2 },
      { id: 'e2', u: 2, v: 1, weight: 1 },
      { id: 'e3', u: 1, v: 3, weight: 5 },
      { id: 'e4', u: 2, v: 3, weight: 8 },
      { id: 'e5', u: 2, v: 4, weight: 10 },
      { id: 'e6', u: 3, v: 4, weight: 2 },
      { id: 'e7', u: 3, v: 5, weight: 6 },
      { id: 'e8', u: 4, v: 5, weight: 3 },
    ],
  },
  {
    id: 'dijkstra-stale',
    name: 'Dense / Multi-path Graph (Stale Heap Demo)',
    description:
      '5-vertex graph with competing paths that push outdated entries onto the min-heap.',
    nodes: [
      { id: 0, label: '0', x: 95, y: 180 },
      { id: 1, label: '1', x: 320, y: 65 },
      { id: 2, label: '2', x: 225, y: 285 },
      { id: 3, label: '3', x: 545, y: 180 },
      { id: 4, label: '4', x: 405, y: 285 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 10 },
      { id: 'e1', u: 0, v: 2, weight: 3 },
      { id: 'e2', u: 2, v: 1, weight: 4 },
      { id: 'e3', u: 2, v: 3, weight: 8 },
      { id: 'e4', u: 2, v: 4, weight: 2 },
      { id: 'e5', u: 4, v: 1, weight: 1 },
      { id: 'e6', u: 4, v: 3, weight: 9 },
      { id: 'e7', u: 1, v: 3, weight: 2 },
    ],
  },
  {
    id: 'dijkstra-negative',
    name: 'Watch Dijkstra Fail (Negative Edge)',
    description:
      '4-vertex counterexample where greedy vertex locking misses a shorter path via a negative edge.',
    hasNegativeEdge: true,
    nodes: [
      { id: 0, label: '0', x: 110, y: 180 },
      { id: 1, label: '1', x: 320, y: 80 },
      { id: 2, label: '2', x: 320, y: 280 },
      { id: 3, label: '3', x: 530, y: 180 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 4 },
      { id: 'e1', u: 0, v: 2, weight: 5 },
      { id: 'e2', u: 2, v: 1, weight: -2 },
      { id: 'e3', u: 1, v: 3, weight: 1 },
    ],
  },
];

export const BELLMAN_FORD_PRESETS: GraphPreset[] = [
  {
    id: 'bf-negative-valid',
    name: 'Negative Weights (No Negative Cycle)',
    description:
      'CLRS 5-vertex directed graph with negative edges; converges cleanly across V - 1 passes.',
    hasNegativeEdge: true,
    hasNegativeCycle: false,
    nodes: [
      { id: 0, label: '0', x: 95, y: 180 },
      { id: 1, label: '1', x: 270, y: 75 },
      { id: 2, label: '2', x: 270, y: 285 },
      { id: 3, label: '3', x: 495, y: 75 },
      { id: 4, label: '4', x: 495, y: 285 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 6 },
      { id: 'e1', u: 0, v: 2, weight: 7 },
      { id: 'e2', u: 1, v: 2, weight: 8 },
      { id: 'e3', u: 1, v: 3, weight: 5 },
      { id: 'e4', u: 1, v: 4, weight: -4 },
      { id: 'e5', u: 2, v: 3, weight: -3 },
      { id: 'e6', u: 2, v: 4, weight: 9 },
      { id: 'e7', u: 3, v: 1, weight: -2 },
      { id: 'e8', u: 4, v: 3, weight: 7 },
    ],
  },
  {
    id: 'bf-negative-cycle',
    name: 'Graph with Negative-Weight Cycle',
    description:
      '5-vertex graph containing cycle 1 -> 2 -> 3 -> 1 of net weight -3, caught on Pass V.',
    hasNegativeEdge: true,
    hasNegativeCycle: true,
    nodes: [
      { id: 0, label: '0', x: 90, y: 180 },
      { id: 1, label: '1', x: 255, y: 80 },
      { id: 2, label: '2', x: 255, y: 280 },
      { id: 3, label: '3', x: 430, y: 180 },
      { id: 4, label: '4', x: 560, y: 180 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 4 },
      { id: 'e1', u: 0, v: 2, weight: 5 },
      { id: 'e2', u: 1, v: 2, weight: -2 },
      { id: 'e3', u: 2, v: 3, weight: 3 },
      { id: 'e4', u: 3, v: 1, weight: -4 },
      { id: 'e5', u: 3, v: 4, weight: 2 },
      { id: 'e6', u: 2, v: 4, weight: 6 },
    ],
  },
];

export const FLOYD_WARSHALL_PRESETS: GraphPreset[] = [
  {
    id: 'fw-4v',
    name: '4-Vertex Directed Graph (Negative Edge)',
    description:
      '4-vertex graph with negative edge (1 -> 2, w=-2) and no negative cycles.',
    hasNegativeEdge: true,
    hasNegativeCycle: false,
    nodes: [
      { id: 0, label: '0', x: 170, y: 85 },
      { id: 1, label: '1', x: 470, y: 85 },
      { id: 2, label: '2', x: 470, y: 275 },
      { id: 3, label: '3', x: 170, y: 275 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 3 },
      { id: 'e1', u: 0, v: 3, weight: 7 },
      { id: 'e2', u: 1, v: 2, weight: -2 },
      { id: 'e3', u: 2, v: 0, weight: 5 },
      { id: 'e4', u: 2, v: 3, weight: 4 },
      { id: 'e5', u: 3, v: 0, weight: 2 },
    ],
  },
  {
    id: 'fw-5v',
    name: '5-Vertex All-Pairs Exam Graph',
    description:
      '5-vertex directed weighted graph with negative edges and multi-hop shortcuts.',
    hasNegativeEdge: true,
    hasNegativeCycle: false,
    nodes: [
      { id: 0, label: '0', x: 120, y: 110 },
      { id: 1, label: '1', x: 320, y: 60 },
      { id: 2, label: '2', x: 520, y: 110 },
      { id: 3, label: '3', x: 440, y: 280 },
      { id: 4, label: '4', x: 200, y: 280 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 3 },
      { id: 'e1', u: 0, v: 4, weight: -4 },
      { id: 'e2', u: 0, v: 2, weight: 8 },
      { id: 'e3', u: 1, v: 3, weight: 1 },
      { id: 'e4', u: 1, v: 4, weight: 7 },
      { id: 'e5', u: 2, v: 1, weight: 4 },
      { id: 'e6', u: 3, v: 0, weight: 2 },
      { id: 'e7', u: 3, v: 2, weight: -5 },
      { id: 'e8', u: 4, v: 3, weight: 6 },
    ],
  },
  {
    id: 'fw-neg-cycle',
    name: '4-Vertex Negative Cycle (Diagonal < 0)',
    description:
      'Contains cycle 1 -> 2 -> 3 -> 1 of net weight -2, turning D[i][i] < 0.',
    hasNegativeEdge: true,
    hasNegativeCycle: true,
    nodes: [
      { id: 0, label: '0', x: 145, y: 180 },
      { id: 1, label: '1', x: 315, y: 75 },
      { id: 2, label: '2', x: 505, y: 180 },
      { id: 3, label: '3', x: 315, y: 285 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 4 },
      { id: 'e1', u: 1, v: 2, weight: 2 },
      { id: 'e2', u: 2, v: 3, weight: -5 },
      { id: 'e3', u: 3, v: 1, weight: 1 },
    ],
  },
];

export const GRAPH_COLORING_PRESETS: GraphPreset[] = [
  {
    id: 'gc-triangle4',
    name: '4-Vertex Triangle Graph (χ = 3)',
    description:
      'Contains cycle 0-1-2 (triangle) plus vertex 3; fails for m = 2 colors and succeeds for m = 3.',
    nodes: [
      { id: 0, label: '0', x: 145, y: 95 },
      { id: 1, label: '1', x: 350, y: 95 },
      { id: 2, label: '2', x: 245, y: 265 },
      { id: 3, label: '3', x: 505, y: 180 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 1 },
      { id: 'e1', u: 1, v: 2, weight: 1 },
      { id: 'e2', u: 0, v: 2, weight: 1 },
      { id: 'e3', u: 1, v: 3, weight: 1 },
      { id: 'e4', u: 2, v: 3, weight: 1 },
    ],
  },
  {
    id: 'gc-k4-5v',
    name: '5-Vertex Exam Graph (χ = 4)',
    description:
      'Vertices {0, 1, 2, 3} form a 4-clique (K4) connected to vertex 4; requires at least m = 4 colors.',
    nodes: [
      { id: 0, label: '0', x: 130, y: 95 },
      { id: 1, label: '1', x: 345, y: 80 },
      { id: 2, label: '2', x: 130, y: 270 },
      { id: 3, label: '3', x: 345, y: 275 },
      { id: 4, label: '4', x: 525, y: 180 },
    ],
    edges: [
      { id: 'e0', u: 0, v: 1, weight: 1 },
      { id: 'e1', u: 0, v: 2, weight: 1 },
      { id: 'e2', u: 0, v: 3, weight: 1 },
      { id: 'e3', u: 1, v: 2, weight: 1 },
      { id: 'e4', u: 1, v: 3, weight: 1 },
      { id: 'e5', u: 2, v: 3, weight: 1 },
      { id: 'e6', u: 1, v: 4, weight: 1 },
      { id: 'e7', u: 3, v: 4, weight: 1 },
    ],
  },
];
