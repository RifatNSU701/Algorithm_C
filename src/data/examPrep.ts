import {
  ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED,
  ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
  getAdjListCppCode,
} from '@/algorithms/adjacencyList';
import { BELLMAN_FORD_CPP_CODE } from '@/algorithms/bellmanFord';
import { DIJKSTRA_CPP_CODE } from '@/algorithms/dijkstra';
import { KMP_CPP_CODE } from '@/algorithms/kmpMatching';
import { NAIVE_CPP_CODE } from '@/algorithms/naiveMatching';
import { N_QUEENS_CPP } from '@/algorithms/nQueens';
import {
  PERMUTATION_SWAP_CPP,
  PERMUTATION_USED_CPP,
} from '@/algorithms/permutation';
import { PRIMS_CPP_CODE } from '@/algorithms/prims';

export type DrillCategory = 'graphs' | 'backtracking' | 'strings';

export interface CodeDrillVariant {
  id: string;
  label: string;
  signature: string;
  codeLines: string[];
}

export interface CodeDrillEntry {
  topicId: string;
  number: number;
  title: string;
  route: string;
  category: DrillCategory;
  lectureTag: string;
  goal: string;
  dataStructures: string;
  timeComplexity: string;
  spaceComplexity: string;
  recallHints: string[];
  commonMistakes: string[];
  variants: CodeDrillVariant[];
}

export const CODE_DRILLS: CodeDrillEntry[] = [
  {
    topicId: 'adjacency-list',
    number: 1,
    title: 'Adjacency List (Representation & Traversal)',
    route: '/graphs/adjacency-list',
    category: 'graphs',
    lectureTag: 'L-14',
    goal: 'Store V vertices and E edges in O(V + E) space and iterate over each vertex u’s incident neighbors in O(deg(u)) time.',
    dataStructures:
      'vector<vector<int>> adj(n) (unweighted) or vector<vector<Edge>> adj(n) (weighted)',
    timeComplexity: 'O(V + E) build & traversal',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Read n (vertices) and m (edges); allocate adj of size n.',
      'For weighted graphs define struct Edge { int to, w; };.',
      'Push (v, w) to adj[u]; for undirected graphs also push (u, w) to adj[v].',
      'Loop u = 0..n-1 and range-for over adj[u] to visit all neighbors.',
    ],
    commonMistakes: [
      'Forgetting the second push_back(u) on undirected graphs.',
      'Using 1-based input indices without sizing adj(n + 1) or subtracting 1.',
      'Allocating an O(V^2) matrix on sparse graphs where V = 10^5.',
    ],
    variants: [
      {
        id: 'adj-weighted-undir',
        label: 'Weighted Undirected',
        signature: 'struct Edge { int to, w; }; vector<vector<Edge>> adj(n);',
        codeLines: ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
      },
      {
        id: 'adj-weighted-dir',
        label: 'Weighted Directed',
        signature: 'struct Edge { int to, w; }; vector<vector<Edge>> adj(n);',
        codeLines: getAdjListCppCode(true, true),
      },
      {
        id: 'adj-unweighted-undir',
        label: 'Unweighted Undirected',
        signature: 'vector<vector<int>> adj(n);',
        codeLines: ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED,
      },
      {
        id: 'adj-unweighted-dir',
        label: 'Unweighted Directed',
        signature: 'vector<vector<int>> adj(n);',
        codeLines: getAdjListCppCode(true, false),
      },
    ],
  },
  {
    topicId: 'prims',
    number: 2,
    title: "Prim's Algorithm (Minimum Spanning Tree)",
    route: '/graphs/prims',
    category: 'graphs',
    lectureTag: 'L-15',
    goal: 'Grow a single Minimum Spanning Tree from start by repeatedly settling the minimum-key unvisited vertex crossing the MST cut.',
    dataStructures:
      'priority_queue<Node> (min-heap), vector<int> key, parent, vector<bool> inMST',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Define struct Node { int v, w; bool operator<(const Node& o) const { return w > o.w; } };.',
      'Initialize key = INF, parent = -1, inMST = false; set key[start] = 0 and push {start, 0}.',
      'On pop: check if (inMST[u]) continue; to skip stale heap entries, then mark inMST[u] = true and add cur.w.',
      'For each neighbor e of u: if (!inMST[e.to] && e.w < key[e.to]), update key, parent, and push {e.to, e.w}.',
    ],
    commonMistakes: [
      'Writing `return w < o.w;` in operator< (produces a MAX-heap instead of a MIN-heap!).',
      'Omitting `if (inMST[u]) continue;`, which double-counts stale heap entries into totalWeight.',
      'Comparing `key[u] + e.w < key[e.to]` (Dijkstra) instead of single edge weight `e.w < key[e.to]` (Prim).',
    ],
    variants: [
      {
        id: 'prims-stl',
        label: 'C++ STL Min-Heap',
        signature:
          'struct Node { int v, w; bool operator<(const Node& o) const { return w > o.w; } };',
        codeLines: PRIMS_CPP_CODE,
      },
    ],
  },
  {
    topicId: 'dijkstra',
    number: 3,
    title: "Dijkstra's Algorithm (Single-Source Shortest Path)",
    route: '/graphs/dijkstra',
    category: 'graphs',
    lectureTag: 'L-16',
    goal: 'Compute shortest path distances from src to all vertices on graphs with non-negative edge weights.',
    dataStructures:
      'vector<vector<Edge>> adj, priority_queue<Node> (min-heap), vector<int> dist, parent',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Initialize dist[0..n-1] = INF (1e9), parent = -1; set dist[src] = 0 and push {src, 0}.',
      'Pop Node cur = pq.top(); pq.pop(); let u = cur.v.',
      'Skip stale entries immediately: if (cur.d > dist[u]) continue;.',
      'For each outgoing edge e: if (dist[u] + e.w < dist[e.to]), update dist, parent, and push {e.to, dist[e.to]}.',
    ],
    commonMistakes: [
      'Forgetting `if (cur.d > dist[u]) continue;`, causing redundant scanning of outdated heap pairs.',
      'Using INT_MAX as INF, which causes signed overflow on `dist[u] + e.w`.',
      'Running Dijkstra on negative-weight edges (greedy settling locks suboptimal distances).',
    ],
    variants: [
      {
        id: 'dijkstra-stl',
        label: 'C++ STL Min-Heap',
        signature:
          'struct Node { int v, d; bool operator<(const Node& o) const { return d > o.d; } };',
        codeLines: DIJKSTRA_CPP_CODE,
      },
    ],
  },
  {
    topicId: 'bellman-ford',
    number: 4,
    title: 'Bellman–Ford Algorithm (Negative Weights & Cycle Check)',
    route: '/graphs/bellman-ford',
    category: 'graphs',
    lectureTag: 'L-16',
    goal: 'Compute single-source shortest paths supporting negative edge weights and detect any reachable negative-weight cycle.',
    dataStructures:
      'struct Edge { int u, v, w; }, vector<Edge> edges, vector<int> dist, parent',
    timeComplexity: 'O(V · E)',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Initialize dist = INF (1e9), parent = -1, dist[src] = 0.',
      'Run outer pass loop from 1 to n - 1 (exactly V - 1 passes).',
      'Inside each pass, iterate every edge e: guard `dist[e.u] < INF` before relaxing `dist[e.u] + e.w < dist[e.v]`.',
      'Run one more Pass V over all edges: if any edge can still relax, flag hasNegCycle = true.',
    ],
    commonMistakes: [
      'Running `pass <= n` in the main loop or `pass < n - 1` (off-by-one: must be `n - 1` relaxation passes + 1 separate check pass).',
      'Omitting `dist[e.u] < INF`, allowing negative edges from unreachable vertices to relax `INF + w < INF`.',
      'Forgetting the V-th pass, missing negative-weight cycle detection.',
    ],
    variants: [
      {
        id: 'bellman-stl',
        label: 'C++ Edge-List Loop',
        signature: 'struct Edge { int u, v, w; }; vector<Edge> edges(m);',
        codeLines: BELLMAN_FORD_CPP_CODE,
      },
    ],
  },
  {
    topicId: 'permutation',
    number: 5,
    title: 'Permutation Generation (Backtracking)',
    route: '/backtracking/permutation',
    category: 'backtracking',
    lectureTag: 'Backtracking',
    goal: 'Generate all n! distinct orderings of an array or string by recursively fixing one position at a time and restoring state.',
    dataStructures:
      'string& s + recursion index idx (Swap) OR vector<bool>& used + string& cur (Used-Array)',
    timeComplexity: 'O(n · n!)',
    spaceComplexity: 'O(n) recursion stack',
    recallHints: [
      'Base case: if idx == s.size() (or cur.size() == s.size()), push result to out and return.',
      'Swap mode: loop i from idx to n - 1, swap(s[idx], s[i]), recurse(idx + 1), then swap back.',
      'Used mode: loop i from 0 to n - 1, skip if used[i], mark used[i] = true, push_back, recurse, pop_back, mark used[i] = false.',
    ],
    commonMistakes: [
      'Forgetting to undo `swap(s[idx], s[i])` or `used[i] = false; cur.pop_back();` on backtrack.',
      'In Swap mode, starting the loop at `i = 0` instead of `i = idx`.',
      'Passing `s` by value when you meant reference (or mutating without restoring).',
    ],
    variants: [
      {
        id: 'perm-swap',
        label: 'Swap-in-Place',
        signature: 'void permuteSwap(string& s, int idx, vector<string>& out)',
        codeLines: PERMUTATION_SWAP_CPP,
      },
      {
        id: 'perm-used',
        label: 'Used-Boolean-Array',
        signature:
          'void permuteUsed(const string& s, vector<bool>& used, string& cur, vector<string>& out)',
        codeLines: PERMUTATION_USED_CPP,
      },
    ],
  },
  {
    topicId: 'n-queens',
    number: 6,
    title: 'N-Queens Problem (Backtracking)',
    route: '/backtracking/n-queens',
    category: 'backtracking',
    lectureTag: 'Backtracking',
    goal: 'Place N queens on an N x N board (one per row) with O(1) column and diagonal conflict pruning.',
    dataStructures:
      'vector<int> board(n, -1), vector<bool> cols(n), d1(2n - 1), d2(2n - 1)',
    timeComplexity: 'O(N!)',
    spaceComplexity: 'O(N)',
    recallHints: [
      'Base case: if row == n, record board into sols and return.',
      'isSafe(row, col): check !cols[col] && !d1[row - col + n - 1] && !d2[row + col].',
      'If safe: set board[row] = col and mark cols, d1, d2 true, then call solve(row + 1).',
      'After returning: unmark cols, d1, d2 false and reset board[row] = -1 (backtrack).',
    ],
    commonMistakes: [
      'Indexing d1[row - col] directly without `+ (n - 1)` offset (negative array index out of bounds!).',
      'Sizing d1 or d2 to `n` instead of `2 * n - 1`.',
      'Forgetting to reset cols/d1/d2 back to false after the recursive call.',
    ],
    variants: [
      {
        id: 'nqueens-cpp',
        label: 'All Solutions (O(1) isSafe)',
        signature:
          'void solve(int row, int n, vector<int>& board, vector<bool>& cols, vector<bool>& d1, vector<bool>& d2, vector<vector<int>>& sols)',
        codeLines: N_QUEENS_CPP,
      },
    ],
  },
  {
    topicId: 'naive-matching',
    number: 7,
    title: 'Naive Pattern Matching',
    route: '/strings/naive',
    category: 'strings',
    lectureTag: 'Strings',
    goal: 'Find all occurrences of pattern P (length m) in text T (length n) by testing every shift s = 0 .. n - m.',
    dataStructures: 'const string& t, const string& p, vector<int> matches',
    timeComplexity: 'Best O(n) · Worst O((n - m + 1) · m)',
    spaceComplexity: 'O(1) auxiliary',
    recallHints: [
      'Compute n = t.size(), m = p.size(); loop s from 0 to n - m inclusive.',
      'Set j = 0; advance while (j < m && t[s + j] == p[j]) j++;.',
      'If j == m after the inner while loop, push s into matches.',
    ],
    commonMistakes: [
      'Writing `s < n - m` instead of `s <= n - m`, missing a match at the very end of T.',
      'Checking `t[s + j] == p[j]` before `j < m` in the while condition (out-of-bounds read on match).',
      'Forgetting edge case `m > n` (unsigned `size() - size()` underflows if you do not cast to `int`!).',
    ],
    variants: [
      {
        id: 'naive-cpp',
        label: 'C++ Sliding Shift',
        signature: 'vector<int> naiveMatch(const string& t, const string& p)',
        codeLines: NAIVE_CPP_CODE,
      },
    ],
  },
  {
    topicId: 'kmp',
    number: 8,
    title: 'KMP Pattern Matching (LPS + Scan)',
    route: '/strings/kmp',
    category: 'strings',
    lectureTag: 'Strings',
    goal: 'Find all occurrences of P in T in strict linear O(n + m) time without ever moving text pointer i backward.',
    dataStructures: 'vector<int> lps(m, 0), pointers len, i, j',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    recallHints: [
      'buildLPS: lps[0] = 0, len = 0, i = 1; while i < m, match sets lps[i++] = ++len.',
      'buildLPS mismatch: if len != 0 set len = lps[len - 1] (do NOT increment i); else lps[i++] = 0.',
      'kmpSearch: on t[i] == p[j], i++, j++; if j == m record i - j and set j = lps[j - 1].',
      'kmpSearch mismatch: if j != 0 set j = lps[j - 1] (keep i fixed); else i++.',
    ],
    commonMistakes: [
      'Setting `len = 0` instead of `len = lps[len - 1]` on mismatch inside buildLPS.',
      'Incrementing `i` during a fallback `j = lps[j - 1]` or `len = lps[len - 1]`.',
      'Setting `j = 0` instead of `j = lps[j - 1]` after a full match (misses overlapping occurrences).',
    ],
    variants: [
      {
        id: 'kmp-cpp',
        label: 'buildLPS + kmpSearch',
        signature:
          'vector<int> buildLPS(const string& p); vector<int> kmpSearch(const string& t, const string& p);',
        codeLines: KMP_CPP_CODE,
      },
    ],
  },
];

export interface CheatSheetRow {
  topicId: string;
  title: string;
  route: string;
  isCodeTopic: boolean;
  paradigm: string;
  timeComplexity: string;
  spaceComplexity: string;
  negWeightsOrCycles: string;
  keyExamTrap: string;
}

export const MASTER_CHEAT_SHEET_ROWS: CheatSheetRow[] = [
  {
    topicId: 'adjacency-list',
    title: 'Adjacency List',
    route: '/graphs/adjacency-list',
    isCodeTopic: true,
    paradigm: 'Graph Representation',
    timeComplexity: 'O(V + E) build/scan',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Stores any weights; directed or undirected',
    keyExamTrap: 'Undirected edges require pushing to BOTH adj[u] and adj[v].',
  },
  {
    topicId: 'kruskal',
    title: "Kruskal's Algorithm",
    route: '/graphs/kruskal',
    isCodeTopic: false,
    paradigm: 'Greedy + DSU (MST)',
    timeComplexity: 'O(E log E)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Handles negative weights; skips cycle edges via DSU',
    keyExamTrap: 'Never use visited[] for cycle checks — must use find(u) != find(v).',
  },
  {
    topicId: 'prims',
    title: "Prim's Algorithm",
    route: '/graphs/prims',
    isCodeTopic: true,
    paradigm: 'Greedy + Min-Heap (MST)',
    timeComplexity: 'O((V + E) log V) / O(V^2)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Handles negative weights (undirected); avoids cycles via inMST[]',
    keyExamTrap: 'Check `if (inMST[u]) continue;` and reverse `operator<` (`w > o.w`).',
  },
  {
    topicId: 'dijkstra',
    title: "Dijkstra's Algorithm",
    route: '/graphs/dijkstra',
    isCodeTopic: true,
    paradigm: 'Greedy + Min-Heap (SSSP)',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'FAILS on negative edges; handles positive cycles',
    keyExamTrap: 'Always include `if (cur.d > dist[u]) continue;` and use INF = 1e9.',
  },
  {
    topicId: 'bellman-ford',
    title: 'Bellman–Ford Algorithm',
    route: '/graphs/bellman-ford',
    isCodeTopic: true,
    paradigm: 'DP / Edge Relaxation (SSSP)',
    timeComplexity: 'O(V · E)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Handles negative weights; detects neg cycles on Pass V',
    keyExamTrap: 'Guard with `dist[e.u] < INF` and run V - 1 passes + Pass V check.',
  },
  {
    topicId: 'floyd-warshall',
    title: 'Floyd–Warshall Algorithm',
    route: '/graphs/floyd-warshall',
    isCodeTopic: false,
    paradigm: 'Dynamic Programming (APSP)',
    timeComplexity: 'O(V^3)',
    spaceComplexity: 'O(V^2)',
    negWeightsOrCycles: 'Handles negative weights; detects neg cycles via D[i][i] < 0',
    keyExamTrap: 'Intermediate vertex `k` MUST be the outermost loop (`k -> i -> j`).',
  },
  {
    topicId: 'permutation',
    title: 'Permutation Generation',
    route: '/backtracking/permutation',
    isCodeTopic: true,
    paradigm: 'Backtracking',
    timeComplexity: 'O(n · n!)',
    spaceComplexity: 'O(n)',
    negWeightsOrCycles: 'N/A (exhaustive n! tree)',
    keyExamTrap: 'Swap mode is NOT lexicographical; must undo swap/used[] on return.',
  },
  {
    topicId: 'n-queens',
    title: 'N-Queens Problem',
    route: '/backtracking/n-queens',
    isCodeTopic: true,
    paradigm: 'Backtracking',
    timeComplexity: 'O(N!)',
    spaceComplexity: 'O(N)',
    negWeightsOrCycles: 'N/A (prunes col & diagonals)',
    keyExamTrap: 'Shift main diagonal `row - col` by `+ (N - 1)` to avoid negative index.',
  },
  {
    topicId: 'graph-coloring',
    title: 'Graph Coloring / m-Coloring',
    route: '/backtracking/graph-coloring',
    isCodeTopic: false,
    paradigm: 'Backtracking',
    timeComplexity: 'O(m^V)',
    spaceComplexity: 'O(V)',
    negWeightsOrCycles: 'Needs m >= χ(G); odd cycles force χ >= 3',
    keyExamTrap: 'Reset `color[v] = 0` on backtrack; 2-coloring is O(V + E) BFS.',
  },
  {
    topicId: 'knapsack-bb',
    title: '0/1 Knapsack Branch & Bound',
    route: '/branch-and-bound/knapsack',
    isCodeTopic: false,
    paradigm: 'Branch & Bound (LCBB)',
    timeComplexity: 'Worst O(2^n)',
    spaceComplexity: 'O(2^n) / O(n) LIFO',
    negWeightsOrCycles: 'Positive weights; prunes W > Cap or UB <= bestProfit',
    keyExamTrap: 'MUST sort items descending by `v_i / w_i` before computing fractional UB.',
  },
  {
    topicId: 'naive-matching',
    title: 'Naive Pattern Matching',
    route: '/strings/naive',
    isCodeTopic: true,
    paradigm: 'Brute Force String Search',
    timeComplexity: 'Best O(n) · Worst O(n · m)',
    spaceComplexity: 'O(1)',
    negWeightsOrCycles: 'N/A',
    keyExamTrap: 'Outer loop is `s <= n - m` inclusive; worst case is T=A^n, P=A^(m-1)B.',
  },
  {
    topicId: 'kmp',
    title: 'KMP Pattern Matching',
    route: '/strings/kmp',
    isCodeTopic: true,
    paradigm: 'Prefix Automaton / Linear Search',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    negWeightsOrCycles: 'N/A (i never backtracks)',
    keyExamTrap: 'lps[0] = 0; on mismatch fall back via `lps[len - 1]` without advancing `i`.',
  },
  {
    topicId: 'complexity-classes',
    title: 'P / NP / NP-Hard / NP-Complete',
    route: '/complexity/classes',
    isCodeTopic: false,
    paradigm: 'Complexity Theory',
    timeComplexity: 'P: O(n^k) solve · NP: O(n^k) verify',
    spaceComplexity: 'Poly-size certificates',
    negWeightsOrCycles: 'Halting Problem ∈ NP-Hard \\ NP',
    keyExamTrap: 'NP != "Not Polynomial"; reduce known NPC Y <=_p X (NOT X <=_p Y).',
  },
  {
    topicId: 'three-sat',
    title: '3-SAT Problem & State-Space Tree',
    route: '/complexity/three-sat',
    isCodeTopic: false,
    paradigm: 'NP-Complete / Backtracking',
    timeComplexity: 'Search O(2^n · m) · Verify O(m)',
    spaceComplexity: 'O(n)',
    negWeightsOrCycles: 'Prunes subtree if any clause becomes all-False',
    keyExamTrap: '2-SAT and 3-DNF are in P; 3-CNF (3-SAT) is NP-Complete.',
  },
];

export interface QuizQuestion {
  id: string;
  topicTag: string;
  type: 'Multiple Choice' | 'Dry-Run Trace';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MIXED_PRACTICE_QUIZ: QuizQuestion[] = [
  {
    id: 'quiz-1',
    topicTag: 'Adjacency List (L-14)',
    type: 'Multiple Choice',
    question:
      'An undirected graph with V = 6 vertices and E = 8 edges (no self-loops) is stored in a `vector<vector<int>> adj(6)`. What is the sum of `adj[u].size()` across all u = 0..5?',
    options: ['6', '8', '14', '16'],
    correctIndex: 3,
    explanation:
      'By the Handshaking Lemma, each undirected edge (u, v) is pushed into both adj[u] and adj[v], so sum(deg(u)) = 2E = 2 * 8 = 16.',
  },
  {
    id: 'quiz-2',
    topicTag: "Kruskal's MST (L-15)",
    type: 'Dry-Run Trace',
    question:
      'Kruskal processes sorted edges (0,1,w=2), (2,3,w=3), (1,2,w=4), (0,2,w=5), (3,4,w=6) on 5 vertices {0..4}. Which edge is REJECTED as a cycle?',
    options: ['(1, 2, w=4)', '(0, 2, w=5)', '(3, 4, w=6)', 'None of them'],
    correctIndex: 1,
    explanation:
      'After accepting (0,1), (2,3), and (1,2), vertices {0,1,2,3} share one DSU component. Edge (0,2,w=5) has find(0) == find(2), so it forms a cycle and is rejected.',
  },
  {
    id: 'quiz-3',
    topicTag: "Prim's Algorithm (L-15)",
    type: 'Multiple Choice',
    question:
      'In C++ STL Prim’s algorithm using `priority_queue<Node>`, why must we write `return w > o.w;` inside `operator<` AND `if (inMST[u]) continue;` after `pq.pop()`?',
    options: [
      'To turn the default max-heap into a min-heap and discard stale heap entries pushed before key[u] settled',
      'To sort edges descending and detect negative cycles',
      'Because std::priority_queue requires strictly increasing weights',
      'To prevent integer overflow on key[u] + w',
    ],
    correctIndex: 0,
    explanation:
      'std::priority_queue is a max-heap by default (so `w > o.w` makes smaller w highest priority), and lacking decrease-key leaves older larger pairs in the heap until skipped via `inMST[u]`.',
  },
  {
    id: 'quiz-4',
    topicTag: "Dijkstra's Algorithm (L-16)",
    type: 'Dry-Run Trace',
    question:
      'On directed graph 0->1 (4), 0->2 (5), 2->1 (-2), 1->3 (1), what distance does greedy Dijkstra lock for vertex 3 (from source 0), vs the true shortest distance?',
    options: [
      'Dijkstra gets 4, true is 4',
      'Dijkstra gets 5, true is 4',
      'Dijkstra gets 3, true is 5',
      'Dijkstra gets 6, true is 4',
    ],
    correctIndex: 1,
    explanation:
      'Dijkstra pops vertex 1 (dist=4) before 2 (dist=5), locking dist[1]=4 and setting dist[3]=5. The true shortest path 0 -> 2 -> 1 -> 3 has cost 5 - 2 + 1 = 4.',
  },
  {
    id: 'quiz-5',
    topicTag: 'Bellman–Ford (L-16)',
    type: 'Multiple Choice',
    question:
      'In Bellman–Ford on a graph with V vertices and E edges, what happens if you forget `dist[e.u] < INF` when checking `dist[e.u] + e.w < dist[e.v]`?',
    options: [
      'Runtime improves from O(VE) to O(E log V)',
      'Unreachable negative edges relax `INF + w < INF`, corrupting distances and triggering false negative-cycle reports',
      'The algorithm produces a Minimum Spanning Tree instead',
      'Nothing changes because INF is always smaller than any path weight',
    ],
    correctIndex: 1,
    explanation:
      'If vertex u is unreachable (dist[u] = INF) and e.w < 0, `INF + e.w < INF` evaluates to true, propagating bogus finite values and false negative-cycle flags.',
  },
  {
    id: 'quiz-6',
    topicTag: 'Floyd–Warshall (L-17)',
    type: 'Multiple Choice',
    question:
      'How do you detect a negative-weight cycle after running Floyd–Warshall, and what MUST be the outermost loop variable?',
    options: [
      'Check if any D[i][j] < 0; outermost loop is i',
      'Check if any diagonal D[i][i] < 0; outermost loop is intermediate vertex k',
      'Check if D[0][V-1] == INF; outermost loop is j',
      'Run a V-th edge pass; loop order does not matter',
    ],
    correctIndex: 1,
    explanation:
      'Intermediate vertex k must be outermost so D^(k-1)[i][k] and D^(k-1)[k][j] are finalized before layer k. A negative closed walk through i lowers D[i][i] below 0.',
  },
  {
    id: 'quiz-7',
    topicTag: 'Shortest Path Comparison (L-17)',
    type: 'Multiple Choice',
    question:
      'You need All-Pairs Shortest Paths on a SPARSE directed graph (V = 1,000, E = 2,500) that has negative edge weights (no negative cycles). Which approach is asymptotically fastest?',
    options: [
      'Run Dijkstra V times directly',
      'Floyd–Warshall in O(V^3)',
      'Johnson’s Algorithm (1 Bellman–Ford + reweighting + V Dijkstras)',
      'Kruskal’s Algorithm',
    ],
    correctIndex: 2,
    explanation:
      'Dijkstra directly fails on negative weights, and Floyd–Warshall takes Theta(V^3) = 10^9 ops. Johnson’s Algorithm runs in O(VE + V(V+E) log V), which is dramatically faster on sparse graphs.',
  },
  {
    id: 'quiz-8',
    topicTag: 'Permutation Backtracking',
    type: 'Dry-Run Trace',
    question:
      'Which permutation is emitted 5th (immediately after ABC, ACB, BAC, BCA) by Swap-in-Place backtracking on "ABC" (starting `for i = idx..n-1`)?',
    options: ['CAB', 'CBA', 'ACB', 'BAC'],
    correctIndex: 0 + 1,
    explanation:
      'At idx=0, i=2 swaps s[0] and s[2] of "ABC" -> "CBA". Then idx=1, i=1 fixes B -> emits "CBA" 5th, before swapping(1,2) to emit "CAB" 6th!',
  },
  {
    id: 'quiz-9',
    topicTag: 'N-Queens Backtracking',
    type: 'Multiple Choice',
    question:
      'In O(1) `isSafe(row, col)` for N-Queens on an N x N board, what array size and index expression track main diagonals (top-left to bottom-right)?',
    options: [
      'Size N, index `(row + col) % N`',
      'Size 2N - 1, index `row - col + (N - 1)`',
      'Size N^2, index `row * col`',
      'Size 2N - 1, index `row + col`',
    ],
    correctIndex: 1,
    explanation:
      'Along a main diagonal (+1, +1), `row - col` is invariant in `[-(N-1), +(N-1)]`. Adding `N - 1` maps it cleanly to `[0, 2N - 2]` (size `2N - 1`).',
  },
  {
    id: 'quiz-10',
    topicTag: 'Graph Coloring',
    type: 'Dry-Run Trace',
    question:
      'Consider a graph with 5 vertices containing a 4-clique {0, 1, 2, 3} plus vertex 4 connected to {1, 3}. What is its chromatic number χ(G)?',
    options: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation:
      'The 4-clique {0,1,2,3} forces at least 4 distinct colors (χ >= 4). Vertex 4 only connects to two vertices {1, 3}, so it can reuse one of the remaining colors, giving χ(G) = 4.',
  },
  {
    id: 'quiz-11',
    topicTag: '0/1 Knapsack Branch & Bound',
    type: 'Dry-Run Trace',
    question:
      'Items sorted by v/w are I1(W=4, V=40), I2(W=7, V=42), I3(W=5, V=25), I4(W=3, V=12) with Capacity = 10. What is the fractional Upper Bound of the node after Taking I1 and Skipping I2 (W=4, P=40)?',
    options: ['65', '69', '76', '52'],
    correctIndex: 1,
    explanation:
      'Remaining capacity = 10 - 4 = 6. Take all of I3 (W=5, V=25 -> W=9, P=65), leaving capacity 1. Take 1/3 of I4 (ratio 12/3 = 4) -> UB = 40 + 25 + 1*4 = 69.',
  },
  {
    id: 'quiz-12',
    topicTag: 'Naive Pattern Matching',
    type: 'Dry-Run Trace',
    question:
      'How many total character comparisons does Naive Pattern Matching perform on T = "AAAAAAAAB" (n = 9) and P = "AAAB" (m = 4)?',
    options: ['9', '12', '24', '36'],
    correctIndex: 2,
    explanation:
      'There are n - m + 1 = 9 - 4 + 1 = 6 shifts (s = 0..5). Every shift matches 3 A’s and mismatches (or matches) on index 3, costing 4 comparisons per shift -> 6 * 4 = 24 comparisons.',
  },
  {
    id: 'quiz-13',
    topicTag: 'KMP Pattern Matching',
    type: 'Dry-Run Trace',
    question:
      'What is the LPS (Longest Proper Prefix Suffix) array for pattern P = "ABABCABAB"?',
    options: [
      '[0, 0, 1, 2, 0, 1, 2, 3, 4]',
      '[0, 1, 1, 2, 0, 1, 2, 3, 4]',
      '[0, 0, 1, 2, 3, 1, 2, 3, 4]',
      '[0, 0, 0, 1, 0, 1, 2, 3, 4]',
    ],
    correctIndex: 0,
    explanation:
      'lps[0..8]: A(0), B(0), A(1), B(2), C(0 - fallback len=lps[1]=0), A(1), B(2), A(3), B(4) -> [0, 0, 1, 2, 0, 1, 2, 3, 4].',
  },
  {
    id: 'quiz-14',
    topicTag: 'Complexity Classes',
    type: 'Multiple Choice',
    question:
      'To prove a decision problem X is NP-Complete, which two conditions MUST you prove?',
    options: [
      'X takes O(2^n) time AND reduces to 3-SAT (X <=_p 3-SAT)',
      'X ∈ NP (polynomial-time verifier) AND a known NP-Complete problem Y reduces to X (Y <=_p X)',
      'X is an optimization problem AND X != P',
      'X is undecidable AND every problem in P reduces to X',
    ],
    correctIndex: 1,
    explanation:
      'NP-Completeness requires (1) X ∈ NP and (2) X is NP-Hard, proved via polynomial reduction FROM a known NPC problem Y TO X (Y <=_p X).',
  },
  {
    id: 'quiz-15',
    topicTag: '3-SAT & Complexity',
    type: 'Multiple Choice',
    question:
      'Which statement accurately classifies 2-SAT, 3-SAT (3-CNF), 3-DNF Satisfiability, and the Halting Problem (assuming P != NP)?',
    options: [
      '2-SAT and 3-SAT are both NP-Complete; Halting Problem is NP-Complete',
      '2-SAT ∈ P, 3-DNF ∈ P, 3-SAT ∈ NP-Complete, Halting Problem ∈ NP-Hard \\ NP',
      '3-DNF is NP-Complete while 3-SAT ∈ P',
      'All four belong to NP',
    ],
    correctIndex: 1,
    explanation:
      '2-SAT is linear-time solvable via implication SCCs (in P), 3-DNF is in P (check any non-contradictory term), 3-SAT is NP-Complete (Cook–Levin), and Halting is undecidable so NP-Hard \\ NP.',
  },
];
