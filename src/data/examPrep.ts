import {
  ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED,
  ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
  ADJ_LIST_PSEUDOCODE,
  getAdjListCodeExplanations,
  getAdjListCppCode,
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
  KMP_CODE_EXPLANATIONS,
  KMP_CPP_CODE,
  KMP_PSEUDOCODE,
} from '@/algorithms/kmpMatching';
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
  PERMUTATION_USED_CODE_EXPLANATIONS,
  PERMUTATION_USED_CPP,
  PERMUTATION_USED_PSEUDOCODE,
} from '@/algorithms/permutation';
import {
  PRIMS_CODE_EXPLANATIONS,
  PRIMS_CPP_CODE,
  PRIMS_PSEUDOCODE,
} from '@/algorithms/prims';
import type { CodeBlockExplanation, CppCodeLine } from '@/types/simulation';

export type DrillCategory = 'graphs' | 'backtracking' | 'strings';

export interface CodeDrillVariant {
  id: string;
  label: string;
  signature: string;
  codeLines: CppCodeLine[];
  pseudocodeLines: string[];
  codeExplanations: CodeBlockExplanation[];
}

export interface CodeDrillEntry {
  topicId: string;
  number: number;
  title: string;
  route: string;
  category: DrillCategory;
  lectureTag: string;
  goal: string;
  goldenTrap: string;
  summary3Steps: [string, string, string];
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
    goldenTrap: 'For undirected graphs, NEVER forget to add the edge in BOTH directions (`adj[u]` AND `adj[v]`), or half the graph becomes unreachable!',
    summary3Steps: [
      'Create `V` empty vectors (`adj(V)`)—one neighbor bucket for each vertex `0..V-1`.',
      'For each input edge `(u, v, w)`, push `{v, w}` to `adj[u]` (and push `{u, w}` to `adj[v]` if undirected).',
      'Loop `u = 0..V-1` and range-for over `adj[u]` to visit only actual neighbors.',
    ],
    dataStructures:
      'vector<vector<int>> adj(V) (unweighted) or vector<vector<pair<int, int>>> adj(V) (weighted)',
    timeComplexity: 'O(V + E) build & traversal',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Read V (vertices) and E (edges); allocate `adj` of size V.',
      'For weighted graphs, declare `vector<vector<pair<int, int>>> adj(V);` (same as Prim’s & Dijkstra!).',
      'Push `{v, w}` to `adj[u]`; for undirected graphs also push `{u, w}` to `adj[v]`.',
      'Loop `u = 0..V-1` and unpack `v = edge.first, w = edge.second`.',
    ],
    commonMistakes: [
      'Forgetting the mirror `adj[v].push_back({u, w});` on undirected graphs.',
      'Using 1-based input indices (1..V) without sizing `adj(V + 1)` or subtracting 1.',
      'Allocating an O(V^2) matrix on sparse graphs where V = 10^5.',
    ],
    variants: [
      {
        id: 'adj-weighted-undir',
        label: 'Weighted Undirected',
        signature: 'vector<vector<pair<int, int>>> adj(V);',
        codeLines: ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
        pseudocodeLines: ADJ_LIST_PSEUDOCODE,
        codeExplanations: getAdjListCodeExplanations(false, true),
      },
      {
        id: 'adj-weighted-dir',
        label: 'Weighted Directed',
        signature: 'vector<vector<pair<int, int>>> adj(V);',
        codeLines: getAdjListCppCode(true, true),
        pseudocodeLines: ADJ_LIST_PSEUDOCODE,
        codeExplanations: getAdjListCodeExplanations(true, true),
      },
      {
        id: 'adj-unweighted-undir',
        label: 'Unweighted Undirected',
        signature: 'vector<vector<int>> adj(V);',
        codeLines: ADJ_LIST_CPP_UNWEIGHTED_UNDIRECTED,
        pseudocodeLines: ADJ_LIST_PSEUDOCODE,
        codeExplanations: getAdjListCodeExplanations(false, false),
      },
      {
        id: 'adj-unweighted-dir',
        label: 'Unweighted Directed',
        signature: 'vector<vector<int>> adj(V);',
        codeLines: getAdjListCppCode(true, false),
        pseudocodeLines: ADJ_LIST_PSEUDOCODE,
        codeExplanations: getAdjListCodeExplanations(true, false),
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
    goldenTrap: 'Two bugs sink Prim’s code: (1) omitting `greater<pair<int, int>>` (turns min-heap into a MAX-heap!), and (2) forgetting `if (inMST[u]) continue;` to skip stale heap copies!',
    summary3Steps: [
      'Start with `key = INT_MAX`, `inMST = false`, set `key[s] = 0`, and push `{0, s}` into STL min-heap `pq`.',
      'Pop `{w, u}`; skip with `if (inMST[u]) continue;`, otherwise mark `inMST[u] = true` and add `w` to `totalWeight`.',
      'For each neighbor `(v, wt)` not in MST, if `wt < key[v]`, update `key[v]` & `parent[v]` and push `{wt, v}`.',
    ],
    dataStructures:
      'vector<vector<pair<int, int>>> adj(V), priority_queue<..., greater<pair<int, int>>>, key, parent, inMST',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Use `priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;` (stores `{weight, vertex}`).',
      'Initialize `key(V, INT_MAX)`, `parent(V, -1)`, `inMST(V, false)`; set `key[s] = 0` and push `{0, s}`.',
      'On pop: check `if (inMST[u]) continue;` to skip stale copies, then set `inMST[u] = true; totalWeight += w;`.',
      'For each `{v, wt}` in `adj[u]`: if `!inMST[v] && wt < key[v]`, update `key[v] = wt`, `parent[v] = u`, and push `{wt, v}`.',
    ],
    commonMistakes: [
      'Writing `priority_queue<pair<int, int>> pq;` without `greater<>` (creates a MAX-heap!), or pushing `{u, w}` instead of `{w, u}`.',
      'Omitting `if (inMST[u]) continue;`, which double-counts stale heap entries into `totalWeight`.',
      'Comparing `key[u] + wt < key[v]` (Dijkstra) instead of single edge weight `wt < key[v]` (Prim).',
    ],
    variants: [
      {
        id: 'prims-stl',
        label: 'C++ STL Min-Heap',
        signature:
          'priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;',
        codeLines: PRIMS_CPP_CODE,
        pseudocodeLines: PRIMS_PSEUDOCODE,
        codeExplanations: PRIMS_CODE_EXPLANATIONS,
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
    goldenTrap: 'Always include `if (d > dist[u]) continue;` after `pq.pop()`, guard `dist[u] != INT_MAX`, and NEVER run Dijkstra if any edge weight is negative!',
    summary3Steps: [
      'Initialize `dist(V, INT_MAX)`, set `dist[s] = 0`, and push `{0, s}` into STL min-heap `pq`.',
      'Pop `{d, u}` from `pq` and skip outdated copies immediately with `if (d > dist[u]) continue;`.',
      'For every outgoing edge `(v, w)` in `adj[u]`: if `dist[u] + w < dist[v]`, update `dist[v]` & `parent[v]` and push `{dist[v], v}`.',
    ],
    dataStructures:
      'vector<vector<pair<int, int>>> adj(V), priority_queue<..., greater<pair<int, int>>>, dist, parent',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Initialize `dist(V, INT_MAX)`, `parent(V, -1)`; set `dist[s] = 0` and push `{0, s}` into `pq`.',
      'Pop `d = pq.top().first, u = pq.top().second; pq.pop();`.',
      'Skip stale entries immediately: `if (d > dist[u]) continue;`.',
      'For each `{v, w}` in `adj[u]`: if `dist[u] != INT_MAX && dist[u] + w < dist[v]`, update `dist[v]`, `parent[v]`, and push `{dist[v], v}`.',
    ],
    commonMistakes: [
      'Forgetting `if (d > dist[u]) continue;`, causing redundant scanning of outdated heap pairs.',
      'Adding `INT_MAX + w` without checking `dist[u] != INT_MAX` (signed integer overflow!).',
      'Running Dijkstra on negative-weight edges (greedy settling locks suboptimal distances).',
    ],
    variants: [
      {
        id: 'dijkstra-stl',
        label: 'C++ STL Min-Heap',
        signature:
          'priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;',
        codeLines: DIJKSTRA_CPP_CODE,
        pseudocodeLines: DIJKSTRA_PSEUDOCODE,
        codeExplanations: DIJKSTRA_CODE_EXPLANATIONS,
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
    goldenTrap: 'Loop `pass = 1` to `V - 1` inclusive (NOT `V`), keep `dist[e.u] != INT_MAX` before relaxing, and run Pass `V` separately to catch negative cycles!',
    summary3Steps: [
      'Store all `E` directed edges in a flat `vector<Edge>` list and set `dist(V, INT_MAX)` with `dist[s] = 0`.',
      'Run `V - 1` outer passes relaxing every edge (guarded by `dist[e.u] != INT_MAX`).',
      'Run one extra Pass V over all edges: if any distance STILL drops, report a negative-weight cycle.',
    ],
    dataStructures:
      'struct Edge { int u, v, w; }, vector<Edge> edges(E), vector<int> dist, parent',
    timeComplexity: 'O(V · E)',
    spaceComplexity: 'O(V + E)',
    recallHints: [
      'Initialize `dist(V, INT_MAX)`, `parent(V, -1)`, `dist[s] = 0`.',
      'Run outer `pass` loop from `1` to `V - 1` (`for (int pass = 1; pass <= V - 1; pass++)`).',
      'Inside each pass, iterate every edge `e`: guard `dist[e.u] != INT_MAX` before relaxing `dist[e.u] + e.w < dist[e.v]`.',
      'Run one more Pass V over all edges: if any edge still shrinks, set `hasNegCycle = true`.',
    ],
    commonMistakes: [
      'Running `pass <= V` in the main loop or `pass < V - 1` (must be `V - 1` relaxation passes + 1 separate check pass).',
      'Omitting `dist[e.u] != INT_MAX`, allowing unreachable negative edges to overflow or produce false relaxations.',
      'Forgetting Pass V, missing negative-weight cycle detection.',
    ],
    variants: [
      {
        id: 'bellman-stl',
        label: 'C++ Edge-List Loop',
        signature: 'struct Edge { int u, v, w; }; vector<Edge> edges(E);',
        codeLines: BELLMAN_FORD_CPP_CODE,
        pseudocodeLines: BELLMAN_FORD_PSEUDOCODE,
        codeExplanations: BELLMAN_FORD_CODE_EXPLANATIONS,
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
    goldenTrap: 'In Swap-in-Place, ALWAYS loop `i` from `idx` (not `0`) AND run the second `swap(s[idx], s[i])` after recursion returns to undo your choice!',
    summary3Steps: [
      'Base case: when `idx == s.size()`, print the complete permutation `s` and return.',
      'Loop `i` from `idx` to `n - 1` and `swap(s[idx], s[i])` to lock character `i` into position `idx`.',
      'Recurse on `idx + 1`, then run `swap(s[idx], s[i])` again right after to undo the choice (backtrack).',
    ],
    dataStructures:
      'string& s + recursion index idx (Swap) OR vector<bool>& used + string& cur (Used-Array)',
    timeComplexity: 'O(n · n!)',
    spaceComplexity: 'O(n) recursion stack',
    recallHints: [
      'Base case: if idx == (int)s.size(), print s and return.',
      'Swap mode: loop i from idx to n - 1, swap(s[idx], s[i]), recurse(idx + 1), then swap back.',
      'Used mode: loop i from 0 to n - 1, skip if used[i], mark used[i] = true, push_back, recurse, pop_back, mark used[i] = false.',
    ],
    commonMistakes: [
      'Forgetting to undo `swap(s[idx], s[i])` or `used[i] = false; cur.pop_back();` on backtrack.',
      'In Swap mode, starting the loop at `i = 0` instead of `i = idx`.',
      'Passing `s` by value when trying to swap in place without restoring.',
    ],
    variants: [
      {
        id: 'perm-swap',
        label: 'Swap-in-Place',
        signature: 'void permute(string& s, int idx)',
        codeLines: PERMUTATION_SWAP_CPP,
        pseudocodeLines: PERMUTATION_SWAP_PSEUDOCODE,
        codeExplanations: PERMUTATION_SWAP_CODE_EXPLANATIONS,
      },
      {
        id: 'perm-used',
        label: 'Used-Boolean-Array',
        signature:
          'void permuteUsed(const string& s, vector<bool>& used, string& cur)',
        codeLines: PERMUTATION_USED_CPP,
        pseudocodeLines: PERMUTATION_USED_PSEUDOCODE,
        codeExplanations: PERMUTATION_USED_CODE_EXPLANATIONS,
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
    goal: 'Place N queens on an N x N board (one per row) checking column, upper-left diagonal, and upper-right diagonal.',
    goldenTrap: 'NEVER forget `board[row][col] = \'.\';` right after `solve(...)` returns—otherwise leftover queens block all remaining branches!',
    summary3Steps: [
      'Base case: if `row == n`, all `n` queens sit safely on the board—save `board` and return.',
      'For `col = 0..n-1`, call `isSafe(board, row, col, n)` to check straight up, upper-left, and upper-right diagonals.',
      'If safe: set `board[row][col] = \'Q\'`, call `solve(row + 1)`, and then reset `board[row][col] = \'.\'`.',
    ],
    dataStructures:
      'vector<string> board(n, string(n, \'.\')) with isSafe() (or O(1) cols/d1/d2 trackers)',
    timeComplexity: 'O(N!)',
    spaceComplexity: 'O(N^2) board / O(N) stack',
    recallHints: [
      'isSafe: scan straight up (col), upper-left (r--, c--), and upper-right (r--, c++).',
      'Base case: if (row == n), push board into sols and return.',
      'Try col = 0..n-1: if isSafe, set board[row][col] = \'Q\', call solve(row + 1).',
      'Backtrack right after returning: set board[row][col] = \'.\'.',
    ],
    commonMistakes: [
      'Forgetting `board[row][col] = \'.\';` on backtrack, leaving ghost queens behind.',
      'Stopping the upward diagonal loops too early or letting `c` go below `0` / `>= n`.',
      'Checking downward rows (`r > row`) needlessly—no queens exist below `row` yet!',
    ],
    variants: [
      {
        id: 'nqueens-cpp',
        label: 'Clear Board Grid (isSafe + solve)',
        signature:
          'bool isSafe(const vector<string>& board, int row, int col, int n); void solve(vector<string>& board, int row, int n, ...);',
        codeLines: N_QUEENS_CPP,
        pseudocodeLines: N_QUEENS_PSEUDOCODE,
        codeExplanations: N_QUEENS_CODE_EXPLANATIONS,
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
    goal: 'Find all occurrences of pattern (length m) in text (length n) by testing every starting index i = 0 .. n - m.',
    goldenTrap: 'Outer loop MUST be `i <= n - m` (inclusive!), with `.size()` cast to `(int)` so `n - m` never underflows when `m > n`!',
    summary3Steps: [
      'Cast text length `n` and pattern length `m` to signed `int` and loop outer start index `i` from `0` to `n - m`.',
      'Inner loop checks `text[i + j] != pattern[j]` from `j = 0..m-1` and `break`s immediately on mismatch.',
      'After the inner loop, if `j == m` (never broke), append `i` to `matches`.',
    ],
    dataStructures: 'const string& text, const string& pattern, vector<int> matches',
    timeComplexity: 'Best O(n) · Worst O((n - m + 1) · m)',
    spaceComplexity: 'O(1) auxiliary',
    recallHints: [
      'Compute int n = (int)text.size(), m = (int)pattern.size(); loop i = 0 .. n - m inclusive.',
      'Declare int j = 0 before inner loop: for (; j < m; j++) break if text[i + j] != pattern[j].',
      'If j == m right after inner loop, push_back(i) into matches.',
    ],
    commonMistakes: [
      'Writing `i < n - m` instead of `i <= n - m`, missing a match at the very end of text.',
      'Forgetting `(int)` cast on `.size()`: unsigned `n - m` underflows when `m > n`!',
      'Not keeping `j` declared outside the inner `for` loop when checking `if (j == m)`.',
    ],
    variants: [
      {
        id: 'naive-cpp',
        label: 'C++ Nested Loop',
        signature: 'vector<int> naiveSearch(const string& text, const string& pattern)',
        codeLines: NAIVE_CPP_CODE,
        pseudocodeLines: NAIVE_PSEUDOCODE,
        codeExplanations: NAIVE_CODE_EXPLANATIONS,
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
    goal: 'Find all occurrences of pattern in text in strict linear O(n + m) time without ever moving text pointer i backward.',
    goldenTrap: 'On mismatch inside `buildLPS`, NEVER reset `len = 0` blindly and NEVER advance `i++`—shrink `len = lps[len - 1]` and re-check the same `i`!',
    summary3Steps: [
      'Build `lps[]` in O(m): on match `len++, lps[i]=len, i++`; on mismatch with `len != 0`, fall back `len = lps[len - 1]` (keep `i`!).',
      'Scan text with `i` and pattern with `j`: on match `i++, j++`; when `j == m`, save match `i - j` and set `j = lps[j - 1]`.',
      'On mismatch during scan: if `j != 0` jump `j = lps[j - 1]` (`i` stays fixed); else just `i++`.',
    ],
    dataStructures: 'vector<int> lps(m, 0), pointers len, i, j',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    recallHints: [
      'buildLPS: lps[0] = 0, len = 0, i = 1; while i < m, match sets len++; lps[i] = len; i++;.',
      'buildLPS mismatch: if len != 0 set len = lps[len - 1] (do NOT increment i); else lps[i] = 0; i++;.',
      'kmpSearch: on text[i] == pattern[j], i++, j++; if j == m record i - j and set j = lps[j - 1].',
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
          'vector<int> buildLPS(const string& pattern); vector<int> kmpSearch(const string& text, const string& pattern);',
        codeLines: KMP_CPP_CODE,
        pseudocodeLines: KMP_PSEUDOCODE,
        codeExplanations: KMP_CODE_EXPLANATIONS,
      },
    ],
  },
];

import type { ModuleCategoryId } from '@/types/syllabus';

export interface CheatSheetRow {
  topicId: string;
  moduleId: ModuleCategoryId;
  title: string;
  route: string;
  isCodeTopic: boolean;
  oneLineIdea: string;
  paradigm: string;
  timeComplexity: string;
  spaceComplexity: string;
  negWeightsOrCycles: string;
  keyExamTrap: string;
}

export interface DecisionGuideRule {
  id: string;
  moduleId: ModuleCategoryId;
  whenYouNeed: string;
  pickAlgorithm: string;
  route: string;
  complexity: string;
  why: string;
}

export const DECISION_GUIDE_RULES: DecisionGuideRule[] = [
  {
    id: 'pick-adj',
    moduleId: 'module-1',
    whenYouNeed: 'Store a sparse graph in memory cleanly for BFS, DFS, Prim, or Dijkstra',
    pickAlgorithm: 'Adjacency List',
    route: '/graphs/adjacency-list',
    complexity: 'O(V + E) space',
    why: 'Avoids wasting O(V^2) empty grid space when edges E << V^2.',
  },
  {
    id: 'pick-mst',
    moduleId: 'module-1',
    whenYouNeed: 'Minimum cables / roads connecting ALL nodes together with zero cycles',
    pickAlgorithm: "Kruskal's or Prim's MST",
    route: '/graphs/kruskal',
    complexity: 'O(E log E) / O((V+E) log V)',
    why: 'Use Kruskal on edge lists or disconnected graphs; use Prim from a root with an adjacency list.',
  },
  {
    id: 'pick-dijkstra',
    moduleId: 'module-2',
    whenYouNeed: 'Shortest path from 1 source when ALL edge weights are non-negative (w >= 0)',
    pickAlgorithm: "Dijkstra's Algorithm",
    route: '/graphs/dijkstra',
    complexity: 'O((V + E) log V)',
    why: 'Fast greedy min-heap relaxation; locks closest node safely when no weights are negative.',
  },
  {
    id: 'pick-bf',
    moduleId: 'module-2',
    whenYouNeed: 'Shortest path with negative edge weights OR detecting a negative-weight cycle',
    pickAlgorithm: 'Bellman–Ford',
    route: '/graphs/bellman-ford',
    complexity: 'O(V · E)',
    why: 'Runs V - 1 full edge sweeps and catches negative cycles on Pass V.',
  },
  {
    id: 'pick-fw',
    moduleId: 'module-2',
    whenYouNeed: 'Shortest paths between EVERY pair (i, j) on a small or dense graph',
    pickAlgorithm: 'Floyd–Warshall',
    route: '/graphs/floyd-warshall',
    complexity: 'O(V^3)',
    why: 'Tests each stepping-stone k = 0..V-1 across a clean V x V DP table.',
  },
  {
    id: 'pick-backtrack',
    moduleId: 'module-3',
    whenYouNeed: 'ALL permutations, valid N-Queens boards, m-Colorings, or 3-SAT solutions',
    pickAlgorithm: 'Backtracking (DFS + Undo)',
    route: '/backtracking/n-queens',
    complexity: 'Pruned exponential tree',
    why: 'Tries valid choices, cuts conflict branches early, and undoes state cleanly upon returning.',
  },
  {
    id: 'pick-bb',
    moduleId: 'module-3',
    whenYouNeed: 'Maximum profit integer 0/1 Knapsack without dynamic programming table O(nW)',
    pickAlgorithm: 'Branch & Bound (Best-First)',
    route: '/branch-and-bound/knapsack',
    complexity: 'Worst O(2^n)',
    why: 'Prunes any branch whose fractional Upper Bound <= bestProfit found so far.',
  },
  {
    id: 'pick-kmp',
    moduleId: 'module-4',
    whenYouNeed: 'Find all exact pattern occurrences in O(n + m) without backing up text pointer i',
    pickAlgorithm: 'KMP Pattern Matching',
    route: '/strings/kmp',
    complexity: 'O(n + m)',
    why: 'Uses precomputed lps[] jump table to skip re-matching known prefix borders.',
  },
  {
    id: 'pick-npc',
    moduleId: 'module-4',
    whenYouNeed: 'Classify P vs NP vs NP-Complete vs NP-Hard or prove a problem is hard',
    pickAlgorithm: 'P / NP Classes & Reductions',
    route: '/complexity/classes',
    complexity: 'O(n^k) verify for NP',
    why: 'Show X ∈ NP (fast verifier) + reduce known NPC Y <=_p X (always left-to-right!).',
  },
];

export interface GoldenExamRule {
  number: number;
  topic: string;
  mistake: string;
  fix: string;
}

export const NIGHT_BEFORE_GOLDEN_RULES: GoldenExamRule[] = [
  {
    number: 1,
    topic: 'Adjacency List (Undirected)',
    mistake: 'Only pushing `adj[u].push_back({v, w})` and forgetting the reverse edge.',
    fix: 'Always add BOTH `adj[u].push_back({v, w});` AND `adj[v].push_back({u, w});` for undirected graphs.',
  },
  {
    number: 2,
    topic: 'Prim’s Min-Heap C++',
    mistake: 'Forgetting `greater<pair<int, int>>` (getting a max-heap), pushing `{vertex, weight}`, or omitting `if (inMST[u]) continue;`.',
    fix: 'Declare `priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;`, push `{w, v}` (weight FIRST), and skip stale copies.',
  },
  {
    number: 3,
    topic: 'Dijkstra’s Algorithm',
    mistake: 'Omitting `if (d > dist[u]) continue;`, overflowing `INT_MAX + w`, or trusting it on negative edges.',
    fix: 'Guard `dist[u] != INT_MAX`, skip stale copies with `d > dist[u]`, and NEVER use Dijkstra when negative weights exist.',
  },
  {
    number: 4,
    topic: 'Bellman–Ford',
    mistake: 'Running the wrong number of passes or relaxing edges from unreachable `INF` vertices.',
    fix: 'Run `V - 1` outer relaxation passes guarded by `dist[e.u] != INT_MAX`, plus ONE separate Pass `V` check for negative cycles.',
  },
  {
    number: 5,
    topic: 'Floyd–Warshall',
    mistake: 'Putting `i` or `j` as the outermost loop instead of intermediate vertex `k`.',
    fix: 'Always write loops in order `k -> i -> j`, and check diagonal `D[i][i] < 0` for negative cycles.',
  },
  {
    number: 6,
    topic: 'Backtracking Undo Step',
    mistake: 'Modifying `s`, `board`, `used[]`, or `color[]` before recursing and forgetting to restore it after.',
    fix: 'Every choice (`swap`, `\'Q\'`, `used[i]=true`, `color[v]=c`) MUST have a matching undo immediately after the recursive call.',
  },
  {
    number: 7,
    topic: '0/1 Knapsack Branch & Bound',
    mistake: 'Computing Upper Bounds before sorting items, or allowing fractional items in the final solution.',
    fix: 'Sort items descending by `v[i] / w[i]` FIRST; fractions belong ONLY inside `upperBound`, never in `bestProfit`.',
  },
  {
    number: 8,
    topic: 'KMP & Complexity (NP)',
    mistake: 'Resetting `len = 0` in KMP on mismatch, or writing "NP means Not Polynomial".',
    fix: 'In KMP fall back with `len = lps[len - 1]` (keep `i` fixed!). In NP-Complete proofs, show `X ∈ NP` (fast verifier) + reduce known NPC `Y <=_p X`.',
  },
];

export const MASTER_CHEAT_SHEET_ROWS: CheatSheetRow[] = [
  {
    topicId: 'adjacency-list',
    moduleId: 'module-1',
    title: 'Adjacency List',
    route: '/graphs/adjacency-list',
    isCodeTopic: true,
    oneLineIdea: 'Give every vertex its own small list of real neighbors instead of a V x V grid.',
    paradigm: 'Graph Representation',
    timeComplexity: 'O(V + E) build/scan',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Stores any weights; directed or undirected',
    keyExamTrap: 'Undirected edges require pushing to BOTH adj[u] and adj[v].',
  },
  {
    topicId: 'kruskal',
    moduleId: 'module-1',
    title: "Kruskal's Algorithm",
    route: '/graphs/kruskal',
    isCodeTopic: false,
    oneLineIdea: 'Sort all edges lightest-first and add each bridge whose endpoints sit in separate DSU groups.',
    paradigm: 'Greedy + DSU (MST)',
    timeComplexity: 'O(E log E)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Handles negative weights; skips cycle edges via DSU',
    keyExamTrap: 'Never use visited[] for cycle checks — must use find(u) != find(v).',
  },
  {
    topicId: 'prims',
    moduleId: 'module-1',
    title: "Prim's Algorithm",
    route: '/graphs/prims',
    isCodeTopic: true,
    oneLineIdea: 'Grow one MST tree from start s by repeatedly picking the cheapest wire reaching an outside node.',
    paradigm: 'Greedy + Min-Heap (MST)',
    timeComplexity: 'O((V + E) log V) / O(V^2)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Handles negative weights (undirected); avoids cycles via inMST[]',
    keyExamTrap: 'Check `if (inMST[u]) continue;`, use `greater<pair<int, int>>`, and push `{weight, vertex}`.',
  },
  {
    topicId: 'dijkstra',
    moduleId: 'module-2',
    title: "Dijkstra's Algorithm",
    route: '/graphs/dijkstra',
    isCodeTopic: true,
    oneLineIdea: 'Expand from source s via a min-heap, relaxing outgoing edges of the closest unfinished node.',
    paradigm: 'Greedy + Min-Heap (SSSP)',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'FAILS on negative edges; handles positive cycles',
    keyExamTrap: 'Always include `if (d > dist[u]) continue;` and check `dist[u] != INT_MAX`.',
  },
  {
    topicId: 'bellman-ford',
    moduleId: 'module-2',
    title: 'Bellman–Ford Algorithm',
    route: '/graphs/bellman-ford',
    isCodeTopic: true,
    oneLineIdea: 'Relax every edge in V - 1 full sweeps, then run Pass V to catch any negative-weight cycle.',
    paradigm: 'DP / Edge Relaxation (SSSP)',
    timeComplexity: 'O(V · E)',
    spaceComplexity: 'O(V + E)',
    negWeightsOrCycles: 'Handles negative weights; detects neg cycles on Pass V',
    keyExamTrap: 'Guard with `dist[e.u] != INT_MAX` and run V - 1 passes + Pass V check.',
  },
  {
    topicId: 'floyd-warshall',
    moduleId: 'module-2',
    title: 'Floyd–Warshall Algorithm',
    route: '/graphs/floyd-warshall',
    isCodeTopic: false,
    oneLineIdea: 'Update an n x n distance matrix layer-by-layer checking if detouring via node k beats direct cost.',
    paradigm: 'Dynamic Programming (APSP)',
    timeComplexity: 'O(V^3)',
    spaceComplexity: 'O(V^2)',
    negWeightsOrCycles: 'Handles negative weights; detects neg cycles via D[i][i] < 0',
    keyExamTrap: 'Intermediate vertex `k` MUST be the outermost loop (`k -> i -> j`).',
  },
  {
    topicId: 'permutation',
    moduleId: 'module-3',
    title: 'Permutation Generation',
    route: '/backtracking/permutation',
    isCodeTopic: true,
    oneLineIdea: 'Choose a letter for slot idx, recurse to idx + 1, then swap back to restore the parent string.',
    paradigm: 'Backtracking',
    timeComplexity: 'O(n · n!)',
    spaceComplexity: 'O(n)',
    negWeightsOrCycles: 'N/A (exhaustive n! tree)',
    keyExamTrap: 'Swap mode is NOT lexicographical; must undo swap/used[] on return.',
  },
  {
    topicId: 'n-queens',
    moduleId: 'module-3',
    title: 'N-Queens Problem',
    route: '/backtracking/n-queens',
    isCodeTopic: true,
    oneLineIdea: 'Place 1 queen per row from top to bottom, pruning unsafe columns/diagonals and removing on backtrack.',
    paradigm: 'Backtracking',
    timeComplexity: 'O(N!)',
    spaceComplexity: 'O(N^2) board / O(N) stack',
    negWeightsOrCycles: 'N/A (prunes col & diagonals)',
    keyExamTrap: 'Check col, upper-left & upper-right diagonals; reset `board[row][col] = \'.\'`.',
  },
  {
    topicId: 'graph-coloring',
    moduleId: 'module-3',
    title: 'Graph Coloring / m-Coloring',
    route: '/backtracking/graph-coloring',
    isCodeTopic: false,
    oneLineIdea: 'Try colors 1..m on each vertex, skipping any neighbor color and resetting to 0 on backtrack.',
    paradigm: 'Backtracking',
    timeComplexity: 'O(m^V)',
    spaceComplexity: 'O(V)',
    negWeightsOrCycles: 'Needs m >= χ(G); odd cycles force χ >= 3',
    keyExamTrap: 'Reset `color[v] = 0` on backtrack; 2-coloring is O(V + E) BFS.',
  },
  {
    topicId: 'knapsack-bb',
    moduleId: 'module-3',
    title: '0/1 Knapsack Branch & Bound',
    route: '/branch-and-bound/knapsack',
    isCodeTopic: false,
    oneLineIdea: 'Sort by v/w descending, branch Take vs Skip, and kill branches whose fractional UB <= bestProfit.',
    paradigm: 'Branch & Bound (LCBB)',
    timeComplexity: 'Worst O(2^n)',
    spaceComplexity: 'O(2^n) / O(n) LIFO',
    negWeightsOrCycles: 'Positive weights; prunes W > Cap or UB <= bestProfit',
    keyExamTrap: 'MUST sort items descending by `v_i / w_i` before computing fractional UB.',
  },
  {
    topicId: 'naive-matching',
    moduleId: 'module-4',
    title: 'Naive Pattern Matching',
    route: '/strings/naive',
    isCodeTopic: true,
    oneLineIdea: 'Slide pattern 1 step at a time across text i = 0..n-m and compare characters from j = 0.',
    paradigm: 'Brute Force String Search',
    timeComplexity: 'Best O(n) · Worst O(n · m)',
    spaceComplexity: 'O(1)',
    negWeightsOrCycles: 'N/A',
    keyExamTrap: 'Outer loop is `i <= n - m` inclusive; worst case is T=A^n, P=A^(m-1)B.',
  },
  {
    topicId: 'kmp',
    moduleId: 'module-4',
    title: 'KMP Pattern Matching',
    route: '/strings/kmp',
    isCodeTopic: true,
    oneLineIdea: 'Precompute LPS self-overlap table so text pointer i NEVER moves backward on mismatch.',
    paradigm: 'Prefix Automaton / Linear Search',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    negWeightsOrCycles: 'N/A (i never backtracks)',
    keyExamTrap: 'lps[0] = 0; on mismatch fall back via `lps[len - 1]` without advancing `i`.',
  },
  {
    topicId: 'complexity-classes',
    moduleId: 'module-4',
    title: 'P / NP / NP-Hard / NP-Complete',
    route: '/complexity/classes',
    isCodeTopic: false,
    oneLineIdea: 'P = fast to solve; NP = fast to verify; NPC = hardest YES/NO problems inside NP ∩ NP-Hard.',
    paradigm: 'Complexity Theory',
    timeComplexity: 'P: O(n^k) solve · NP: O(n^k) verify',
    spaceComplexity: 'Poly-size certificates',
    negWeightsOrCycles: 'Halting Problem ∈ NP-Hard \\ NP',
    keyExamTrap: 'NP != "Not Polynomial"; reduce known NPC Y <=_p X (NOT X <=_p Y).',
  },
  {
    topicId: 'three-sat',
    moduleId: 'module-4',
    title: '3-SAT Problem & State-Space Tree',
    route: '/complexity/three-sat',
    isCodeTopic: false,
    oneLineIdea: 'Branch T/F on variables x1..xn to satisfy every 3-literal OR-clause; prune if any turns all-False.',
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
      'In C++ STL Prim’s algorithm, why do we declare `priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;` with `{weight, vertex}`, AND check `if (inMST[u]) continue;` after `pq.pop()`?',
    options: [
      'To turn the default max-heap into a min-heap sorted by weight first, and discard stale copies pushed before key[u] settled',
      'To sort edges descending and detect negative cycles',
      'Because std::priority_queue requires strictly increasing weights',
      'To prevent integer overflow on key[u] + w',
    ],
    correctIndex: 0,
    explanation:
      'std::priority_queue is a max-heap by default (so `greater<pair<int, int>>` makes smaller `.first` weights highest priority), and lacking decrease-key leaves older larger pairs in the heap until skipped via `inMST[u]`.',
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
      'In Bellman–Ford on a graph with V vertices and E edges, what happens if you forget `dist[e.u] != INT_MAX` when checking `dist[e.u] + e.w < dist[e.v]`?',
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
    correctIndex: 1,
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
