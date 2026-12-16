import type { TopicStudyData } from '@/types/study';

export const DIJKSTRA_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      "Dijkstra's algorithm finds the shortest path from one starting vertex to all other vertices, assuming no road ever has a negative cost.",
    keyIdea:
      'Think of GPS navigation from home: explore the closest unvisited intersection first. Because every road adds >= 0 minutes, no roundabout path through a farther intersection can beat the closest one already reached!',
    stepsOverview: [
      'Set dist[] = INT_MAX, parent[] = -1; set dist[src] = 0 and push {src, 0} into min-heap.',
      'Pop {u, d}; if d > dist[u], skip it immediately (stale outdated copy).',
      'For each outgoing edge (u -> v, w): if dist[u] + w < dist[v], update dist[v], set parent[v] = u, and push {v, dist[v]}.',
      'Trace parent[] backwards from any destination to reconstruct the shortest path.',
    ],
    pitfalls: [
      'Never use Dijkstra on graphs with negative edges — greedy locking assumes distances only grow along paths.',
      'Always include `if (d > dist[u]) continue;` after `pq.pop()`; omitting it turns stale entries into redundant O(E^2) work.',
      'When initializing `dist[]` to `INT_MAX`, always guard relaxation with `dist[u] != INT_MAX` before writing `dist[u] + e.w` so signed integers never overflow.',
    ],
  },
  complexity: {
    best: 'O((V + E) log V)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V) with min-heap',
    space: 'O(V + E)',
    keyConstraint: 'FAILS on negative edge weights! Requires all edge weights >= 0.',
    examRelevance: 'Top-priority Must-Code C++ STL program and classic "why negative edges break greedy" theory question.',
    notes:
      'Each edge relaxes at most once (up to E heap pushes of cost O(log V)) and each vertex settles once.',
  },
  dryRun: {
    title: 'Worked Trace: Standard Exam Graph (6V, 9E, Source = 0)',
    inputDescription:
      'Edges: (0->1,4), (0->2,2), (2->1,1), (1->3,5), (2->3,8), (2->4,10), (3->4,2), (3->5,6), (4->5,3).',
    columns: ['Pop (u, d)', 'dist[0..5]', 'Relaxations Performed', 'Min-Heap After Step'],
    rows: [
      ['Init', '[0, ∞, ∞, ∞, ∞, ∞]', 'dist[0] = 0', '(0, 0)'],
      ['Pop (0, 0)', '[0, 4, 2, ∞, ∞, ∞]', '0->1 (4), 0->2 (2)', '(2,2), (1,4)'],
      ['Pop (2, 2)', '[0, 3, 2, 10, 12, ∞]', '2->1 (3<4), 2->3 (10), 2->4 (12)', '(1,3), (1,4), (3,10), (4,12)'],
      ['Pop (1, 3)', '[0, 3, 2, 8, 12, ∞]', '1->3 (8<10)', '(1,4 stale), (3,8), (3,10), (4,12)'],
      ['Pop (1, 4)', '[0, 3, 2, 8, 12, ∞]', 'Skipped (4 > dist[1]=3)', '(3,8), (3,10), (4,12)'],
      ['Pop (3, 8)', '[0, 3, 2, 8, 10, 14]', '3->4 (10<12), 3->5 (14)', '(3,10), (4,10), (4,12), (5,14)'],
      ['Pop (4, 10)', '[0, 3, 2, 8, 10, 13]', '4->5 (13<14)', '(4,12), (5,13), (5,14)'],
      ['Pop (5, 13)', '[0, 3, 2, 8, 10, 13]', 'All remaining heap items stale', 'empty'],
    ],
    conclusion:
      'Final shortest distances from 0: [0, 3, 2, 8, 10, 13]. Shortest path to 5 is 0 -> 2 -> 1 -> 3 -> 4 -> 5 (weight 13).',
  },
  examQuestions: [
    {
      id: 'dijk-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Why does Dijkstra’s greedy choice fail when a graph contains negative edge weights (even with no negative cycles)?',
      hint: 'Think about what happens when a vertex u is popped and finalized before a longer-prefix negative edge reaches u.',
      solutionSteps: [
        'Dijkstra assumes that once vertex u is popped with minimum tentative distance d, any alternative path through another unsettled vertex w must have length >= dist[w] >= d.',
        'If a later path goes through w and takes a negative edge w -> u, total cost dist[w] + neg_w can become strictly less than d after u was already finalized.',
        'For example, with 0->1 (4), 0->2 (5), 2->1 (-2), Dijkstra pops 1 at cost 4 before discovering 0->2->1 costs 3.',
      ],
      finalAnswer:
        'Negative weights invalidate monotonicity (prefix length <= total length), breaking the greedy extract-min invariant.',
    },
    {
      id: 'dijk-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'In C++ STL Dijkstra, what does `if (d > dist[u]) continue;` do, and why is it preferred over `if (visited[u])`?',
      hint: 'Consider how multiple {v, d} pairs for the same vertex v accumulate in std::priority_queue.',
      solutionSteps: [
        'Because std::priority_queue lacks decrease-key, each successful relaxation pushes a new {v, newDist} pair while leaving older larger {v, oldDist} entries inside the heap.',
        'When the smallest entry {v, bestDist} pops first, dist[v] already equals bestDist. When an older entry {v, oldDist} pops later, d > dist[u] is true, so `continue;` skips scanning adj[u] again.',
        'For non-negative graphs, `d > dist[u]` is exact and avoids needing an extra `visited[]` array.',
      ],
      finalAnswer:
        'It skips outdated heap entries in O(1) without needing a decrease-key operation or separate visited array.',
    },
    {
      id: 'dijk-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'How can you modify Dijkstra’s algorithm so that among equal-weight shortest paths, it picks the path with the FEWEST edges?',
      hint: 'Track an edgesCount[v] array or compare pairs (dist[v], edges[v]).',
      solutionSteps: [
        'Maintain an integer array hops[n] initialized to INF (hops[src] = 0).',
        'Relax (u -> v, w) if (dist[u] + w < dist[v]) OR (dist[u] + w == dist[v] && hops[u] + 1 < hops[v]).',
        'Break ties in priority_queue first by smaller distance d, then by smaller hops.',
      ],
      finalAnswer:
        'Store (dist, hops) and break distance ties on fewer hops.',
    },
    {
      id: 'dijk-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'If all edge weights in a graph are strictly equal (e.g., all w = 5), how fast can you find shortest paths compared to Dijkstra’s O((V + E) log V)?',
      hint: 'Uniform weights behave just like unweighted hop count.',
      solutionSteps: [
        'With uniform positive weight c, every shortest path minimizes the number of edges k (distance = k * c).',
        'Standard Breadth-First Search (BFS) with a plain FIFO queue finds all shortest paths in O(V + E), removing the O(log V) heap factor.',
      ],
      finalAnswer:
        'Use BFS in O(V + E) time (and multiply hop count by c).',
    },
  ],
};

export const BELLMAN_FORD_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Bellman–Ford computes shortest paths from one source even when edges have negative weights, and detects any negative-weight cycle that makes shortest paths drop forever.',
    keyIdea:
      'Think of a road trip where certain toll booths actually pay you cash refunds (negative weights): you cannot greedily lock a city early like GPS! Instead, repeatedly relax ALL edges V - 1 times, then run Pass V to check if any loop keeps paying free money forever.',
    stepsOverview: [
      'Store all directed edges in a flat list; set dist[] = INT_MAX, parent[] = -1, and dist[src] = 0.',
      'Repeat V - 1 times: check every edge (u -> v, w) and relax if dist[u] != INT_MAX and dist[u] + w < dist[v].',
      'Run one extra Pass V over all edges: if any distance STILL decreases, report a Negative-Weight Cycle.',
    ],
    pitfalls: [
      'Always guard relaxations with `dist[u] < INF`! Otherwise `INF + (-5)` becomes less than `INF` and falsely relaxes unreachable vertices.',
      'Do NOT stop at Pass V - 1 without checking Pass V if the graph might contain negative cycles.',
      'An unreachable negative cycle (where dist[u] == INF) will NOT be flagged from `src` — only negative cycles reachable from `src` are detected.',
    ],
  },
  complexity: {
    best: 'O(V · E)',
    average: 'O(V · E)',
    worst: 'O(V · E)',
    space: 'O(V + E)',
    keyConstraint: 'Handles negative weights safely; catches reachable negative-weight cycles on Pass V.',
    examRelevance: 'Must-Code C++ edge-list loop and frequent pass-by-pass hand-trace table on finals.',
    notes:
      'The outer loop executes V - 1 times and each pass scans all E edges in O(E), giving Theta(V · E). Pass V adds O(E).',
  },
  dryRun: {
    title: 'Worked Trace: CLRS 5-Vertex Graph (Source = 0, No Negative Cycle)',
    inputDescription:
      'Edges: (0->1,6), (0->2,7), (1->2,8), (1->3,5), (1->4,-4), (2->3,-3), (2->4,9), (3->1,-2), (4->3,7).',
    columns: ['Pass', 'dist[0]', 'dist[1]', 'dist[2]', 'dist[3]', 'dist[4]', 'Notes'],
    rows: [
      ['Init', '0', '∞', '∞', '∞', '∞', 'Only source 0 is 0'],
      ['Pass 1', '0', '2', '7', '4', '2', '0->1(6), 0->2(7), 1->4(2), 2->3(4), 3->1(2)'],
      ['Pass 2', '0', '2', '7', '4', '-2', '1->4 updates dist[4] = 2 + (-4) = -2'],
      ['Pass 3', '0', '2', '7', '4', '-2', 'No changes (converged)'],
      ['Pass 4', '0', '2', '7', '4', '-2', 'No changes (V - 1 = 4 passes complete)'],
      ['Pass 5 (Check)', '0', '2', '7', '4', '-2', '0 edges relax -> No Negative Cycle'],
    ],
    conclusion:
      'Converges to dist = [0, 2, 7, 4, -2] with no negative cycle detected on Pass 5.',
  },
  examQuestions: [
    {
      id: 'bf-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Why does Bellman–Ford run for exactly V - 1 passes before the negative-cycle check?',
      hint: 'How many edges can a simple path (no repeated vertices) have in a V-vertex graph?',
      solutionSteps: [
        'If there are no negative-weight cycles, every shortest path can be chosen to be simple (visiting each vertex at most once).',
        'A simple path through at most V vertices contains at most V - 1 edges.',
        'By induction, after k passes of relaxing all edges, dist[v] is <= the weight of every path to v using at most k edges; thus V - 1 passes settle all simple shortest paths.',
      ],
      finalAnswer:
        'Every simple path has at most V - 1 edges, and Pass k settles paths of length <= k edges.',
    },
    {
      id: 'bf-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'What happens if you forget `dist[e.u] < INF` inside Bellman–Ford’s relaxation condition?',
      hint: 'Trace an unreachable negative edge (u -> v, w = -10) where dist[u] = INF and dist[v] = INF.',
      solutionSteps: [
        'Suppose vertex u is unreachable from src, so dist[u] = INF (1e9), and there is an edge (u -> v, -10) with dist[v] = INF.',
        'Without `dist[u] < INF`, `1e9 + (-10) < 1e9` evaluates to TRUE, turning dist[v] into `INF - 10` (a garbage large number rather than unreachable).',
        'Even worse, on Pass V, a negative edge between unreachable vertices would falsely trigger negative-cycle detection.',
      ],
      finalAnswer:
        'Unreachable vertices corrupt dist[] with INF - |w| values and can falsely trigger negative-cycle detection.',
    },
    {
      id: 'bf-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Suppose you add an early-exit optimization: if a pass performs zero relaxations, break early. Does this affect negative-cycle detection?',
      hint: 'If Pass k (k <= V - 1) makes zero changes, what would Pass V do?',
      solutionSteps: [
        'If an entire pass over all E edges produces zero distance decreases, then dist[u] + w >= dist[v] holds for EVERY edge.',
        'Therefore every subsequent pass (including Pass V) will also make zero changes, meaning NO reachable negative cycle exists.',
        'Early exit is 100% safe and often reduces runtime on sparse/DAG graphs without breaking cycle detection.',
      ],
      finalAnswer:
        'No — if any pass has 0 relaxations, Pass V also has 0 relaxations, so breaking early safely confirms no negative cycle.',
    },
    {
      id: 'bf-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'How can you detect ANY negative-weight cycle anywhere in a directed graph (even unreachable from vertex 0)?',
      hint: 'What initial dist[] values allow starting simultaneously from every vertex?',
      solutionSteps: [
        'Option 1: Add a super-source s with 0-weight directed edges (s -> v, 0) to every vertex v, then run Bellman–Ford from s.',
        'Option 2 (equivalent): Initialize dist[v] = 0 for ALL vertices v instead of INF, then run V passes.',
        'Any negative cycle anywhere in the graph will cause a relaxation on Pass V.',
      ],
      finalAnswer:
        'Initialize dist[v] = 0 for all v (equivalent to a 0-weight super-source) and run Bellman–Ford for V passes.',
    },
  ],
};

export const FLOYD_WARSHALL_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Floyd–Warshall builds an All-Pairs Shortest Path distance matrix between every pair of vertices (i, j) by testing one intermediate stepping stone k at a time.',
    keyIdea:
      'Picture an airline fare chart between every pair of cities: first allow direct flights only (D^(-1)), then check if flying via Airport 0 is cheaper (D^(0)), then allow layovers at Airport 1 (D^(1)), and so on up to Airport V - 1.',
    stepsOverview: [
      'Build V x V table D: diagonal D[i][i] = 0, direct edges D[u][v] = w(u, v), missing edges = INF.',
      'Loop k = 0..V-1 OUTSIDE, then i = 0..V-1, then j = 0..V-1.',
      'If D[i][k] < INF and D[k][j] < INF: set D[i][j] = min(D[i][j], D[i][k] + D[k][j]).',
      'Check diagonal D[i][i] < 0 at the end to detect any negative-weight cycle.',
    ],
    pitfalls: [
      'Loop order MUST be `k` outermost (`k -> i -> j`). Putting `i -> j -> k` produces wrong results because intermediate subpaths are not finalized yet!',
      'Always check `D[i][k] < INF && D[k][j] < INF` before adding so `INF + negative` never relaxes an invalid path.',
      'Floyd–Warshall takes Theta(V^3) even on sparse graphs; for large sparse graphs (e.g., V = 2000, E = 4000), V-times Dijkstra or Johnson’s algorithm is much faster.',
    ],
  },
  complexity: {
    best: 'O(V^3)',
    average: 'O(V^3)',
    worst: 'O(V^3)',
    space: 'O(V^2) DP matrix',
    keyConstraint: 'Handles negative edges cleanly; detects negative cycles via D[i][i] < 0 (too slow on huge sparse graphs).',
    examRelevance: 'High-yield D^(-1)..D^(k) matrix dry-run trace and Dijkstra vs. Bellman–Ford vs. Floyd–Warshall comparison.',
    notes:
      'Always performs V^3 loop iterations regardless of edge count E. Space is O(V^2) because D^(k) overwrites D^(k-1) in-place.',
  },
  dryRun: {
    title: 'Worked Trace: 4-Vertex Graph D^(-1) -> D^(3)',
    inputDescription:
      'Edges: 0->1 (3), 0->3 (7), 1->2 (-2), 2->0 (5), 2->3 (4), 3->0 (2).',
    columns: ['Layer k', 'Key Relaxations D[i][j] via k', 'Row 0 [0..3]', 'Diagonal D[i][i]'],
    rows: [
      ['Init D^(-1)', 'Direct edges only', '[0, 3, ∞, 7]', '[0, 0, 0, 0]'],
      ['k = 0', 'D[2][1]=8, D[2][3]=7->7, D[3][1]=5', '[0, 3, ∞, 7]', '[0, 0, 0, 0]'],
      ['k = 1', 'D[0][2] = 3 + (-2) = 1; D[3][2] = 5 + (-2) = 3', '[0, 3, 1, 7]', '[0, 0, 0, 0]'],
      ['k = 2', 'D[0][3] = min(7, 1+4) = 5; D[1][0] = -2+5 = 3; D[1][3] = 2', '[0, 3, 1, 5]', '[0, 0, 0, 0]'],
      ['k = 3', 'No shorter paths via 3 (3->0=2 gives 5+2=7 >= 0)', '[0, 3, 1, 5]', '[0, 0, 0, 0]'],
    ],
    conclusion:
      'Final D^(3) row 0 = [0, 3, 1, 5]. All diagonals remain 0 (no negative cycle).',
  },
  examQuestions: [
    {
      id: 'fw-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Why MUST `k` be the outermost loop in Floyd–Warshall (`for k ... for i ... for j`)?',
      hint: 'What does D[i][k] and D[k][j] represent when computing D^(k)[i][j]?',
      solutionSteps: [
        'The recurrence D^(k)[i][j] = min(D^(k-1)[i][j], D^(k-1)[i][k] + D^(k-1)[k][j]) relies on subproblems D^(k-1)[i][k] and D^(k-1)[k][j] having ALREADY finished all intermediates in {0..k-1}.',
        'Making `k` the outermost loop ensures layer k - 1 is completely computed for every pair before layer k begins.',
        'If `k` were innermost, D[i][k] might not yet reflect shortcuts through earlier vertices, missing multi-hop paths.',
      ],
      finalAnswer:
        'Layer k depends on all pairs from layer k - 1 already being finalized; placing k outside preserves optimal substructure order.',
    },
    {
      id: 'fw-q2',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'How does Floyd–Warshall detect a negative-weight cycle, and why can `D` be updated in-place without a 3D array?',
      hint: 'Check the diagonal entries D[i][i] and note what happens to row k and column k during layer k.',
      solutionSteps: [
        'Negative Cycle Detection: Initially D[i][i] = 0. If any closed walk through vertex i has negative total weight, a relaxation produces D[i][i] < 0.',
        'In-Place Correctness: During iteration k, D[i][k] and D[k][j] use k as an endpoint, so allowing k as an intermediate does not shorten them (unless a negative cycle already exists at k, where D[k][k] < 0). Thus overwriting D[i][j] in-place is safe.',
      ],
      finalAnswer:
        'Any D[i][i] < 0 detects a negative cycle; in-place updates work because row k and column k do not change before being read (absent negative cycles).',
    },
    {
      id: 'fw-q3',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Given V = 500 and E = 1,200 with negative edge weights (no negative cycles), compare Floyd–Warshall vs Johnson’s Algorithm.',
      hint: 'Compare O(V^3) against O(V · E + V · (V + E) log V).',
      solutionSteps: [
        'Floyd–Warshall runs in Theta(V^3) = 500^3 = 1.25 x 10^8 operations.',
        'Johnson’s Algorithm runs Bellman–Ford once in O(VE) ≈ 6 x 10^5, then V runs of Dijkstra in O(V(V+E) log V) ≈ 500 * 1700 * 9 ≈ 7.6 x 10^6 operations.',
        'For sparse graphs (E << V^2), Johnson’s algorithm is significantly faster than Floyd–Warshall while still supporting negative weights.',
      ],
      finalAnswer:
        'Johnson’s Algorithm O(V^2 log V + VE) beats Floyd–Warshall O(V^3) on sparse graphs with negative edges.',
    },
    {
      id: 'fw-q4',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Explain how to reconstruct the actual shortest path between i and j in Floyd–Warshall.',
      hint: 'Maintain a `next[i][j]` (or `parent[i][j]`) V x V matrix alongside D.',
      solutionSteps: [
        'Initialize `next[i][j] = j` whenever direct edge (i -> j) exists, and `-1` otherwise.',
        'Whenever `D[i][k] + D[k][j] < D[i][j]` triggers a relaxation, set `next[i][j] = next[i][k]`.',
        'To print the path from i to j, start at `cur = i` and repeatedly follow `cur = next[cur][j]` until `cur == j`.',
      ],
      finalAnswer:
        'Maintain a V x V `next[i][j]` matrix updated to `next[i][k]` upon relaxation.',
    },
  ],
};
