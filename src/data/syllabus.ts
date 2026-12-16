import type { SyllabusModule, SyllabusTopic } from '@/types/syllabus';

export const SYLLABUS_MODULES: SyllabusModule[] = [
  {
    id: 'module-1',
    title: 'Module 1: Graphs — Representation & MST',
    shortTitle: 'Graphs: Representation & MST',
    lectureRange: 'L-14, L-15',
    description:
      'Graph memory representation via adjacency lists, Minimum Spanning Tree cut/cycle properties, and greedy MST algorithms.',
    topics: [
      {
        id: 'adjacency-list',
        title: 'Adjacency List',
        route: '/graphs/adjacency-list',
        moduleId: 'module-1',
        lectureTag: 'L-14',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Represent directed, undirected, and weighted graphs cleanly in O(V + E) memory using STL vectors.',
        complexityHint: 'Space O(V + E)',
      },
      {
        id: 'kruskal',
        title: "MST Properties & Kruskal's Algorithm",
        route: '/graphs/kruskal',
        moduleId: 'module-1',
        lectureTag: 'L-15',
        examBadge: 'Theory + Simulation',
        isCodeTopic: false,
        summary:
          'Safe-edge theorem, sorting edges by weight, and cycle rejection using Disjoint Set Union (Union-Find).',
        complexityHint: 'Time O(E log E)',
      },
      {
        id: 'prims',
        title: "Prim's Algorithm",
        route: '/graphs/prims',
        moduleId: 'module-1',
        lectureTag: 'L-15',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Grow a single MST tree greedily from a root vertex using a min-priority queue of candidate edges.',
        complexityHint: 'Time O((V + E) log V)',
      },
    ],
  },
  {
    id: 'module-2',
    title: 'Module 2: Graphs — Shortest Paths',
    shortTitle: 'Graphs: Shortest Paths',
    lectureRange: 'L-16, L-17',
    description:
      'Single-source and all-pairs shortest path algorithms, edge relaxation, negative weights, and negative cycle detection.',
    topics: [
      {
        id: 'dijkstra',
        title: "Dijkstra's Algorithm",
        route: '/graphs/dijkstra',
        moduleId: 'module-2',
        lectureTag: 'L-16',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Greedy single-source shortest paths for non-negative edge weights using min-heap edge relaxation.',
        complexityHint: 'Time O((V + E) log V)',
      },
      {
        id: 'bellman-ford',
        title: 'Bellman–Ford Algorithm',
        route: '/graphs/bellman-ford',
        moduleId: 'module-2',
        lectureTag: 'L-16',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Relax all edges V - 1 times to handle negative weights and run a V-th pass to detect negative cycles.',
        complexityHint: 'Time O(V · E)',
      },
      {
        id: 'floyd-warshall',
        title: 'Floyd–Warshall & Comparison',
        route: '/graphs/floyd-warshall',
        moduleId: 'module-2',
        lectureTag: 'L-17',
        examBadge: 'Theory + Simulation',
        isCodeTopic: false,
        summary:
          'Dynamic programming all-pairs shortest paths via intermediate vertices k and shortest-path algorithm trade-offs.',
        complexityHint: 'Time O(V^3)',
      },
    ],
  },
  {
    id: 'module-3',
    title: 'Module 3: Backtracking & Branch and Bound',
    shortTitle: 'Backtracking & Branch & Bound',
    lectureRange: 'Search & Pruning',
    description:
      'State-space tree exploration, feasibility pruning with backtracking, and bound-based pruning for optimization.',
    topics: [
      {
        id: 'permutation',
        title: 'Permutation Generation',
        route: '/backtracking/permutation',
        moduleId: 'module-3',
        lectureTag: 'Backtracking',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Generate all n! orderings systematically via recursion, swap or used-array tracking, and state restoration.',
        complexityHint: 'Time O(n · n!)',
      },
      {
        id: 'n-queens',
        title: 'N-Queens Problem',
        route: '/backtracking/n-queens',
        moduleId: 'module-3',
        lectureTag: 'Backtracking',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Place N queens on an N x N chessboard with column and diagonal conflict pruning.',
        complexityHint: 'Time O(N!)',
      },
      {
        id: 'graph-coloring',
        title: 'Graph Coloring / m-Coloring',
        route: '/backtracking/graph-coloring',
        moduleId: 'module-3',
        lectureTag: 'Backtracking',
        examBadge: 'Theory + Simulation',
        isCodeTopic: false,
        summary:
          'Assign at most m colors to vertices so no adjacent vertices share a color using backtracking.',
        complexityHint: 'Time O(m^V)',
      },
      {
        id: 'knapsack-bb',
        title: '0/1 Knapsack Branch & Bound',
        route: '/branch-and-bound/knapsack',
        moduleId: 'module-3',
        lectureTag: 'Branch & Bound',
        examBadge: 'Theory + Simulation',
        isCodeTopic: false,
        summary:
          'Explore item decisions with fractional upper-bound estimation to prune suboptimal branches.',
        complexityHint: 'Worst O(2^n)',
      },
    ],
  },
  {
    id: 'module-4',
    title: 'Module 4: String Matching & Complexity Classes',
    shortTitle: 'Strings & Complexity Classes',
    lectureRange: 'Strings & NP',
    description:
      'Exact pattern matching with naive and KMP LPS prefix tables, plus tractability classes and 3-SAT reductions.',
    topics: [
      {
        id: 'naive-matching',
        title: 'Naive Pattern Matching',
        route: '/strings/naive',
        moduleId: 'module-4',
        lectureTag: 'Strings',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Slide the pattern window one character at a time across text and compare left-to-right.',
        complexityHint: 'Worst O(n · m)',
      },
      {
        id: 'kmp',
        title: 'KMP Pattern Matching',
        route: '/strings/kmp',
        moduleId: 'module-4',
        lectureTag: 'Strings',
        examBadge: 'Code + Simulation',
        isCodeTopic: true,
        summary:
          'Precompute Longest Prefix Suffix (LPS) table to skip redundant comparisons in linear time.',
        complexityHint: 'Time O(n + m)',
      },
      {
        id: 'complexity-classes',
        title: 'P vs NP vs NP-Hard vs NP-Complete',
        route: '/complexity/classes',
        moduleId: 'module-4',
        lectureTag: 'Complexity',
        examBadge: 'Theory + Interactive',
        isCodeTopic: false,
        summary:
          'Decision problems, polynomial verification, polynomial-time reductions, and Cook–Levin classification.',
        complexityHint: 'Theory & Reductions',
      },
      {
        id: 'three-sat',
        title: '3-SAT Problem & State-Space Tree',
        route: '/complexity/three-sat',
        moduleId: 'module-4',
        lectureTag: 'Complexity',
        examBadge: 'Theory + Simulation',
        isCodeTopic: false,
        summary:
          'Evaluate 3-CNF Boolean clauses across a literal assignment state-space tree with clause pruning.',
        complexityHint: 'Worst O(2^n)',
      },
    ],
  },
  {
    id: 'exam-prep',
    title: 'Exam Prep',
    shortTitle: 'Exam Prep',
    lectureRange: 'Final Review',
    description:
      'Consolidated exam-ready C++ implementations, algorithm complexity comparisons, and quick self-check quizzes.',
    topics: [
      {
        id: 'code-drills',
        title: 'All 8 Required C++ Implementations',
        route: '/exam/code-drills',
        moduleId: 'exam-prep',
        lectureTag: 'Exam Drills',
        examBadge: 'Exam Prep',
        isCodeTopic: false,
        isExamPrep: true,
        summary:
          'Side-by-side reference and dry-run drills for all 8 required C++ algorithms on the CSE246 final.',
        complexityHint: '8 Core Programs',
      },
      {
        id: 'cheat-sheet',
        title: 'Complexity, Comparisons & Practice Quiz',
        route: '/exam/cheat-sheet',
        moduleId: 'exam-prep',
        lectureTag: 'Final Sheet',
        examBadge: 'Exam Prep',
        isCodeTopic: false,
        isExamPrep: true,
        summary:
          'High-yield comparison tables (MST, Shortest Paths, String Matching, Complexity) and timed practice quiz.',
        complexityHint: 'Master Summary',
      },
    ],
  },
];

export const ALL_SYLLABUS_TOPICS: SyllabusTopic[] = SYLLABUS_MODULES.flatMap(
  (module) => module.topics
);

export const MUST_CODE_TOPICS: SyllabusTopic[] = ALL_SYLLABUS_TOPICS.filter(
  (topic) => topic.isCodeTopic
);

export function getTopicByRoute(route: string): SyllabusTopic | undefined {
  return ALL_SYLLABUS_TOPICS.find((topic) => topic.route === route);
}

export function getModuleById(moduleId: SyllabusTopic['moduleId']): SyllabusModule | undefined {
  return SYLLABUS_MODULES.find((module) => module.id === moduleId);
}
