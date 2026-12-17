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
  toCppExplained,
  toPlainCodeLines,
  toPseudocodeExplained,
} from '@/lib/codeFormat';
import type { TopicStudyData } from '@/types/study';

export const DIJKSTRA_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      "Dijkstra's algorithm finds the shortest path from one starting vertex to all other vertices, assuming no road ever has a negative cost.",
    keyIdea:
      'Think of GPS navigation from home: always explore the closest unfinished intersection first. Because every extra road adds >= 0 cost, no longer detour can ever beat the closest vertex you just pulled off the heap!',
    stepsOverview: [
      'Set dist[] = INT_MAX, parent[] = -1; set dist[s] = 0 and push {0, s} into min-heap pq.',
      'Pop {d, u}; if d > dist[u], skip it immediately (stale outdated copy).',
      'For each outgoing edge (v, w) in adj[u]: if dist[u] + w < dist[v], update dist[v], set parent[v] = u, and push {dist[v], v}.',
      'Trace parent[] backwards from any destination to reconstruct the shortest path.',
    ],
    pitfalls: [
      'Never use Dijkstra on graphs with negative edges — greedy locking assumes distances only grow along paths.',
      'Always keep `if (d > dist[u]) continue;` after `pq.pop()`; omitting it scans outdated distances repeatedly.',
      'Always guard `dist[u] != INT_MAX` before adding `dist[u] + w` so signed integers never overflow.',
    ],
  },
  complexity: {
    best: 'O((V + E) log V)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V) with min-heap',
    space: 'O(V + E)',
    keyConstraint: 'FAILS on negative edge weights! Requires every edge weight w >= 0.',
    examRelevance:
      'Top-priority Must-Code C++ STL program and classic "why negative edges break greedy" theory question.',
    notes:
      'Each edge pushes at most once (up to E pushes of cost O(log V)) and each vertex settles once.',
  },
  theory: {
    whatIsIt:
      'Single-Source Shortest Path means starting at one chosen vertex `s` and finding the cheapest total travel cost to reach every other vertex in the graph. Dijkstra’s algorithm solves this greedily by maintaining each vertex’s best-known distance `dist[v]`, always locking in the closest unvisited vertex `u`, and "relaxing" its outgoing roads (`dist[u] + w < dist[v]`) to see if walking through `u` gives a shorter shortcut.',
    realLifeAnalogy:
      'Imagine spilling water from Fountain `s` onto a network of non-negative weighted pipes: water reaches the closest junction FIRST. Because pipes only add positive travel time (`w >= 0`), no later winding path through a farther junction can beat the water that already arrived first!',
    keyTerms: [
      {
        term: 'dist[v]',
        meaning: 'Shortest cumulative travel cost known from source `s` to vertex `v` (`INF` if unreached).',
      },
      {
        term: 'Edge Relaxation',
        meaning: 'Testing "Is walking `s -> ... -> u -> v` (`dist[u] + w`) cheaper than our old `dist[v]`?"',
      },
      {
        term: 'Min-Heap pq',
        meaning: 'Priority queue storing `{dist, vertex}` so the smallest total distance always pops next.',
      },
      {
        term: 'Stale Copy',
        meaning: 'An outdated `{oldDist, u}` sitting in `pq` caught by `if (d > dist[u]) continue;`.',
      },
      {
        term: 'Non-Negative (w >= 0)',
        meaning: 'Mandatory rule: weights cannot be negative or greedy locking locks the wrong distance.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Initialize All Distances to Infinity Except Source s',
        detail:
          'Set `dist[0..V-1] = INF` and `parent[0..V-1] = -1`. Set `dist[s] = 0` and push `(0, s)` into min-heap `pq`.',
      },
      {
        stepTitle: 'Pop the Closest Candidate (d, u)',
        detail:
          'Take the top pair `(d, u)` from `pq`. If `d > dist[u]`, an even shorter route to `u` already popped earlier—skip this stale copy.',
      },
      {
        stepTitle: 'Relax Every Outgoing Edge (u -> v, w)',
        detail:
          'Check if `dist[u] + w < dist[v]`. If so, we found a faster shortcut! Update `dist[v] = dist[u] + w`, `parent[v] = u`, and push `(dist[v], v)`.',
      },
      {
        stepTitle: 'Repeat Until Heap Empties',
        detail:
          'Once `pq` is empty, `dist[v]` holds the shortest distance from `s` to every reachable vertex `v`.',
      },
    ],
    workedDemo: {
      title: 'Dijkstra Trace on a 5-Vertex Directed Graph (Source s = 0)',
      inputSummary: 'Edges: 0->1 (2), 0->2 (5), 1->2 (1), 1->3 (7), 2->3 (3), 2->4 (6), 3->4 (1)',
      steps: [
        {
          step: 'Init',
          action: 'dist = [0, INF, INF, INF, INF], pq = [(0, 0)]',
          stateAfter: 'Ready to pop source 0',
        },
        {
          step: 'Pop (0, 0)',
          action: 'Relax 0->1 (0+2=2) and 0->2 (0+5=5)',
          stateAfter: 'dist = [0, 2, 5, INF, INF] · pq = [(2,1), (5,2)]',
        },
        {
          step: 'Pop (2, 1)',
          action: 'Relax 1->2 (2+1=3 < 5!) and 1->3 (2+7=9)',
          stateAfter: 'dist = [0, 2, 3, 9, INF] · pq = [(3,2), (5,2 stale), (9,3)]',
        },
        {
          step: 'Pop (3, 2)',
          action: 'Relax 2->3 (3+3=6 < 9!) and 2->4 (3+6=9)',
          stateAfter: 'dist = [0, 2, 3, 6, 9] · pq = [(5,2 stale), (6,3), (9,3 stale), (9,4)]',
        },
        {
          step: 'Pop (5, 2)',
          action: 'Stale! 5 > dist[2]=3 -> continue (skip scanning vertex 2 again)',
          stateAfter: 'dist unchanged · pq = [(6,3), (9,3), (9,4)]',
        },
        {
          step: 'Pop (6, 3)',
          action: 'Relax 3->4 (6+1=7 < 9!); later (7,4) finishes and stale (9,3)/(9,4) skip',
          stateAfter: 'Final dist = [0, 2, 3, 6, 7]',
        },
      ],
      finalAnswer:
        'Shortest distances from vertex 0: [0, 2, 3, 6, 7]. Shortest path to 4 is 0 -> 1 -> 2 -> 3 -> 4 (cost 7).',
    },
    whyItWorksAndRules: [
      'Why Greedy Choice Works (When All Weights >= 0): Suppose `(d, u)` is the smallest pair in `pq`. Any alternative detour must walk through some OTHER vertex `x` currently with cost `>= d`. Since later edges add `>= 0`, no detour can ever total less than `d`.',
      'Concrete 3-Node Negative-Edge Counterexample: Take `0->1 (w=4)`, `0->2 (w=5)`, and `2->1 (w=-2)`. Dijkstra pops `(4, 1)` FIRST and locks `dist[1] = 4`. Later it pops `(5, 2)` and sees `0->2->1` costs `5 + (-2) = 3`—too late, vertex 1 was already skipped/locked! (Use Bellman–Ford here.)',
      'Prim vs. Dijkstra Reminder: Both share the exact same C++ min-heap code, except Prim compares single edge `wt < key[v]` while Dijkstra compares total path `dist[u] + w < dist[v]`.',
    ],
    whenToUseAndLimits: {
      bestFor: 'Single-source shortest paths on graphs with ALL non-negative edge weights (`w >= 0`).',
      avoidWhen:
        'ANY edge weight is negative (`w < 0`), even if there is no negative cycle—use Bellman–Ford instead!',
      timeComplexity: 'O((V + E) log V)',
      spaceComplexity: 'O(V + E)',
      complexityInWords:
        'Each vertex pops its true shortest distance once, and each edge relaxes at most once in O(log V) heap time.',
    },
  },
  shortPseudocode: DIJKSTRA_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1 - 3',
      title: '1. Initialize Distances & Seed Min-Heap',
      explanation:
        'Set every `dist[v] = INF` ("not yet reached") and `parent[v] = -1`. Set `dist[s] = 0` for the start vertex and push `{0, s}` into `pq`.',
    },
    {
      lines: '4 - 6',
      title: '2. Pop Closest Candidate & Ignore Stale Copies',
      explanation:
        'Pop `(d, u)` with the smallest cumulative cost `d`. If `d > dist[u]`, an even shorter path already settled `u`, so `continue` immediately.',
    },
    {
      lines: '7 - 11',
      title: '2b. Relax Outgoing Edges & Push Better Routes',
      explanation:
        'For each edge `(v, w)` leaving `u`, if walking through `u` (`dist[u] + w`) is cheaper than `dist[v]`, save the new `dist[v]`, record `parent[v] = u`, and push `(dist[v], v)`.',
    },
    {
      lines: '12',
      title: '3. Return Shortest Distances & Parent Pointers',
      explanation:
        'When `pq` empties, return `dist[]` (shortest cost to every node) and `parent[]` (to rebuild the actual path edges).',
    },
  ],
  cppCode: toPlainCodeLines(DIJKSTRA_CPP_CODE, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(DIJKSTRA_CPP_CODE, true).join('\n'),
  cppExplained: toCppExplained(DIJKSTRA_CODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: Standard Exam Graph (6V, 9E, Source = 0)',
    inputDescription:
      'Edges: (0->1,4), (0->2,2), (2->1,1), (1->3,5), (2->3,8), (2->4,10), (3->4,2), (3->5,6), (4->5,3).',
    columns: ['Pop (d, u)', 'dist[0..5]', 'Relaxations Performed', 'Min-Heap After Step'],
    rows: [
      ['Init', '[0, ∞, ∞, ∞, ∞, ∞]', 'dist[0] = 0', '(0, 0)'],
      ['Pop (0, 0)', '[0, 4, 2, ∞, ∞, ∞]', '0->1 (4), 0->2 (2)', '(2,2), (4,1)'],
      ['Pop (2, 2)', '[0, 3, 2, 10, 12, ∞]', '2->1 (3<4), 2->3 (10), 2->4 (12)', '(3,1), (4,1), (10,3), (12,4)'],
      ['Pop (3, 1)', '[0, 3, 2, 8, 12, ∞]', '1->3 (8<10)', '(4,1 stale), (8,3), (10,3), (12,4)'],
      ['Pop (4, 1)', '[0, 3, 2, 8, 12, ∞]', 'Skipped (4 > dist[1]=3)', '(8,3), (10,3), (12,4)'],
      ['Pop (8, 3)', '[0, 3, 2, 8, 10, 14]', '3->4 (10<12), 3->5 (14)', '(10,3), (10,4), (12,4), (14,5)'],
      ['Pop (10, 4)', '[0, 3, 2, 8, 10, 13]', '4->5 (13<14)', '(12,4), (13,5), (14,5)'],
      ['Pop (13, 5)', '[0, 3, 2, 8, 10, 13]', 'All remaining heap items stale', 'empty'],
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
        'Dijkstra assumes that once vertex u is popped with minimum tentative distance d, any alternative path through another unsettled vertex x must already cost dist[x] >= d.',
        'If a later path goes through x and takes a negative edge x -> u, total cost dist[x] + w_neg can drop strictly below d AFTER u was already settled.',
        'Counterexample: 0->1 (4), 0->2 (5), 2->1 (-2). Dijkstra settles 1 at 4 before discovering 0->2->1 costs 3.',
      ],
      finalAnswer:
        'Negative weights let longer-prefix paths become cheaper later, breaking the greedy extract-min invariant.',
    },
    {
      id: 'dijk-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'In C++ STL Dijkstra, what does `if (d > dist[u]) continue;` do, and why is it needed with `priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>>`?',
      hint: 'Consider how multiple {dist, u} pairs for the same vertex u accumulate inside std::priority_queue.',
      solutionSteps: [
        'Because `std::priority_queue` cannot modify an element already inside the heap (no decrease-key), each relaxation pushes a new `{newDist, v}` pair while older larger `{oldDist, v}` copies remain inside.',
        'The smallest copy `{bestDist, u}` pops first while `dist[u] == bestDist`. Later, when an outdated copy pops, `d > dist[u]` evaluates to true.',
        '`continue;` discards that outdated copy in O(1) without re-scanning all of `adj[u]`.',
      ],
      finalAnswer:
        'It skips outdated heap copies in O(1) because std::priority_queue lacks decrease-key.',
    },
    {
      id: 'dijk-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'How can you modify Dijkstra’s algorithm so that among equal-weight shortest paths, it picks the path with the FEWEST edges?',
      hint: 'Track an edgesCount[v] array or compare pairs (dist[v], edges[v]).',
      solutionSteps: [
        'Maintain an integer array `hops[V]` initialized to `INF` (`hops[s] = 0`).',
        'Relax edge `(u -> v, w)` if `(dist[u] + w < dist[v])` OR `(dist[u] + w == dist[v] && hops[u] + 1 < hops[v])`.',
        'Compare states in the min-heap by smaller `dist` first, then smaller `hops`.',
      ],
      finalAnswer: 'Store `(dist, hops)` and break distance ties on fewer hops.',
    },
    {
      id: 'dijk-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'If all edge weights in a graph are strictly equal (e.g., all w = 5), how fast can you find shortest paths compared to Dijkstra’s O((V + E) log V)?',
      hint: 'Uniform weights behave just like unweighted hop count.',
      solutionSteps: [
        'With uniform positive weight c, every shortest path minimizes edge count k (distance = k * c).',
        'Standard Breadth-First Search (BFS) with a plain FIFO queue finds all shortest paths in O(V + E), removing the O(log V) heap factor.',
      ],
      finalAnswer: 'Use BFS in O(V + E) time (and multiply hop count by c).',
    },
  ],
};

export const BELLMAN_FORD_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Bellman–Ford computes shortest paths from one source even when edges have negative weights, and catches any negative-weight cycle on Pass V.',
    keyIdea:
      'Think of a road trip where certain toll booths pay cash refunds (negative weights): you cannot greedily lock cities early like Dijkstra! Instead, repeatedly sweep through ALL edges V - 1 times, then run Pass V to see if any loop pays free money forever.',
    stepsOverview: [
      'Store all directed edges in a flat list `vector<Edge>`; set `dist[] = INT_MAX`, `parent[] = -1`, `dist[s] = 0`.',
      'Repeat `V - 1` times: test every edge `(u, v, w)` and relax if `dist[u] != INT_MAX && dist[u] + w < dist[v]`.',
      'Run one extra Pass V over all edges: if ANY distance still decreases, report `Negative-Weight Cycle`.',
    ],
    pitfalls: [
      'Always guard relaxations with `dist[u] != INT_MAX`! Otherwise `INT_MAX + (-5)` overflows or falsely relaxes unreachable vertices.',
      'Run the full `V - 1` passes (looping `pass <= V - 1`, NOT `pass < V - 1`!) AND run Pass V afterwards.',
      'An unreachable negative cycle (where `dist[u] == INF`) is NOT flagged from `s` — only negative cycles reachable from `s` shrink distances.',
    ],
  },
  complexity: {
    best: 'O(V · E)',
    average: 'O(V · E)',
    worst: 'O(V · E)',
    space: 'O(V + E)',
    keyConstraint: 'Handles negative weights safely; catches reachable negative-weight cycles on Pass V.',
    examRelevance:
      'Must-Code C++ edge-list loop and frequent pass-by-pass hand-trace table on finals.',
    notes:
      'The outer loop executes `V - 1` times and each pass scans all `E` edges in O(E), giving Theta(V · E). Pass V adds O(E).',
  },
  theory: {
    whatIsIt:
      'Bellman–Ford solves Single-Source Shortest Paths even when edges have negative weights (which break Dijkstra!). Because negative edges mean longer-looking detours can turn cheaper later, Bellman–Ford gives up greedy shortcuts and systematically relaxes ALL edges in rounds: `V - 1` full sweeps settle every shortest path, and 1 final `V`-th sweep checks for negative-weight cycles.',
    realLifeAnalogy:
      'Imagine traveling between cities where certain ferries actually pay you a $10 rebate (negative edge). Because you never know whether 3 cheap hops plus a big rebate beats 1 direct ferry, you sweep through every single ticket price across all `V` rounds until prices settle—and if prices STILL drop on Round `V`, someone found an infinite-money loop!',
    keyTerms: [
      {
        term: 'Flat Edge List',
        meaning: 'Simple array of `(u, v, w)` structs—no `adj[u]` needed because every pass sweeps every edge.',
      },
      {
        term: 'V - 1 Passes',
        meaning: 'Exact number of sweeps needed because a simple path without repeated cities uses at most `V - 1` edges.',
      },
      {
        term: 'Pass k Invariant',
        meaning: 'After Pass `k`, `dist[v]` already equals the best path to `v` using at most `k` edges.',
      },
      {
        term: 'Negative Cycle',
        meaning: 'A closed loop whose edge weights sum to `< 0`, letting shortest paths shrink to `-INF` forever.',
      },
      {
        term: 'Pass V Check',
        meaning: 'One extra scan after `V - 1` passes: if ANY edge still improves, a reachable negative cycle exists.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Store Edges as a Flat List & Set dist[s] = 0',
        detail:
          'Save all `E` directed edges `{u, v, w}` in `vector<Edge> edges(E)`. Set `dist[0..V-1] = INF` and `dist[s] = 0`.',
      },
      {
        stepTitle: 'Run V - 1 Full Relaxation Sweeps',
        detail:
          'Repeat `pass = 1` to `V - 1`. In each pass, inspect every edge `(u, v, w)`: if `dist[u] != INF` and `dist[u] + w < dist[v]`, update `dist[v]` and `parent[v] = u`.',
      },
      {
        stepTitle: 'Run Pass V Negative-Cycle Check',
        detail:
          'After `V - 1` passes, do ONE more pass over all edges. If `dist[u] != INF && dist[u] + w < dist[v]` is STILL true anywhere, report a negative-weight cycle.',
      },
      {
        stepTitle: 'Print Final Distances (If Cycle-Free)',
        detail:
          'If Pass V makes zero updates, every `dist[i]` is guaranteed optimal even with negative edge weights.',
      },
    ],
    workedDemo: {
      title: '4-Vertex Negative-Edge Demo (Source s = 0, No Negative Cycle)',
      inputSummary:
        'V = 4 (max 3 passes). Edges in fixed order: (0->1, 4), (0->2, 5), (2->1, -2), (1->3, 3), (2->3, 6)',
      steps: [
        {
          step: 'Init',
          action: 'dist = [0, INF, INF, INF]',
          stateAfter: 'V - 1 = 3 relaxation passes + Pass 4 check',
        },
        {
          step: 'Pass 1',
          action: '(0->1,4) sets dist[1]=4; (0->2,5) sets dist[2]=5; (2->1,-2) fixes dist[1]=3; (1->3,3) sets dist[3]=6',
          stateAfter: 'dist = [0, 3, 5, 6] (Notice edge 2->1=-2 already lowered dist[1] from 4 to 3!)',
        },
        {
          step: 'Pass 2',
          action: 'Test all 5 edges again: (1->3,3) -> 3+3=6 (tie, no change)',
          stateAfter: 'dist = [0, 3, 5, 6] (Already converged; if edge order had been reversed, Pass 2 would finish it!)',
        },
        {
          step: 'Pass 3',
          action: 'Test all 5 edges again: zero updates (all V - 1 = 3 passes finished)',
          stateAfter: 'dist = [0, 3, 5, 6]',
        },
        {
          step: 'Pass 4 (Check)',
          action: 'Test all 5 edges: none improve `dist[]`',
          stateAfter: 'No negative cycle! Optimal distances: [0, 3, 5, 6]',
        },
      ],
      finalAnswer:
        'Converges cleanly to dist = [0, 3, 5, 6] (shortest path 0 -> 2 -> 1 -> 3 = 5 - 2 + 3 = 6), even though Dijkstra would fail on edge (2->1, -2)!',
    },
    whyItWorksAndRules: [
      'Why Exactly V - 1 Passes Suffice: In a graph with V vertices and no negative cycles, no shortest path ever needs to visit the same vertex twice—so every simple shortest path has at most V - 1 edges. Pass 1 locks 1-edge paths, Pass 2 locks 2-edge paths, ..., Pass V - 1 locks ALL shortest paths.',
      'Why Pass V Catches Negative Cycles: If a path takes >= V edges by repeating a vertex, it contains a cycle. It can only beat all simple paths (<= V - 1 edges) if that cycle sums to < 0!',
      'Why Guard `dist[u] != INT_MAX`? Unreachable nodes stay at `INT_MAX`. Adding negative `w` turns `INT_MAX + (-5)` smaller than `INT_MAX`, creating fake distances and false cycles unless you guard `dist[u] != INT_MAX`!',
    ],
    whenToUseAndLimits: {
      bestFor: 'Single-source shortest paths when negative edge weights exist or negative-cycle detection is required.',
      avoidWhen: 'All weights are >= 0 (Dijkstra is much faster: O((V + E) log V) vs O(V · E)).',
      timeComplexity: 'O(V · E)',
      spaceComplexity: 'O(V + E)',
      complexityInWords:
        'Sweeps all E edges once per pass across V passes (V - 1 relaxation passes + 1 check pass), costing V · E total checks.',
    },
  },
  shortPseudocode: BELLMAN_FORD_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1 - 3',
      title: '1. Initialize Distance & Parent Arrays',
      explanation:
        'Start every vertex at `INF` with no parent, and set only `dist[s] = 0` so paths radiate outward from `s`.',
    },
    {
      lines: '4 - 5',
      title: '2. Loop Exactly V - 1 Times Over Every Edge',
      explanation:
        'Run `V - 1` outer passes, and inside each pass loop through every directed edge `(u, v, w)` in `edges`.',
    },
    {
      lines: '6 - 8',
      title: '2b. Reachability Guard & Edge Relaxation',
      explanation:
        'Verify `u` has actually been reached (`dist[u] != INF`) before testing `dist[u] + w < dist[v]`. When true, lower `dist[v]` and set `parent[v] = u`.',
    },
    {
      lines: '9 - 12',
      title: '3. Pass V Negative-Cycle Check & Return',
      explanation:
        'Scan every edge one extra time after Pass `V - 1`. Any remaining decrease proves a reachable negative-weight cycle; otherwise return `dist` and `parent`.',
    },
  ],
  cppCode: toPlainCodeLines(BELLMAN_FORD_CPP_CODE, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(BELLMAN_FORD_CPP_CODE, true).join('\n'),
  cppExplained: toCppExplained(BELLMAN_FORD_CODE_EXPLANATIONS),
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
        'What happens if you forget `dist[e.u] != INT_MAX` inside Bellman–Ford’s relaxation condition?',
      hint: 'Trace an unreachable negative edge (u -> v, w = -10) where dist[u] = INT_MAX and dist[v] = INT_MAX.',
      solutionSteps: [
        'Suppose vertex u is unreachable from s (`dist[u] = INT_MAX`), and there is an edge `(u -> v, -10)` with `dist[v] = INT_MAX`.',
        'Without `dist[e.u] != INT_MAX`, `INT_MAX + (-10) < INT_MAX` evaluates to TRUE, corrupting `dist[v]` into `INT_MAX - 10` (or even overflowing if `w > 0`!).',
        'Even worse, on Pass V, a negative edge between unreachable vertices can falsely trigger negative-cycle detection.',
      ],
      finalAnswer:
        'Unreachable vertices overflow or corrupt dist[] with INT_MAX - |w| and can falsely trigger negative-cycle detection.',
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
      'Loop `k = 0..V-1` OUTSIDE, then `i = 0..V-1`, then `j = 0..V-1`.',
      'If `D[i][k] != INF && D[k][j] != INF`: set `D[i][j] = min(D[i][j], D[i][k] + D[k][j])`.',
      'Check diagonal `D[i][i] < 0` at the end to detect any negative-weight cycle.',
    ],
    pitfalls: [
      'Loop order MUST be `k` outermost (`k -> i -> j`). Putting `i -> j -> k` produces wrong answers because intermediate subpaths are not settled yet!',
      'Always check `D[i][k] != INF && D[k][j] != INF` before adding so `INF + negative` never relaxes an invalid path.',
      'Floyd–Warshall takes Theta(V^3) even on sparse graphs; for large sparse graphs, V-times Dijkstra or Johnson’s Algorithm is much faster.',
    ],
  },
  complexity: {
    best: 'O(V^3)',
    average: 'O(V^3)',
    worst: 'O(V^3)',
    space: 'O(V^2) DP matrix',
    keyConstraint:
      'Handles negative edges cleanly; detects negative cycles via `D[i][i] < 0` (too slow when V is large and edges are sparse).',
    examRelevance:
      'High-yield `D^(-1)..D^(k)` matrix dry-run trace and Dijkstra vs. Bellman–Ford vs. Floyd–Warshall comparison.',
    notes:
      'Always executes V^3 steps regardless of edge count E. Space is O(V^2) because matrix D updates in-place.',
  },
  theory: {
    whatIsIt:
      'Unlike Dijkstra and Bellman–Ford (which start from ONE source vertex `s`), Floyd–Warshall computes **All-Pairs Shortest Paths**: the shortest distance from EVERY vertex `i` to EVERY vertex `j` in a single `V x V` matrix `D`. Using Dynamic Programming, it tests one intermediate vertex `k` at a time and asks: "Is detouring through `k` (`i -> k -> j`) cheaper than our current route (`i -> j`)?"',
    realLifeAnalogy:
      'Think of updating a campus bus distance table across V stops `{0, 1, ..., V-1}`. First write down only direct 1-bus routes (`D^(-1)`). Next, allow transfers at Stop `0` (`D^(0)`): check every pair `(i, j)` to see if taking Bus `i -> 0` plus Bus `0 -> j` is faster! Next allow transfers at `{0, 1}` (`D^(1)`), and keep unlocking one transfer stop per layer.',
    keyTerms: [
      {
        term: 'All-Pairs (APSP)',
        meaning: 'Finding the shortest path cost between EVERY ordered pair `(i, j)` at once.',
      },
      {
        term: 'Matrix D^(k)',
        meaning: 'Distance table when paths may ONLY use intermediate stops from `{0, 1, ..., k}`.',
      },
      {
        term: 'Base Matrix D^(-1)',
        meaning: 'Starting table before any stops: `D[i][i]=0`, edge `(u,v)` weights, and `INF` otherwise.',
      },
      {
        term: 'Diagonal D[i][i] < 0',
        meaning: 'A round-trip cost `i -> ... -> i` dropped below 0, proving vertex `i` sits on a negative cycle!',
      },
      {
        term: 'Johnson’s Algorithm',
        meaning: 'Optional L-17 sparse APSP method combining 1 Bellman–Ford pass + V runs of Dijkstra in O(V^2 log V + VE).',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Initialize Base Matrix D^(-1)',
        detail:
          'Fill a `V x V` table: `0` on the diagonal (`i == j`), edge weight `w` for direct roads `(u -> v)`, and `INF` where no direct edge exists.',
      },
      {
        stepTitle: 'Loop Intermediate Stop k Outside (k = 0..V-1)',
        detail:
          'Unlock vertex `k` as a newly allowed stepping stone. Keep row `k` and column `k` fixed while checking all cells `(i, j)`.',
      },
      {
        stepTitle: 'Apply the DP Formula per Cell (i, j)',
        detail:
          'If both `D[i][k]` and `D[k][j]` exist (`!= INF`), update `D[i][j] = min(D[i][j], D[i][k] + D[k][j])`.',
      },
      {
        stepTitle: 'Inspect Diagonal D[i][i] for Negative Cycles',
        detail:
          'After layer `V - 1` finishes, check every diagonal cell `D[i][i]`. Any value `< 0` means a negative cycle exists.',
      },
    ],
    workedDemo: {
      title: '4-Vertex Floyd–Warshall Matrix Trace D^(-1) -> D^(3)',
      inputSummary:
        'Vertices {0,1,2,3}. Directed edges: 0->1 (3), 0->3 (7), 1->2 (-2), 2->0 (5), 2->3 (4), 3->0 (2)',
      steps: [
        {
          step: 'D^(-1) Init',
          action: 'Copy direct edges only (self = 0, no edge = INF)',
          stateAfter: 'R0:[0,3,INF,7] · R1:[INF,0,-2,INF] · R2:[5,INF,0,4] · R3:[2,INF,INF,0]',
        },
        {
          step: 'Layer k = 0',
          action: 'Allow detour via 0: D[2][1]=5+3=8, D[2][3]=min(4,5+7)=4, D[3][1]=2+3=5',
          stateAfter: 'R0:[0,3,INF,7] · R1:[INF,0,-2,INF] · R2:[5,8,0,4] · R3:[2,5,INF,0]',
        },
        {
          step: 'Layer k = 1',
          action: 'Allow detour via 1: D[0][2]=3+(-2)=1, D[3][2]=5+(-2)=3',
          stateAfter: 'R0:[0,3,1,7] · R1:[INF,0,-2,INF] · R2:[5,8,0,4] · R3:[2,5,3,0]',
        },
        {
          step: 'Layer k = 2',
          action: 'Allow detour via 2: D[0][3]=min(7,1+4)=5, D[1][0]=-2+5=3, D[1][3]=-2+4=2',
          stateAfter: 'R0:[0,3,1,5] · R1:[3,0,-2,2] · R2:[5,8,0,4] · R3:[2,5,3,0]',
        },
        {
          step: 'Layer k = 3',
          action: 'Try detour via 3: 3->0=2 gives 5+2=7 (not smaller than 0, etc.) -> no changes',
          stateAfter: 'Final D^(3) ready; all diagonals D[i][i] == 0 (cycle-free!)',
        },
      ],
      finalAnswer:
        'Final All-Pairs Matrix Row 0: [0, 3, 1, 5] (e.g., shortest path 0 -> 3 costs 5 via 0->1->2->3 = 3 - 2 + 4, beating direct cost 7!).',
    },
    whyItWorksAndRules: [
      'Why k MUST Come Outside (`for k ... for i ... for j`): Layer `k` computes paths through `{0..k}` by combining two subpaths `i -> k` and `k -> j` that ALREADY finished `{0..k-1}`. Placing `k` inside uses unfinished subpaths!',
      'Shortest Path Cheat Sheet: (1) Non-negative + 1 source -> Dijkstra O((V+E) log V); (2) Negative weights / negative cycle + 1 source -> Bellman–Ford O(VE); (3) Dense all-pairs / small V (V <= 400) -> Floyd–Warshall O(V^3).',
      'Optional L-17 Note — Johnson’s Algorithm (Sparse All-Pairs with Negative Weights): Add dummy vertex `s` with 0-weight edges to all nodes, run Bellman–Ford ONCE to get potentials `h(v)`, reweight every edge safely to non-negative `w\'(u,v) = w(u,v) + h(u) - h(v) >= 0`, then run fast Dijkstra from all `V` vertices in O(V^2 log V + VE).',
    ],
    whenToUseAndLimits: {
      bestFor: 'Small or dense graphs (V <= 400) where you need shortest distances between ALL pairs `(i, j)`.',
      avoidWhen: 'Large sparse graphs (say V = 2,000, E = 5,000) where O(V^3) = 8 x 10^9 ops is way too slow.',
      timeComplexity: 'O(V^3)',
      spaceComplexity: 'O(V^2)',
      complexityInWords:
        'Three nested loops of size V execute V x V x V steps regardless of edge count E, while storing a single V x V distance matrix.',
    },
  },
  shortPseudocode: FLOYD_WARSHALL_PSEUDOCODE,
  pseudocodeExplained: toPseudocodeExplained(FLOYD_WARSHALL_PSEUDOCODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: 4-Vertex Graph D^(-1) -> D^(3)',
    inputDescription:
      'Edges: 0->1 (3), 0->3 (7), 1->2 (-2), 2->0 (5), 2->3 (4), 3->0 (2).',
    columns: ['Layer k', 'Key Relaxations D[i][j] via k', 'Row 0 [0..3]', 'Diagonal D[i][i]'],
    rows: [
      ['Init D^(-1)', 'Direct edges only', '[0, 3, ∞, 7]', '[0, 0, 0, 0]'],
      ['k = 0', 'D[2][1]=8, D[2][3]=4, D[3][1]=5', '[0, 3, ∞, 7]', '[0, 0, 0, 0]'],
      ['k = 1', 'D[0][2] = 3 + (-2) = 1; D[3][2] = 5 + (-2) = 3', '[0, 3, 1, 7]', '[0, 0, 0, 0]'],
      ['k = 2', 'D[0][3] = min(7, 1+4) = 5; D[1][0] = 3; D[1][3] = 2', '[0, 3, 1, 5]', '[0, 0, 0, 0]'],
      ['k = 3', 'No shorter paths via 3', '[0, 3, 1, 5]', '[0, 0, 0, 0]'],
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
