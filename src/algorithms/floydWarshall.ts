import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type {
  CodeBlockExplanation,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export type FloydStepMode = 'cell' | 'layer';

export interface FloydWarshallState {
  layerLabel: string; // e.g., "D^(-1)" or "D^(0)"
  k: number | null;
  activeI: number | null;
  activeJ: number | null;
  matrix: Array<Array<number | null>>; // null = INF
  updatedCells: Array<{ i: number; j: number }>;
  negativeDiagonalIndices: number[];
  calculationDisplay: string | null;
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
}

export const FLOYD_WARSHALL_PSEUDOCODE: string[] = [
  'FloydWarshall(V, W):',
  '  D = copy of W  (D[i][i] = 0, no edge = INF)',
  '  for k = 0 to V - 1:',
  '    for i = 0 to V - 1:',
  '      for j = 0 to V - 1:',
  '        if D[i][k] != INF and D[k][j] != INF:',
  '          D[i][j] = min(D[i][j], D[i][k] + D[k][j])',
  '  for i = 0 to V - 1:',
  '    if D[i][i] < 0: return NEGATIVE_CYCLE',
  '  return D',
];

export const FLOYD_WARSHALL_PSEUDOCODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'fw-init',
    title: '1. Initialize Base Matrix D^(-1)',
    lineRange: [1, 2],
    explanation:
      'Build a V x V table D using direct edges only: set diagonal D[i][i] = 0 (cost to stay at yourself), set D[u][v] = edge weight if a direct road exists, and set INF everywhere else.',
  },
  {
    id: 'fw-k',
    title: '2. Unlock One Intermediate Vertex k at a Time',
    lineRange: [3, 5],
    explanation:
      'Layer k answers: "What is the shortest route from i to j if we are allowed to stop at vertices {0..k} along the way?" We check every pair (i, j) for each stepping-stone k.',
    examTrap:
      'Vertex `k` MUST be the outermost loop (`k`, then `i`, then `j`)! Swapping `k` inside uses unfinished subpaths and produces wrong answers.',
  },
  {
    id: 'fw-relax',
    title: '2b. DP Shortcut Check (Direct vs. Via k)',
    lineRange: [6, 7],
    explanation:
      'First make sure both halves (`i -> k` and `k -> j`) actually exist (`!= INF`). Then ask: is stopping at `k` (`D[i][k] + D[k][j]`) cheaper than the current best `D[i][j]`? Save whichever is smaller.',
  },
  {
    id: 'fw-cycle',
    title: '3. Check Diagonal for Negative Cycles & Return',
    lineRange: [8, 10],
    explanation:
      'Starting and ending at the same vertex `i` normally costs 0. If `D[i][i]` ever becomes negative (< 0), vertex `i` sits on a negative-weight cycle.',
  },
];

function cloneMatrix(m: number[][]): Array<Array<number | null>> {
  return m.map((row) => row.map((v) => (Number.isFinite(v) ? v : null)));
}

function getNegativeDiagonals(m: number[][]): number[] {
  const out: number[] = [];
  for (let i = 0; i < m.length; i++) {
    if (Number.isFinite(m[i][i]) && m[i][i] < 0) out.push(i);
  }
  return out;
}

export function generateFloydWarshallSteps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[],
  stepMode: FloydStepMode
): SimulationStep<FloydWarshallState>[] {
  const steps: SimulationStep<FloydWarshallState>[] = [];
  const n = nodes.length;
  const INF = Number.POSITIVE_INFINITY;

  const d: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : INF))
  );

  const edgeLookup = new Map<string, GraphEdgeSpec>();
  for (const e of edges) {
    d[e.u][e.v] = Math.min(d[e.u][e.v], e.weight);
    edgeLookup.set(`${e.u}->${e.v}`, e);
  }

  const makeVisuals = (opts: {
    k: number | null;
    i: number | null;
    j: number | null;
    relaxed: boolean;
    negDiags: number[];
    done?: boolean;
  }): {
    nodeStates: Record<number, SemanticState>;
    edgeStates: Record<string, EdgeVisualState>;
  } => {
    const negSet = new Set(opts.negDiags);
    const nodeStates: Record<number, SemanticState> = {};
    for (let v = 0; v < n; v++) {
      if (negSet.has(v)) nodeStates[v] = 'conflict';
      else if (opts.done) nodeStates[v] = 'settled';
      else if (opts.k === v) nodeStates[v] = 'active';
      else if (opts.i === v || opts.j === v) {
        nodeStates[v] = opts.relaxed ? 'settled' : 'frontier';
      } else nodeStates[v] = 'idle';
    }

    const edgeStates: Record<string, EdgeVisualState> = {};
    for (const e of edges) {
      edgeStates[e.id] = 'idle';
    }
    if (opts.k !== null && opts.i !== null && opts.j !== null) {
      const ik = edgeLookup.get(`${opts.i}->${opts.k}`);
      const kj = edgeLookup.get(`${opts.k}->${opts.j}`);
      const ij = edgeLookup.get(`${opts.i}->${opts.j}`);
      if (ik) edgeStates[ik.id] = 'active';
      if (kj) edgeStates[kj.id] = 'active';
      if (ij) edgeStates[ij.id] = opts.relaxed ? 'candidate' : 'idle';
    }

    return { nodeStates, edgeStates };
  };

  // Step 0: D^(-1)
  const initVis = makeVisuals({
    k: null,
    i: null,
    j: null,
    relaxed: false,
    negDiags: [],
  });

  steps.push({
    stepIndex: 0,
    title: 'Initialize Base Matrix D^(-1)',
    explanation: `Set D[i][i] = 0, direct edge weights D[u][v] = w(u, v), and INF for missing edges before allowing any intermediate vertices.`,
    activePseudocodeLines: [1, 2],
    state: {
      layerLabel: 'D^(-1)',
      k: null,
      activeI: null,
      activeJ: null,
      matrix: cloneMatrix(d),
      updatedCells: [],
      negativeDiagonalIndices: [],
      calculationDisplay: 'Base matrix D^(-1): direct edges only',
      nodeStates: initVis.nodeStates,
      edgeStates: initVis.edgeStates,
    },
  });

  for (let k = 0; k < n; k++) {
    const layerUpdated: Array<{ i: number; j: number }> = [];

    if (stepMode === 'cell') {
      const layerIntroVis = makeVisuals({
        k,
        i: null,
        j: null,
        relaxed: false,
        negDiags: getNegativeDiagonals(d),
      });
      steps.push({
        stepIndex: steps.length,
        title: `Begin Layer D^(${k}): Allow Intermediate Vertex k = ${k}`,
        explanation: `Test paths i -> ${k} -> j using row ${k} (paths from ${k}) and column ${k} (paths into ${k}).`,
        activePseudocodeLines: [3],
        state: {
          layerLabel: `D^(${k})`,
          k,
          activeI: null,
          activeJ: null,
          matrix: cloneMatrix(d),
          updatedCells: [],
          negativeDiagonalIndices: getNegativeDiagonals(d),
          calculationDisplay: `Allowing intermediate vertex k = ${k}`,
          nodeStates: layerIntroVis.nodeStates,
          edgeStates: layerIntroVis.edgeStates,
        },
      });
    }

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (!Number.isFinite(d[i][k]) || !Number.isFinite(d[k][j])) {
          continue;
        }
        // Skip trivial self-via-self when i === k || j === k unless checking negative diagonal
        if ((i === k || j === k) && i !== j) {
          continue;
        }

        const viaK = d[i][k] + d[k][j];
        const current = d[i][j];
        const currentStr = Number.isFinite(current) ? String(current) : '∞';
        const improved = viaK < current;

        if (improved) {
          d[i][j] = viaK;
          layerUpdated.push({ i, j });
        }

        if (stepMode === 'cell') {
          if (i === j && !improved) {
            continue;
          }
          const negDiags = getNegativeDiagonals(d);
          const vis = makeVisuals({
            k,
            i,
            j,
            relaxed: improved,
            negDiags,
          });
          const calc = `D[${i}][${j}] = min(${currentStr}, D[${i}][${k}] + D[${k}][${j}]) = min(${currentStr}, ${d[i][k]} + ${d[k][j]}) = ${improved ? viaK : currentStr}`;

          steps.push({
            stepIndex: steps.length,
            title: improved
              ? `D^(${k}): Update D[${i}][${j}] = ${viaK} (via k = ${k})`
              : `D^(${k}): Check D[${i}][${j}] = ${currentStr} (no update)`,
            explanation: improved
              ? `Detour ${i} -> ${k} -> ${j} costs ${d[i][k]} + ${d[k][j]} = ${viaK}, which beats ${currentStr}. Update D[${i}][${j}] = ${viaK}.${i === j && viaK < 0 ? ' Negative diagonal detected!' : ''}`
              : `No shorter path via ${k}: ${i} -> ${k} -> ${j} costs ${viaK}, which is not better than ${currentStr}, so keep ${currentStr}.`,
            activePseudocodeLines: improved ? [4, 5, 6, 7] : [4, 5, 6],
            state: {
              layerLabel: `D^(${k})`,
              k,
              activeI: i,
              activeJ: j,
              matrix: cloneMatrix(d),
              updatedCells: improved ? [{ i, j }] : [],
              negativeDiagonalIndices: negDiags,
              calculationDisplay: calc,
              nodeStates: vis.nodeStates,
              edgeStates: vis.edgeStates,
            },
          });
        }
      }
    }

    if (stepMode === 'layer') {
      const negDiags = getNegativeDiagonals(d);
      const vis = makeVisuals({
        k,
        i: null,
        j: null,
        relaxed: layerUpdated.length > 0,
        negDiags,
      });

      const updatedDesc =
        layerUpdated.length > 0
          ? layerUpdated.map((c) => `D[${c.i}][${c.j}]=${d[c.i][c.j]}`).join(', ')
          : 'No cells improved';

      steps.push({
        stepIndex: steps.length,
        title: `Completed Layer D^(${k}) — ${layerUpdated.length} cell(s) updated`,
        explanation:
          layerUpdated.length > 0
            ? `Using intermediate k = ${k} improved ${layerUpdated.length} pair(s): ${updatedDesc}.`
            : `Allowing intermediate k = ${k} produced no shorter paths.`,
        activePseudocodeLines: [3, 4, 5, 6, 7],
        state: {
          layerLabel: `D^(${k})`,
          k,
          activeI: null,
          activeJ: null,
          matrix: cloneMatrix(d),
          updatedCells: layerUpdated,
          negativeDiagonalIndices: negDiags,
          calculationDisplay: `Layer D^(${k}): ${updatedDesc}`,
          nodeStates: vis.nodeStates,
          edgeStates: vis.edgeStates,
        },
      });
    }
  }

  const finalNegDiags = getNegativeDiagonals(d);
  const hasNegCycle = finalNegDiags.length > 0;
  const finalVis = makeVisuals({
    k: null,
    i: null,
    j: null,
    relaxed: false,
    negDiags: finalNegDiags,
    done: !hasNegCycle,
  });

  steps.push({
    stepIndex: steps.length,
    title: hasNegCycle
      ? `Negative Cycle Detected (Diagonal D[i][i] < 0)`
      : `Floyd–Warshall Complete — All-Pairs Matrix D^(${n - 1})`,
    explanation: hasNegCycle
      ? `Diagonal entries ${finalNegDiags.map((v) => `D[${v}][${v}]=${d[v][v]}`).join(', ')} are negative, proving a negative-weight cycle exists.`
      : `All ${n} intermediate layers D^(0)..D^(${n - 1}) completed. All diagonal entries remain 0 (no negative cycles).`,
    activePseudocodeLines: hasNegCycle ? [8, 9] : [8, 10],
    state: {
      layerLabel: `D^(${n - 1})`,
      k: null,
      activeI: null,
      activeJ: null,
      matrix: cloneMatrix(d),
      updatedCells: [],
      negativeDiagonalIndices: finalNegDiags,
      calculationDisplay: hasNegCycle
        ? `Negative cycle at vertex index: ${finalNegDiags.join(', ')}`
        : 'All diagonals D[i][i] >= 0 (No negative cycle)',
      nodeStates: finalVis.nodeStates,
      edgeStates: finalVis.edgeStates,
    },
  });

  return steps;
}
