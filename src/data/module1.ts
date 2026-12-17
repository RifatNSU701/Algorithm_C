import {
  ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
  ADJ_LIST_PSEUDOCODE,
  ADJ_LIST_PSEUDOCODE_EXPLANATIONS,
  getAdjListCodeExplanations,
} from '@/algorithms/adjacencyList';
import {
  KRUSKAL_PSEUDOCODE,
  KRUSKAL_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/kruskal';
import {
  PRIMS_CODE_EXPLANATIONS,
  PRIMS_CPP_CODE,
  PRIMS_PSEUDOCODE,
} from '@/algorithms/prims';
import {
  toCppExplained,
  toPlainCodeLines,
  toPseudocodeExplained,
} from '@/lib/codeFormat';
import type { TopicStudyData } from '@/types/study';

export const ADJACENCY_LIST_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'An Adjacency List stores a graph as one small dynamic list per vertex instead of a huge V x V grid, saving massive memory on sparse graphs.',
    keyIdea:
      'Think of a contacts list on your phone: instead of saving a giant spreadsheet of every person on Earth with "Yes/No" blanks, each person keeps a short list of only their actual friends.',
    stepsOverview: [
      'Create V empty lists: vector<vector<int>> adj(V) (unweighted) or vector<vector<pair<int, int>>> adj(V) (weighted).',
      'Read each edge (u, v, w) and push {v, w} into adj[u].',
      'If the graph is undirected, also push {u, w} into adj[v].',
      'Loop through adj[u] to visit only u’s real neighbors in O(V + E) total time.',
    ],
    pitfalls: [
      'Forgetting the mirror push_back into adj[v] on undirected graphs turns an undirected graph into a one-way directed graph.',
      'Using 1-based input vertices (1..V) without allocating adj(V + 1) causes out-of-bounds memory crashes.',
      'Checking if one specific edge (u, v) exists takes O(deg(u)) time rather than O(1) like an Adjacency Matrix.',
    ],
  },
  complexity: {
    best: 'O(V + E)',
    average: 'O(V + E) build & traversal',
    worst: 'O(V + E) build · O(deg(u)) single-edge check',
    space: 'O(V + E) (vs O(V^2) Matrix)',
    keyConstraint:
      'Supports directed, undirected, positive, or negative weights; checking one specific edge (u, v) scans adj[u] in O(deg(u)).',
    examRelevance:
      'Required foundational C++ representation for Prim’s, Dijkstra’s, BFS, and DFS.',
    notes:
      'Directed graphs store E edge entries across all lists; undirected graphs store 2E entries (Handshaking Lemma).',
  },
  theory: {
    whatIsIt:
      'A graph models connections between objects: the objects are called vertices (nodes), and the connections between pairs are called edges. Edges can be undirected (two-way roads), directed (one-way arrows), unweighted (just connected), or weighted (have a cost like distance or money). An Adjacency List stores one compact list `adj[u]` for each vertex `u` containing ONLY the neighbors directly connected to `u`.',
    realLifeAnalogy:
      'Imagine saving contacts for 1,000 students at a university. Using an Adjacency Matrix is like giving EVERY student a 1,000-row table mostly filled with "No" for strangers (1,000,000 blanks!). An Adjacency List is like each student keeping only a tiny sticky note listing their 5 actual friends.',
    keyTerms: [
      {
        term: 'Vertex (V)',
        meaning: 'A node or point in the graph, usually numbered 0, 1, ..., V - 1.',
      },
      {
        term: 'Edge (E)',
        meaning: 'A connection `(u, v)` between two vertices (optionally with weight `w`).',
      },
      {
        term: 'Directed vs. Undirected',
        meaning: 'Directed means one-way (`u -> v` only); undirected means two-way (both `u <-> v`).',
      },
      {
        term: 'Weighted vs. Unweighted',
        meaning: 'Unweighted tracks only connections (`adj[u]` stores `int v`); weighted also tracks cost (`adj[u]` stores `{v, w}`).',
      },
      {
        term: 'Sparse Graph',
        meaning: 'A graph where edges `E` are much fewer than `V^2` (nearly all real networks!).',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Choose unweighted or weighted storage',
        detail:
          'For unweighted graphs, create `vector<vector<int>> adj(V)`. For weighted graphs (used by Prim’s & Dijkstra’s), create `vector<vector<pair<int, int>>> adj(V)` storing `{neighbor, weight}`.',
      },
      {
        stepTitle: 'Allocate V empty lists upfront',
        detail:
          'Always initialize `adj` with size `V` before reading edges so every vertex `0..V-1` starts with an empty list `[]`.',
      },
      {
        stepTitle: 'Insert each edge into adj[u] (and mirror if undirected)',
        detail:
          'When reading edge `(u, v, w)`, append `{v, w}` to `adj[u]`. If roads are two-way (undirected), ALSO append `{u, w}` to `adj[v]`.',
      },
      {
        stepTitle: 'Visit only real neighbors quickly',
        detail:
          'To explore from vertex `u`, loop `for (auto edge : adj[u])`. You skip every missing road completely instead of scanning empty matrix zeros.',
      },
    ],
    workedDemo: {
      title: 'Building adj[] for a 4-Vertex Weighted Undirected Graph',
      inputSummary: 'V = 4 (nodes 0..3), E = 4 undirected edges: (0,1,w=5), (0,2,w=2), (1,3,w=4), (2,3,w=7)',
      steps: [
        {
          step: 'Init',
          action: 'Create 4 empty lists adj[0]..adj[3]',
          stateAfter: 'adj[0]=[], adj[1]=[], adj[2]=[], adj[3]=[]',
        },
        {
          step: 'Edge (0,1,5)',
          action: 'Undirected: push {1, 5} to adj[0] AND {0, 5} to adj[1]',
          stateAfter: 'adj[0]=[{1,5}], adj[1]=[{0,5}]',
        },
        {
          step: 'Edge (0,2,2)',
          action: 'Undirected: push {2, 2} to adj[0] AND {0, 2} to adj[2]',
          stateAfter: 'adj[0]=[{1,5},{2,2}], adj[1]=[{0,5}], adj[2]=[{0,2}]',
        },
        {
          step: 'Edge (1,3,4)',
          action: 'Undirected: push {3, 4} to adj[1] AND {1, 4} to adj[3]',
          stateAfter: 'adj[1]=[{0,5},{3,4}], adj[3]=[{1,4}]',
        },
        {
          step: 'Edge (2,3,7)',
          action: 'Undirected: push {3, 7} to adj[2] AND {2, 7} to adj[3]',
          stateAfter: 'adj[2]=[{0,2},{3,7}], adj[3]=[{1,4},{2,7}]',
        },
      ],
      finalAnswer:
        'Total stored entries = 8 (= 2E) across 4 lists, instead of 4 x 4 = 16 matrix cells. Unweighted version works identically using `adj[u].push_back(v)` without `w`.',
    },
    whyItWorksAndRules: [
      'Memory Win on Sparse Graphs: An Adjacency List uses O(V + E) memory, whereas an Adjacency Matrix ALWAYS reserves O(V^2) grid cells even if a 10,000-vertex graph has only 50 edges.',
      'Handshaking Lemma Sum: In an undirected graph, every edge adds 2 entries (one in adj[u] and one in adj[v]), so sum of all list lengths = 2E. In a directed graph, sum = E.',
      'Unified C++ Swap Rule: Unweighted uses `vector<vector<int>> adj(V)` with `adj[u].push_back(v);`. Weighted uses `vector<vector<pair<int, int>>> adj(V)` with `adj[u].push_back({v, w});`.',
    ],
    whenToUseAndLimits: {
      bestFor:
        'Sparse graphs (almost all real-world road, web, and tree graphs) and BFS, DFS, Prim’s, and Dijkstra’s algorithms.',
      avoidWhen:
        'Very dense graphs (E near V^2) or algorithms like Floyd–Warshall that repeatedly look up D[i][j] directly in O(1) time.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      complexityInWords:
        'Reads V vertices + E edges once, and traverses every vertex plus its neighbors in linear O(V + E) time—never wasting work on missing edges.',
    },
  },
  shortPseudocode: ADJ_LIST_PSEUDOCODE,
  pseudocodeExplained: ADJ_LIST_PSEUDOCODE_EXPLANATIONS,
  cppCode: toPlainCodeLines(ADJ_LIST_CPP_WEIGHTED_UNDIRECTED, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(
    ADJ_LIST_CPP_WEIGHTED_UNDIRECTED,
    true
  ).join('\n'),
  cppExplained: [
    ...toCppExplained(getAdjListCodeExplanations(false, true)),
    {
      lines: 'Unweighted Variant',
      title: 'How to Simplify for Unweighted Graphs (No Weights w)',
      explanation:
        'If edges have no weight `w`, replace `vector<vector<pair<int, int>>> adj(V)` with `vector<vector<int>> adj(V)`, read only `cin >> u >> v;`, push `adj[u].push_back(v);` (plus `adj[v].push_back(u);` if undirected), and loop with `for (int v : adj[u])`.',
      examTip:
        'Toggle the "Weighted" or "Directed" switches inside Step 2 (Watch Simulation) to inspect the exact Unweighted or Directed C++ file live!',
    },
  ],
  dryRun: {
    title: 'Worked Trace: Undirected Weighted Graph (5V, 6E)',
    inputDescription:
      'Edges inserted in order: (0,1,4), (0,3,2), (1,2,5), (1,4,3), (3,4,7), (2,4,1).',
    columns: ['Input Edge', 'Action on adj[u]', 'Action on adj[v]', 'Total Stored Entries'],
    rows: [
      ['Init V = 5', 'adj[0..4] = []', '-', '0'],
      ['(0, 1, 4)', 'adj[0].push({1, 4})', 'adj[1].push({0, 4})', '2'],
      ['(0, 3, 2)', 'adj[0].push({3, 2})', 'adj[3].push({0, 2})', '4'],
      ['(1, 2, 5)', 'adj[1].push({2, 5})', 'adj[2].push({1, 5})', '6'],
      ['(1, 4, 3)', 'adj[1].push({4, 3})', 'adj[4].push({1, 3})', '8'],
      ['(3, 4, 7)', 'adj[3].push({4, 7})', 'adj[4].push({3, 7})', '10'],
      ['(2, 4, 1)', 'adj[2].push({4, 1})', 'adj[4].push({2, 1})', '12 (= 2E)'],
    ],
    conclusion:
      '5 vertex headers + 12 edge entries = 17 units vs 5 x 5 = 25 cells in an Adjacency Matrix.',
  },
  examQuestions: [
    {
      id: 'adj-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'An undirected graph has V = 10,000 vertices and E = 25,000 edges. Compare the memory footprint of an Adjacency List vs an Adjacency Matrix.',
      hint: 'Count total stored entries: V + 2E for Adjacency List vs V^2 for Adjacency Matrix.',
      solutionSteps: [
        'Adjacency List stores V = 10,000 vector headers plus 2E = 50,000 edge records (since each undirected edge appears twice), totaling O(V + E) = ~60,000 entries.',
        'Adjacency Matrix requires V x V = 10,000 x 10,000 = 100,000,000 cells regardless of E (over 99.9% are empty zeros).',
        'At 4 bytes per int, the matrix uses ~400 MB while the adjacency list uses under 1 MB.',
      ],
      finalAnswer:
        'Adjacency List uses O(V + E) (~60k entries) vs Matrix O(V^2) (10^8 cells); use Adjacency List for sparse graphs.',
    },
    {
      id: 'adj-q2',
      difficulty: 'Easy',
      marks: '3 Marks',
      question:
        'What is the sum of lengths of all lists adj[0..V-1] for (a) a directed graph with E edges and (b) an undirected graph with E edges (no self-loops)?',
      hint: 'Each directed edge contributes once; each undirected edge contributes to both endpoints.',
      solutionSteps: [
        'In a directed graph, edge (u -> v) is pushed ONLY into adj[u], so sum_u |adj[u]| = E.',
        'In an undirected graph, edge (u, v) is pushed into BOTH adj[u] and adj[v], so sum_u |adj[u]| = 2E (Handshaking Lemma).',
      ],
      finalAnswer: '(a) E entries; (b) 2E entries.',
    },
    {
      id: 'adj-q3',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Write the clean C++ STL declaration and input loop for a weighted directed graph with V vertices (0-indexed) and E edges.',
      hint: 'Use vector<vector<pair<int, int>>> adj(V); and push {v, w} ONLY into adj[u].',
      solutionSteps: [
        'Declare `vector<vector<pair<int, int>>> adj(V);` after reading `cin >> V >> E;`.',
        'Loop `E` times reading `int u, v, w;` and execute `adj[u].push_back({v, w});`.',
        'Do NOT push `{u, w}` into `adj[v]` because the graph is directed (one-way).',
      ],
      finalAnswer:
        '`vector<vector<pair<int, int>>> adj(V);` with `adj[u].push_back({v, w});` inside the `E`-iteration loop.',
    },
    {
      id: 'adj-q4',
      difficulty: 'Medium',
      marks: '4 Marks',
      question: 'When is an Adjacency Matrix actually preferred over an Adjacency List?',
      hint: 'Think about edge-lookup speed O(1) vs O(deg(u)) and dense graphs where E approaches V^2.',
      solutionSteps: [
        'When the algorithm checks whether edge `(u, v)` exists in O(1) time repeatedly (e.g., Floyd–Warshall reads/updates `D[i][j]` in O(1)).',
        'When the graph is dense (`E` close to `V^2`), because both structures take Theta(V^2) space and a 2D array avoids extra vector overhead.',
      ],
      finalAnswer:
        'Dense graphs (E ≈ V^2) or algorithms needing O(1) direct edge-weight lookups (such as Floyd–Warshall).',
    },
  ],
};

export const KRUSKAL_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      "Kruskal's algorithm finds the cheapest way to connect all vertices without any loops by picking the lightest available edge one by one across the whole graph.",
    keyIdea:
      'Imagine connecting islands with fiber-optic cables on a tight budget: sort every possible bridge from cheapest to most expensive, buy the cheapest bridge that joins two disconnected island groups (Cut Property), and skip bridges between already-connected islands (Cycle Property).',
    stepsOverview: [
      'Put each vertex v in its own Disjoint Set (parent[v] = v, rank[v] = 0).',
      'Sort all E edges ascending by weight w.',
      'Pick the next cheapest edge (u, v): check find(u) != find(v).',
      'If roots differ, add edge to MST and union(u, v); stop once V - 1 edges are picked.',
    ],
    pitfalls: [
      'Always sort ALL edges first; skipping the sort step breaks the greedy safe-edge guarantee.',
      'Do NOT check `visited[u] && visited[v]` to detect cycles! Two already-visited vertices can sit in two separate trees that still need joining — DSU `find(u) == find(v)` is mandatory.',
      'For a disconnected graph, Kruskal produces a Minimum Spanning Forest with fewer than V - 1 edges.',
    ],
  },
  complexity: {
    best: 'O(E log E)',
    average: 'O(E log E)',
    worst: 'O(E log E)',
    space: 'O(V + E)',
    keyConstraint:
      'Handles negative weights safely; works on undirected graphs (produces a Minimum Spanning Forest if disconnected).',
    examRelevance:
      'Classic dry-run trace question testing sorted edge selection plus Cut Property & Cycle Property proofs.',
    notes:
      'Sorting E edges costs O(E log E) = O(E log V). All DSU find/union operations together cost O(E · alpha(V)) ≈ O(E).',
  },
  theory: {
    whatIsIt:
      'A Spanning Tree of a connected graph connects ALL V vertices together using the minimum possible number of edges (always V - 1 edges) and zero cycles (loops). A Minimum Spanning Tree (MST) is a spanning tree whose edge weights add up to the smallest possible total. Kruskal’s algorithm builds the MST globally by inspecting edges from lightest to heaviest and keeping every edge that does not create a cycle.',
    realLifeAnalogy:
      'Suppose 5 rural villages want fiber internet using the cheapest possible cable plan. You list every possible village-to-village cable quote from cheapest to costliest. Going down the list, you lay each cable ONLY if those two villages cannot already reach each other through previously laid cables!',
    keyTerms: [
      {
        term: 'Spanning Tree',
        meaning: 'Any connected subgraph reaching all V vertices with no cycles (always has V - 1 edges).',
      },
      {
        term: 'MST',
        meaning: 'The spanning tree with the smallest possible sum of edge weights.',
      },
      {
        term: 'Cut Property',
        meaning: 'Split vertices into 2 groups; the lightest edge crossing between the groups MUST be safe for an MST.',
      },
      {
        term: 'Cycle Property',
        meaning: 'In any closed loop (cycle), the strictly heaviest edge can NEVER belong to an MST.',
      },
      {
        term: 'DSU (Union-Find)',
        meaning: 'Tiny helper tracking which vertex belongs to which connected component in nearly O(1) time.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Initialize V Separate Islands',
        detail:
          'Give every vertex its own group (`parent[v] = v`, `rank[v] = 0`). Zero edges have been picked yet.',
      },
      {
        stepTitle: 'Sort All Edges Ascending by Weight',
        detail:
          'Order the entire edge list from smallest weight to largest weight. This O(E log E) sort drives the whole algorithm.',
      },
      {
        stepTitle: 'Check Whether Endpoints Share a Group',
        detail:
          'Take the next cheapest edge `(u, v, w)`. Compute `ru = find(u)` and `rv = find(v)`. If `ru == rv`, `u` and `v` are already connected, so adding `(u, v)` would make a cycle—REJECT it!',
      },
      {
        stepTitle: 'Accept Safe Edge & Merge Groups',
        detail:
          'If `ru != rv`, add `(u, v, w)` to `mst`, add `w` to `totalWeight`, and call `unionSets(ru, rv)` to merge the two groups.',
      },
      {
        stepTitle: 'Stop Early at V - 1 Edges',
        detail:
          'Once `mst` contains `V - 1` edges, all vertices are connected into one MST—stop immediately!',
      },
    ],
    workedDemo: {
      title: 'Kruskal Trace on a 5-Vertex Graph (Target = 4 MST Edges)',
      inputSummary:
        'Vertices {0,1,2,3,4}. Edges sorted by weight: (0,1,1), (1,2,2), (0,2,3), (2,3,4), (1,4,5), (3,4,6)',
      steps: [
        {
          step: 'Sort & Init',
          action: 'Groups = {0},{1},{2},{3},{4}',
          stateAfter: 'mst = [], total = 0',
        },
        {
          step: 'Check (0,1,1)',
          action: 'find(0)=0 != find(1)=1 -> ACCEPT & UNION(0,1)',
          stateAfter: 'Groups: {0,1},{2},{3},{4} · mst=1/4, total=1',
        },
        {
          step: 'Check (1,2,2)',
          action: 'find(1)=0 != find(2)=2 -> ACCEPT & UNION(0,2)',
          stateAfter: 'Groups: {0,1,2},{3},{4} · mst=2/4, total=3',
        },
        {
          step: 'Check (0,2,3)',
          action: 'find(0)=0 == find(2)=0 -> REJECT (forms triangle 0-1-2 cycle)',
          stateAfter: 'Skipped! mst=2/4, total=3',
        },
        {
          step: 'Check (2,3,4)',
          action: 'find(2)=0 != find(3)=3 -> ACCEPT & UNION(0,3)',
          stateAfter: 'Groups: {0,1,2,3},{4} · mst=3/4, total=7',
        },
        {
          step: 'Check (1,4,5)',
          action: 'find(1)=0 != find(4)=4 -> ACCEPT & UNION(0,4)',
          stateAfter: '4/4 edges reached -> STOP! mst={(0,1),(1,2),(2,3),(1,4)}',
        },
      ],
      finalAnswer:
        'MST uses V - 1 = 4 edges with total weight 1 + 2 + 4 + 5 = 12 (last edge (3,4,6) is skipped automatically).',
    },
    whyItWorksAndRules: [
      'Cut Property Example: Suppose {0, 1} is already connected and {2, 3, 4} is separate. Whatever cheapest edge bridges between {0, 1} and {2, 3, 4} is GUARANTEED safe to include in an MST.',
      'Cycle Property Example: On triangle 0-1 (weight 1), 1-2 (weight 2), 0-2 (weight 3), edge (0,2) with weight 3 is strictly heaviest on the cycle—removing it keeps everything connected at lower cost.',
      'Why Not Just Check visited[]? Suppose edges (0,1) and (2,3) were picked—all 4 nodes are "visited"! Next, bridge (1,2) joins {0,1} to {2,3}; `visited` would falsely reject it, whereas DSU correctly sees `find(1) != find(2)`.',
    ],
    whenToUseAndLimits: {
      bestFor:
        'Sparse graphs, edge-list inputs, disconnected graphs (automatically yields a Minimum Spanning Forest), and easy exam hand traces.',
      avoidWhen:
        'Dense graphs (E ≈ V^2) given as an adjacency matrix, where O(V^2) Prim’s avoids sorting E = V^2 edges.',
      timeComplexity: 'O(E log E)',
      spaceComplexity: 'O(V + E)',
      complexityInWords:
        'Sorting E edges takes O(E log E), and all DSU cycle checks take almost linear O(E) time—so sorting dominates.',
    },
  },
  shortPseudocode: KRUSKAL_PSEUDOCODE,
  pseudocodeExplained: toPseudocodeExplained(KRUSKAL_PSEUDOCODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: CLRS-Style Graph (7V, 11E)',
    inputDescription: 'Edges sorted ascending by weight before iterating with DSU.',
    columns: ['Edge (u, v, w)', 'find(u), find(v)', 'Decision', 'MST Edges', 'Total Weight'],
    rows: [
      ['(0, 2, 5)', '0, 2', 'ACCEPT & UNION(0,2)', '1 / 6', '5'],
      ['(3, 4, 5)', '3, 4', 'ACCEPT & UNION(3,4)', '2 / 6', '10'],
      ['(2, 5, 6)', '0, 5', 'ACCEPT & UNION(0,5)', '3 / 6', '16'],
      ['(0, 1, 7)', '0, 1', 'ACCEPT & UNION(0,1)', '4 / 6', '23'],
      ['(1, 4, 7)', '0, 3', 'ACCEPT & UNION(0,3)', '5 / 6', '30'],
      ['(1, 2, 8)', '0, 0', 'REJECT (Cycle)', '5 / 6', '30'],
      ['(3, 5, 8)', '0, 0', 'REJECT (Cycle)', '5 / 6', '30'],
      ['(1, 3, 9)', '0, 0', 'REJECT (Cycle)', '5 / 6', '30'],
      ['(4, 6, 9)', '0, 6', 'ACCEPT & UNION(0,6)', '6 / 6 (Stop)', '39'],
    ],
    conclusion:
      'Stopped early after 6 (= V - 1) MST edges with minimum total weight 39; remaining heavier edges (5,6,11) and (2,3,15) are not needed.',
  },
  examQuestions: [
    {
      id: 'kruskal-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question: 'State the Cut Property and Cycle Property for Minimum Spanning Trees.',
      hint: 'Cut Property guarantees inclusion of a minimum crossing edge; Cycle Property guarantees exclusion of a maximum cycle edge.',
      solutionSteps: [
        'Cut Property: For any partition (S, V - S) of vertices, if edge e is strictly the lightest edge crossing the cut, then e belongs to every MST (and if tied, belongs to at least one MST).',
        'Cycle Property: For any simple cycle C in the graph, if edge e is strictly the heaviest edge on C, then e cannot belong to any MST.',
      ],
      finalAnswer:
        'Minimum-weight crossing edge of any cut is safe (in MST); maximum-weight edge of any cycle is unsafe (never in unique MST).',
    },
    {
      id: 'kruskal-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Why is checking `visited[u] && visited[v]` WRONG for cycle detection in Kruskal’s algorithm?',
      hint: 'Consider two separate edges (0,1) and (2,3) followed by edge (1,2).',
      solutionSteps: [
        'Suppose edges (0,1) w=1 and (2,3) w=2 are accepted first. All four vertices 0, 1, 2, 3 have now been touched ("visited").',
        'Next, edge (1,2) w=3 connects component {0,1} to component {2,3}. It does NOT form a cycle and MUST be added to connect the MST.',
        'Checking visited[1] && visited[2] would falsely reject (1,2). Only DSU find(1) == find(2) accurately detects whether u and v are already in the same component.',
      ],
      finalAnswer:
        'Visited flags cannot distinguish two disconnected components; DSU find(u) == find(v) is required.',
    },
    {
      id: 'kruskal-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Prove why Kruskal’s algorithm runs in O(E log E) even when DSU uses path compression and union by rank.',
      hint: 'Compare sorting cost against E · alpha(V).',
      solutionSteps: [
        'Sorting E edges takes Theta(E log E) comparisons.',
        'At most 2E calls to find() and V - 1 calls to union() occur, costing O((V + E) · alpha(V)) where alpha(V) <= 4 for all practical V.',
        'Since E log E dominates E · alpha(V), total complexity is O(E log E) = O(E log V) because E <= V^2 implies log E <= 2 log V.',
      ],
      finalAnswer: 'O(E log E) (equivalently O(E log V)), dominated by edge sorting.',
    },
    {
      id: 'kruskal-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'If all edge weights in a connected graph are distinct, is the MST unique? What if edge weights can repeat?',
      hint: 'Consider the Cut Property when weights are strictly distinct vs tied.',
      solutionSteps: [
        'If all weights are distinct, every cut has a strictly lightest crossing edge, and every cycle has a strictly heaviest edge, so every greedy choice is forced — the MST is unique.',
        'If edge weights repeat (e.g., a triangle with weights 2, 2, 2), swapping tied edges yields multiple distinct spanning trees with the same minimum total weight.',
      ],
      finalAnswer:
        'Distinct weights guarantee a unique MST; repeated weights can produce multiple MSTs with identical total weight.',
    },
  ],
};

export const PRIMS_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      "Prim's algorithm grows one connected Minimum Spanning Tree outward from a single starting vertex by always grabbing the cheapest wire reaching an outside vertex.",
    keyIdea:
      'Picture starting power lines at one city and expanding the grid: at every step, look at all cables stretching from lit cities to dark cities, and connect the cheapest unlit city next.',
    stepsOverview: [
      'Set key = INF, parent = -1, inMST = false; set key[s] = 0 and push {0, s} into the min-heap.',
      'Pop minimum-weight pair (w, u); if inMST[u] is already true, skip it (stale heap copy).',
      'Mark inMST[u] = true and add w to totalWeight.',
      'For each neighbor (v, wt) not in MST: if wt < key[v], update key[v] = wt, parent[v] = u, and push {wt, v}.',
    ],
    pitfalls: [
      'In C++ `priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>>`, ALWAYS put the WEIGHT first in `{w, v}` so the heap pops the smallest edge weight first.',
      'Because std::priority_queue cannot edit an existing heap item, ALWAYS check `if (inMST[u]) continue;` right after `pq.pop()` to discard outdated copies.',
      'Unlike Dijkstra (which adds `dist[u] + w`), Prim compares ONLY the single wire cost `wt < key[v]`.',
    ],
  },
  complexity: {
    best: 'O((V + E) log V)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V) with min-heap',
    space: 'O(V + E)',
    keyConstraint:
      'Works on undirected connected graphs (including negative edge weights); compares single edge weight `wt < key[v]`, not path sum.',
    examRelevance:
      'Must-code C++ STL min-heap problem and frequent Prim vs Kruskal + Prim vs Dijkstra comparison question.',
    notes:
      'With adjacency list + binary min-heap: up to E pushes take O(E log V) and V pops take O(V log V). On dense graphs (E ≈ V^2), array-scan Prim gives O(V^2).',
  },
  theory: {
    whatIsIt:
      'Prim’s algorithm solves the exact same Minimum Spanning Tree (MST) goal as Kruskal’s—connect every vertex at minimum total edge cost—but builds the tree like a growing snowball. Instead of sorting all edges globally, Prim starts at one vertex `s` and repeatedly adds the single cheapest edge crossing from inside the tree to an outside vertex.',
    realLifeAnalogy:
      'Suppose a power company switches on electricity at City 0. At every round, engineers look ONLY at the cables stretching between already-lit cities and still-dark cities, and turn on the single cheapest cable to light up one more city—repeating until every city has power.',
    keyTerms: [
      {
        term: 'key[v]',
        meaning: 'The cheapest single-edge cost seen so far that connects outside vertex `v` to the MST.',
      },
      {
        term: 'inMST[v]',
        meaning: 'Boolean flag marking whether vertex `v` is already locked into our growing tree.',
      },
      {
        term: 'parent[v]',
        meaning: 'Which inside-MST vertex owns the winning edge into `v` (used to print the MST edges).',
      },
      {
        term: 'Min-Heap pq',
        meaning: 'Priority queue storing `{weight, vertex}` so the cheapest crossing wire is always on top.',
      },
      {
        term: 'Stale Copy',
        meaning: 'An older `{oldWeight, v}` left inside `pq` after we pushed a better `{newWeight, v}`.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Initialize Arrays & Seed Start Vertex s',
        detail:
          'Set `key[0..V-1] = INF`, `parent = -1`, `inMST = false`. Give start vertex `key[s] = 0` and push `(0, s)` into min-heap `pq`.',
      },
      {
        stepTitle: 'Pop Lightest Bridge & Skip Stale Entries',
        detail:
          'Extract the top `(w, u)` from `pq`. If `inMST[u]` is ALREADY true, `u` already joined via a cheaper wire earlier—skip this stale copy!',
      },
      {
        stepTitle: 'Lock u Permanently into MST',
        detail:
          'Mark `inMST[u] = true` and add `w` to `totalWeight` (this edge is guaranteed safe by the Cut Property!).',
      },
      {
        stepTitle: 'Scan Outgoing Neighbors for Cheaper Bridges',
        detail:
          'For each neighbor `(v, wt)` in `adj[u]`: if `v` is outside (`!inMST[v]`) and `wt < key[v]`, save `key[v] = wt`, `parent[v] = u`, and push `(wt, v)`.',
      },
    ],
    workedDemo: {
      title: 'Prim’s Trace on a 5-Vertex Graph Starting at Vertex 0',
      inputSummary:
        'V = 5, start s = 0. Undirected edges: (0,1,2), (0,3,6), (1,2,3), (1,3,8), (1,4,5), (2,4,7), (3,4,9)',
      steps: [
        {
          step: 'Init',
          action: 'key[0]=0, all other keys = INF; pq = [(0, 0)]',
          stateAfter: 'inMST = { }, totalWeight = 0',
        },
        {
          step: 'Pop (0, 0)',
          action: 'Add 0 (root). Check neighbors: key[1]=2(p=0), key[3]=6(p=0)',
          stateAfter: 'inMST = {0}, total = 0, pq = [(2,1), (6,3)]',
        },
        {
          step: 'Pop (2, 1)',
          action: 'Add edge (0-1, w=2). Neighbors: key[2]=3(p=1), key[4]=5(p=1) (skip 3 since 8 > 6)',
          stateAfter: 'inMST = {0,1}, total = 2, pq = [(3,2), (5,4), (6,3)]',
        },
        {
          step: 'Pop (3, 2)',
          action: 'Add edge (1-2, w=3). Neighbor 4: 7 >= key[4]=5 (no update)',
          stateAfter: 'inMST = {0,1,2}, total = 5, pq = [(5,4), (6,3)]',
        },
        {
          step: 'Pop (5, 4)',
          action: 'Add edge (1-4, w=5). Neighbor 3: 9 >= key[3]=6 (no update)',
          stateAfter: 'inMST = {0,1,2,4}, total = 10, pq = [(6,3)]',
        },
        {
          step: 'Pop (6, 3)',
          action: 'Add edge (0-3, w=6). All 5 vertices settled!',
          stateAfter: 'inMST = {0,1,2,3,4}, final totalWeight = 16',
        },
      ],
      finalAnswer:
        'Chosen MST edges: (0-1, w=2), (1-2, w=3), (1-4, w=5), (0-3, w=6). Total MST weight = 16.',
    },
    whyItWorksAndRules: [
      'Why Prim Works (Cut Property): At every pop, S = {vertices with inMST = true} and V - S = {outside vertices}. The min-heap literally pops the lightest edge crossing the cut (S, V - S), which the Cut Property proves is ALWAYS safe.',
      'Prim vs. Dijkstra (1-Line Difference!): Prim tests `wt < key[v]` (single bridge weight); Dijkstra tests `dist[u] + wt < dist[v]` (total cumulative distance from start `s`). Notice BOTH share the exact same min-heap C++ skeleton!',
      'Prim vs. Kruskal: Use Kruskal when given an edge list or sparse graph; use Prim (array scan O(V^2)) when the graph is very dense (many edges) or you already built an adjacency list.',
    ],
    whenToUseAndLimits: {
      bestFor:
        'Adjacency-list graphs, dense graphs (with O(V^2) scan), and when a single connected tree starting from a given root is desired.',
      avoidWhen:
        'Disconnected graphs (running Prim from vertex 0 only spans 0’s component, whereas Kruskal finds a Spanning Forest for every component automatically).',
      timeComplexity: 'O((V + E) log V)',
      spaceComplexity: 'O(V + E)',
      complexityInWords:
        'Every vertex enters/exits the heap cleanly and each edge pushes at most once, costing O(log V) per heap push/pop.',
    },
  },
  shortPseudocode: PRIMS_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1 - 3',
      title: '1. Initialize Arrays & Seed Start Vertex',
      explanation:
        'Mark every vertex outside (`inMST = false`) with `key = INF` and no `parent`. Set `key[s] = 0` so vertex `s` pops out of `pq` first.',
    },
    {
      lines: '4 - 7',
      title: '2. Pop Cheapest Wire & Lock Vertex Into MST',
      explanation:
        'Pop the smallest `{w, u}` from the min-heap. If `inMST[u]` is ALREADY true, discard this outdated heap copy (`continue`). Otherwise lock `u` into the tree and add `w` to `totalWeight`.',
    },
    {
      lines: '8 - 11',
      title: '2b. Update Neighbor Keys (Single Edge Cost Only)',
      explanation:
        'For each neighbor `v` still outside the tree, if the edge `(u, v)` of weight `wt` beats `key[v]`, save `key[v] = wt`, `parent[v] = u`, and push `{wt, v}` into `pq`.',
    },
    {
      lines: '12 - 14',
      title: '3. Print MST Edges & Return Total Weight',
      explanation:
        'After `pq` empties, loop through `v = 0..V-1` and print `(parent[v], v)` with weight `key[v]` for every vertex except root `s`, then return `totalWeight`.',
    },
  ],
  cppCode: toPlainCodeLines(PRIMS_CPP_CODE, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(PRIMS_CPP_CODE, true).join('\n'),
  cppExplained: toCppExplained(PRIMS_CODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: CLRS-Style Graph (7V, 11E, Start = 0)',
    inputDescription: 'Trace popping min-key vertex u from pq and relaxing adjacent keys.',
    columns: ['Step (Pop u)', 'Edge Added', 'key[] Updates', 'MST Weight'],
    rows: [
      ['Init', '-', 'key[0]=0, others=INF', '0'],
      ['Pop (0, 0)', 'root = 0', 'key[1]=7(p=0), key[2]=5(p=0)', '0'],
      ['Pop (5, 2)', '(0, 2, 5)', 'key[3]=15(p=2), key[5]=6(p=2)', '5'],
      ['Pop (6, 5)', '(2, 5, 6)', 'key[3]=8(p=5), key[6]=11(p=5)', '11'],
      ['Pop (7, 1)', '(0, 1, 7)', 'key[4]=7(p=1)', '18'],
      ['Pop (7, 4)', '(1, 4, 7)', 'key[3]=5(p=4), key[6]=9(p=4)', '25'],
      ['Pop (5, 3)', '(4, 3, 5)', 'all neighbors checked', '30'],
      ['Pop (9, 6)', '(4, 6, 9)', 'all vertices in MST (skip remaining stale)', '39'],
    ],
    conclusion:
      'Prim produces the exact same MST total weight 39 as Kruskal using 6 edges: (0,2), (2,5), (0,1), (1,4), (4,3), (4,6).',
  },
  examQuestions: [
    {
      id: 'prim-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Why do we write `priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;` and push `{w, v}` (weight first) in C++ Prim’s?',
      hint: 'std::priority_queue pops the LARGEST element by default and compares `pair` objects by `.first` before `.second`.',
      solutionSteps: [
        'By default, `priority_queue<pair<int, int>>` is a MAX-heap that puts the largest pair at `pq.top()`.',
        'Passing `greater<pair<int, int>>` reverses the comparator into a MIN-heap so the smallest pair sits at `pq.top()`.',
        'Storing `{weight, vertex}` puts the edge weight in `.first`, guaranteeing C++ sorts by smallest edge weight rather than vertex ID.',
      ],
      finalAnswer:
        '`greater<pair<int, int>>` creates a min-heap instead of a max-heap, and placing weight in `.first` pops the lightest edge first.',
    },
    {
      id: 'prim-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Explain why `if (inMST[u]) continue;` is required in STL priority_queue Prim’s algorithm, and how it replaces textbook Decrease-Key.',
      hint: 'Think about what happens when key[v] improves from 15 to 8 and then to 5.',
      solutionSteps: [
        'C++ `priority_queue` does not support modifying an entry already sitting inside the heap (no decrease-key).',
        'Instead, each successful key update pushes a fresh `{wt, v}` pair, leaving older larger pairs for `v` inside the queue.',
        'When `v` is first popped with its smallest weight and `inMST[v]` becomes `true`, any older copy popped later must be skipped via `if (inMST[u]) continue;` so `v` is never counted twice.',
      ],
      finalAnswer:
        'It discards stale heap entries left behind because std::priority_queue lacks decrease-key.',
    },
    {
      id: 'prim-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'What is the key algorithmic difference between Prim’s key update and Dijkstra’s relaxation step?',
      hint: 'Compare `wt < key[v]` vs `dist[u] + w < dist[v]`.',
      solutionSteps: [
        'Prim minimizes the total weight of the spanning tree, so each vertex `v` tracks only the lightest single edge connecting it to the MST: `if (!inMST[v] && wt < key[v]) key[v] = wt;`.',
        'Dijkstra minimizes cumulative distance from source `s`, so it tests `if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;`.',
      ],
      finalAnswer:
        'Prim compares single edge weight (`wt < key[v]`); Dijkstra compares cumulative path length (`dist[u] + w < dist[v]`).',
    },
    {
      id: 'prim-q4',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Compare Prim’s and Kruskal’s algorithms: when would you prefer one over the other?',
      hint: 'Consider sparse vs dense graphs and graph representation (edge list vs adjacency list).',
      solutionSteps: [
        'Kruskal sorts E edges in O(E log E) and shines when edges are given as an edge list or the graph is sparse; it also handles disconnected graphs automatically (producing a spanning forest).',
        'Prim uses an adjacency list + min-heap in O((V + E) log V), or an unindexed O(V^2) array scan on dense graphs without heap overhead, making O(V^2) Prim faster than O(E log E) Kruskal when E = Theta(V^2).',
      ],
      finalAnswer:
        'Prefer Kruskal on sparse / disconnected / edge-list graphs; prefer Prim on dense adjacency-matrix/list graphs.',
    },
  ],
};
