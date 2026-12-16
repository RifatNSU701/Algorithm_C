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
  'Algorithm FloydWarshall(n, weightMatrix W):',
  '  Start D = copy of W (D[i][i] = 0, no edge = INF)',
  '  For each intermediate vertex k from 0 to n - 1:',
  '    For each start vertex i from 0 to n - 1:',
  '      For each end vertex j from 0 to n - 1:',
  '        If both D[i][k] and D[k][j] are reachable (not INF):',
  '          D[i][j] = min(D[i][j], D[i][k] + D[k][j])',
  '  Check diagonal entries i from 0 to n - 1:',
  '    If D[i][i] < 0: report NEGATIVE_CYCLE',
  '  Return all-pairs shortest distance matrix D',
];

export const FLOYD_WARSHALL_PSEUDOCODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'fw-init',
    title: 'Initialize Base Matrix D^(-1)',
    lineRange: [1, 2],
    explanation:
      'Copy the direct edge weights into an n x n table D: diagonal entries D[i][i] start at 0, direct edges u -> v start at w(u, v), and missing edges start at INF.',
  },
  {
    id: 'fw-k',
    title: 'Try Each Intermediate Vertex k (Outermost Loop)',
    lineRange: [3, 5],
    explanation:
      'Layer k answers: "What is the shortest path from i to j using ONLY vertices {0..k} as stepping stones?" Every (i, j) pair tests routing i -> k -> j.',
    examTrap:
      'Intermediate vertex k MUST be the outermost loop (`k`, then `i`, then `j`)! Putting `i` or `j` outside uses unfinalized subpaths and gives wrong answers.',
  },
  {
    id: 'fw-relax',
    title: 'DP Transition Formula',
    lineRange: [6, 7],
    explanation:
      'Compare direct/previous cost D[i][j] against stepping through k (`D[i][k] + D[k][j]`), keeping whichever is smaller. Guard against INF + INF before adding.',
  },
  {
    id: 'fw-cycle',
    title: 'Detect Negative Cycle on the Diagonal',
    lineRange: [8, 10],
    explanation:
      'Normally the distance from i back to itself is 0. If D[i][i] ever drops below 0, there is a negative-weight closed walk passing through vertex i.',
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
              ? `Path ${i} -> ${k} -> ${j} costs ${d[i][k]} + ${d[k][j]} = ${viaK} < ${currentStr}. Update D[${i}][${j}] = ${viaK}.${i === j && viaK < 0 ? ' Negative diagonal detected!' : ''}`
              : `Path ${i} -> ${k} -> ${j} costs ${viaK} >= ${currentStr}; keep D[${i}][${j}] = ${currentStr}.`,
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
