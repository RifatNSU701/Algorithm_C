import {
  ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
  ADJ_LIST_PSEUDOCODE,
  getAdjListCodeExplanations,
} from '@/algorithms/adjacencyList';
import {
  BELLMAN_FORD_CODE_EXPLANATIONS,
  BELLMAN_FORD_CPP_CODE,
  BELLMAN_FORD_PSEUDOCODE,
} from '@/algorithms/bellmanFord';
import {
  DIJKSTRA_CODE_EXPLANATIONS,
  DIJKSTRA_CPP_CODE,
  DIJKSTRA_PSEUDOCODE,
} from '@/algorithms/dijkstra';
import {
  FLOYD_WARSHALL_PSEUDOCODE,
  FLOYD_WARSHALL_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/floydWarshall';
import {
  GRAPH_COLORING_PSEUDOCODE,
  GRAPH_COLORING_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/graphColoring';
import {
  KMP_CODE_EXPLANATIONS,
  KMP_CPP_CODE,
  KMP_PSEUDOCODE,
} from '@/algorithms/kmpMatching';
import {
  KNAPSACK_BB_PSEUDOCODE,
  KNAPSACK_BB_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/knapsackBB';
import {
  KRUSKAL_PSEUDOCODE,
  KRUSKAL_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/kruskal';
import {
  NAIVE_CODE_EXPLANATIONS,
  NAIVE_CPP_CODE,
  NAIVE_PSEUDOCODE,
} from '@/algorithms/naiveMatching';
import {
  N_QUEENS_CODE_EXPLANATIONS,
  N_QUEENS_CPP,
  N_QUEENS_PSEUDOCODE,
} from '@/algorithms/nQueens';
import {
  PERMUTATION_SWAP_CODE_EXPLANATIONS,
  PERMUTATION_SWAP_CPP,
  PERMUTATION_SWAP_PSEUDOCODE,
} from '@/algorithms/permutation';
import {
  PRIMS_CODE_EXPLANATIONS,
  PRIMS_CPP_CODE,
  PRIMS_PSEUDOCODE,
} from '@/algorithms/prims';
import {
  THREE_SAT_PSEUDOCODE,
  THREE_SAT_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/threeSat';
import { toPlainCodeLines } from '@/lib/codeFormat';
import type { CodeBlockExplanation, CppCodeLine } from '@/types/simulation';
import type {
  CppBlockExplanation,
  PseudocodeBlockExplanation,
  TopicStudyData,
  ZeroKnowledgeTheory,
} from '@/types/study';

export interface ResolvedCodeGuide {
  shortPseudocode: string[];
  pseudocodeExplained: PseudocodeBlockExplanation[];
  cppCode?: string;
  cppCodeWithComments?: string;
  cppExplained: CppBlockExplanation[];
}

interface RawTopicCodeEntry {
  pseudocode: string[];
  pseudocodeBlocks?: CodeBlockExplanation[];
  cppLines?: CppCodeLine[];
  cppBlocks?: CodeBlockExplanation[];
}

const COMPLEXITY_CLASSES_PSEUDOCODE: string[] = [
  'Procedure VerifyNPCertificate(instance x, certificate y):',
  '  if size(y) is not polynomial in size(x): return NO',
  '  check every constraint of x against y in O(|x|^k) time',
  '  return YES if valid else NO',
  '',
  'Template ProveNPComplete(problem X):',
  '  1. Show X in NP: write a O(n^k) verifier Verify(x, y)',
  '  2. Pick a known NPC problem Y (e.g., 3-SAT or Clique)',
  '  3. Build polynomial map f(x) so x in Y <=> f(x) in X',
  '  4. Conclude X is NP-Complete (NP ∩ NP-Hard)',
];

const COMPLEXITY_CLASSES_BLOCKS: CodeBlockExplanation[] = [
  {
    id: 'cc-verify',
    title: 'Polynomial Verification (Class NP)',
    lineRange: [1, 4],
    explanation:
      'A problem belongs to NP if, given a candidate answer certificate y (like a truth assignment or node subset), a deterministic algorithm can check whether y works in polynomial O(n^k) time.',
  },
  {
    id: 'cc-npc-proof',
    title: 'Two-Step NP-Complete Exam Proof',
    lineRange: [6, 10],
    explanation:
      'Never stop after reducing only one way! Always write both steps on exams: Step 1 proves X is inside NP (fast verifier); Step 2 reduces FROM a known NPC problem Y TO X (Y <=_p X).',
    examTrap:
      'Reducing X <=_p Y (backwards arrow!) proves X is no harder than Y, NOT that X is NP-Hard!',
  },
];

const ROUTE_CODE_FALLBACKS: Record<string, RawTopicCodeEntry> = {
  '/graphs/adjacency-list': {
    pseudocode: ADJ_LIST_PSEUDOCODE,
    cppLines: ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
    cppBlocks: getAdjListCodeExplanations(false, true),
  },
  '/graphs/kruskal': {
    pseudocode: KRUSKAL_PSEUDOCODE,
    pseudocodeBlocks: KRUSKAL_PSEUDOCODE_EXPLANATIONS,
  },
  '/graphs/prims': {
    pseudocode: PRIMS_PSEUDOCODE,
    cppLines: PRIMS_CPP_CODE,
    cppBlocks: PRIMS_CODE_EXPLANATIONS,
  },
  '/graphs/dijkstra': {
    pseudocode: DIJKSTRA_PSEUDOCODE,
    cppLines: DIJKSTRA_CPP_CODE,
    cppBlocks: DIJKSTRA_CODE_EXPLANATIONS,
  },
  '/graphs/bellman-ford': {
    pseudocode: BELLMAN_FORD_PSEUDOCODE,
    cppLines: BELLMAN_FORD_CPP_CODE,
    cppBlocks: BELLMAN_FORD_CODE_EXPLANATIONS,
  },
  '/graphs/floyd-warshall': {
    pseudocode: FLOYD_WARSHALL_PSEUDOCODE,
    pseudocodeBlocks: FLOYD_WARSHALL_PSEUDOCODE_EXPLANATIONS,
  },
  '/backtracking/permutation': {
    pseudocode: PERMUTATION_SWAP_PSEUDOCODE,
    cppLines: PERMUTATION_SWAP_CPP,
    cppBlocks: PERMUTATION_SWAP_CODE_EXPLANATIONS,
  },
  '/backtracking/n-queens': {
    pseudocode: N_QUEENS_PSEUDOCODE,
    cppLines: N_QUEENS_CPP,
    cppBlocks: N_QUEENS_CODE_EXPLANATIONS,
  },
  '/backtracking/graph-coloring': {
    pseudocode: GRAPH_COLORING_PSEUDOCODE,
    pseudocodeBlocks: GRAPH_COLORING_PSEUDOCODE_EXPLANATIONS,
  },
  '/branch-and-bound/knapsack': {
    pseudocode: KNAPSACK_BB_PSEUDOCODE,
    pseudocodeBlocks: KNAPSACK_BB_PSEUDOCODE_EXPLANATIONS,
  },
  '/strings/naive': {
    pseudocode: NAIVE_PSEUDOCODE,
    cppLines: NAIVE_CPP_CODE,
    cppBlocks: NAIVE_CODE_EXPLANATIONS,
  },
  '/strings/kmp': {
    pseudocode: KMP_PSEUDOCODE,
    cppLines: KMP_CPP_CODE,
    cppBlocks: KMP_CODE_EXPLANATIONS,
  },
  '/complexity/classes': {
    pseudocode: COMPLEXITY_CLASSES_PSEUDOCODE,
    pseudocodeBlocks: COMPLEXITY_CLASSES_BLOCKS,
  },
  '/complexity/three-sat': {
    pseudocode: THREE_SAT_PSEUDOCODE,
    pseudocodeBlocks: THREE_SAT_PSEUDOCODE_EXPLANATIONS,
  },
};

function sliceRangeText(
  lines: ReadonlyArray<string | CppCodeLine>,
  range: [number, number]
): string {
  const start = Math.max(1, range[0]);
  const end = Math.min(lines.length, range[1]);
  if (start > end) return '';
  return toPlainCodeLines(lines.slice(start - 1, end), false).join('\n');
}

function adaptPseudocodeBlocks(
  pseudocode: string[],
  blocks?: CodeBlockExplanation[],
  stepsOverview?: string[]
): PseudocodeBlockExplanation[] {
  if (blocks && blocks.length > 0) {
    return blocks.map((blk) => ({
      lines: sliceRangeText(pseudocode, blk.lineRange),
      title: blk.title,
      explanation: blk.examTrap
        ? `${blk.explanation} Watch out: ${blk.examTrap}`
        : blk.explanation,
    }));
  }
  if (stepsOverview && stepsOverview.length > 0) {
    const chunkSize = Math.max(1, Math.ceil(pseudocode.length / stepsOverview.length));
    return stepsOverview.map((stepText, idx) => {
      const start = idx * chunkSize + 1;
      const end = Math.min(pseudocode.length, (idx + 1) * chunkSize);
      return {
        lines: sliceRangeText(pseudocode, [start, Math.max(start, end)]),
        title: `Step ${idx + 1}`,
        explanation: stepText,
      };
    });
  }
  return [];
}

function adaptCppBlocks(
  cppLines?: CppCodeLine[],
  blocks?: CodeBlockExplanation[]
): CppBlockExplanation[] {
  if (!cppLines || !blocks) return [];
  return blocks.map((blk) => ({
    lines: sliceRangeText(cppLines, blk.lineRange),
    title: blk.title,
    explanation: blk.explanation,
    examTip: blk.examTrap,
  }));
}

/**
 * Resolves the Zero-Knowledge Theory sections from rich `studyData.theory`
 * or gracefully adapts existing `intuition`, `complexity`, and `dryRun` fields.
 */
export function resolveTopicTheory(studyData: TopicStudyData): ZeroKnowledgeTheory {
  if (studyData.theory) return studyData.theory;

  const demoRows = studyData.dryRun.rows.slice(0, 5).map((row, idx) => ({
    step: String(row[0] ?? `Step ${idx + 1}`),
    action: row.slice(1, Math.max(2, row.length - 1)).map(String).join(' · '),
    stateAfter: String(row[row.length - 1] ?? ''),
  }));

  return {
    whatIsIt: studyData.intuition.summary,
    realLifeAnalogy: studyData.intuition.keyIdea,
    keyTerms: [
      {
        term: 'Time Complexity',
        meaning: studyData.complexity.worst,
      },
      {
        term: 'Space Used',
        meaning: studyData.complexity.space,
      },
      {
        term: 'Exam Priority',
        meaning: studyData.complexity.examRelevance ?? 'Core CSE246 concept & trace topic',
      },
    ],
    howItWorksSteps: studyData.intuition.stepsOverview.map((stepText, idx) => ({
      stepTitle: `Rule ${idx + 1}`,
      detail: stepText,
    })),
    workedDemo: {
      title: studyData.dryRun.title,
      inputSummary: studyData.dryRun.inputDescription,
      steps: demoRows,
      finalAnswer: studyData.dryRun.conclusion,
    },
    whyItWorksAndRules: studyData.intuition.pitfalls,
    whenToUseAndLimits: {
      bestFor: studyData.complexity.examRelevance ?? studyData.complexity.notes,
      avoidWhen: studyData.complexity.keyConstraint ?? studyData.complexity.average,
      timeComplexity: studyData.complexity.worst,
      spaceComplexity: studyData.complexity.space,
      complexityInWords: studyData.complexity.notes,
    },
  };
}

/**
 * Resolves Tab 3 Pseudocode & C++ explanations from `studyData` first,
 * falling back cleanly to the matching algorithm module until expanded.
 */
export function resolveTopicCodeGuide(
  route: string,
  studyData: TopicStudyData
): ResolvedCodeGuide {
  const fallback = ROUTE_CODE_FALLBACKS[route];

  const shortPseudocode =
    studyData.shortPseudocode ?? fallback?.pseudocode ?? [];
  const pseudocodeExplained =
    studyData.pseudocodeExplained ??
    adaptPseudocodeBlocks(
      shortPseudocode,
      fallback?.pseudocodeBlocks,
      studyData.intuition.stepsOverview
    );

  const cppCode =
    studyData.cppCode ??
    (fallback?.cppLines
      ? toPlainCodeLines(fallback.cppLines, false).join('\n')
      : undefined);

  const cppCodeWithComments =
    studyData.cppCodeWithComments ??
    (fallback?.cppLines
      ? toPlainCodeLines(fallback.cppLines, true).join('\n')
      : undefined);

  const cppExplained =
    studyData.cppExplained ??
    adaptCppBlocks(fallback?.cppLines, fallback?.cppBlocks);

  return {
    shortPseudocode,
    pseudocodeExplained,
    cppCode,
    cppCodeWithComments,
    cppExplained,
  };
}
