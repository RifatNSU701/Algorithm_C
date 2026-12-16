import type { TopicStudyData } from '@/types/study';

export const ADJACENCY_LIST_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'An Adjacency List stores a graph as one small dynamic list per vertex instead of a huge V x V grid, saving massive memory on sparse graphs.',
    keyIdea:
      'Think of a contacts list on your phone: instead of saving a giant spreadsheet of every person on Earth with "Yes/No" blanks, each person keeps a short list of only their actual friends.',
    stepsOverview: [
      'Create n empty lists: vector<vector<int>> adj(n) or vector<vector<Edge>> adj(n).',
      'Read each edge (u, v, w) and push {v, w} into adj[u].',
      'If the graph is undirected, also push {u, w} into adj[v].',
      'Loop through adj[u] to visit only u’s real neighbors in O(deg(u)) time.',
    ],
    pitfalls: [
      'Forgetting the second push_back(u) on undirected graphs turns the structure into a directed graph.',
      'Using 1-based input vertices without either allocating size n + 1 or subtracting 1 causes out-of-bounds access.',
      'Checking if a specific edge (u, v) exists takes O(deg(u)) time rather than O(1) like an adjacency matrix.',
    ],
  },
  complexity: {
    best: 'O(V + E)',
    average: 'O(V + E) build & full traversal',
    worst: 'O(V + E) build · O(deg(u)) edge check',
    space: 'O(V + E) (vs O(V^2) Matrix)',
    keyConstraint: 'Supports directed, undirected, positive, or negative weights; checking if one edge (u, v) exists takes O(deg(u)).',
    examRelevance: 'Required foundational C++ input representation for BFS, DFS, Prim, and Dijkstra.',
    notes:
      'Directed graphs store E entries across all lists; undirected graphs store 2E entries (Handshaking Lemma).',
  },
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
        'Adjacency Matrix requires V x V = 10,000 x 10,000 = 100,000,000 cells regardless of E (over 99.9% are zeros).',
        'Even at 4 bytes per int, the matrix needs ~400 MB while the adjacency list uses under 1 MB.',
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
      hint: 'Each directed edge contributes to out-degree once; each undirected edge contributes to both endpoints.',
      solutionSteps: [
        'In a directed graph, edge (u -> v) is pushed only into adj[u], so sum_u |adj[u]| = sum_u outdeg(u) = E.',
        'In an undirected graph, edge (u, v) is pushed into both adj[u] and adj[v], so sum_u |adj[u]| = sum_u deg(u) = 2E (Handshaking Lemma).',
      ],
      finalAnswer: '(a) E entries; (b) 2E entries.',
    },
    {
      id: 'adj-q3',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Write the clean C++ STL structure and input loop for a weighted directed graph with n vertices (0-indexed) and m edges.',
      hint: 'Define struct Edge { int to, weight; }; and push only into adj[u].',
      solutionSteps: [
        'Declare struct Edge { int to, weight; }; above main().',
        'Initialize vector<vector<Edge>> adj(n); after reading n and m.',
        'Loop m times reading int u, v, w; and execute adj[u].push_back({v, w}); (no reverse push since directed).',
      ],
      finalAnswer:
        'struct Edge { int to, weight; }; vector<vector<Edge>> adj(n); with adj[u].push_back({v, w}); inside the m-edge loop.',
    },
    {
      id: 'adj-q4',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'When is an Adjacency Matrix actually preferred over an Adjacency List?',
      hint: 'Think about edge-lookup frequency O(1) vs O(deg(u)) and dense graphs where E approaches V^2.',
      solutionSteps: [
        'When the algorithm repeatedly checks whether edge (u, v) exists in O(1) time (e.g., Floyd–Warshall updates dist[i][j] directly in O(1)).',
        'When the graph is dense (E = Theta(V^2)), because both structures take Theta(V^2) space and a flat 2D array avoids pointer/vector overhead.',
      ],
      finalAnswer:
        'Dense graphs (E ≈ V^2) or algorithms needing O(1) edge-presence/weight lookups (such as Floyd–Warshall).',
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
      'Always sort ALL edges first; skipping the sort step violates the greedy safe-edge guarantee.',
      'Do not check visited[u] && visited[v] to detect cycles! Two already-visited vertices can belong to two separate components that still need to be merged — DSU find(u) == find(v) is mandatory.',
      'For a disconnected graph, Kruskal produces a Minimum Spanning Forest with fewer than V - 1 edges.',
    ],
  },
  complexity: {
    best: 'O(E log E)',
    average: 'O(E log E)',
    worst: 'O(E log E)',
    space: 'O(V + E)',
    keyConstraint: 'Works with negative edge weights too; undirected graphs only (returns a spanning forest if disconnected).',
    examRelevance: 'Classic dry-run trace question testing sorted edge selection plus Cut/Cycle Property proofs.',
    notes:
      'Sorting E edges costs O(E log E) = O(E log V). All DSU operations together take O(E · alpha(V)) ≈ O(E).',
  },
  dryRun: {
    title: 'Worked Trace: CLRS-Style Graph (7V, 11E)',
    inputDescription:
      'Edges sorted ascending by weight before iterating with DSU.',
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
      question:
        'State the Cut Property and Cycle Property for Minimum Spanning Trees.',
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
        'Prove why Kruskal’s algorithm dominates in O(E log E) even when DSU uses path compression and union by rank.',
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
      'Set key = INF, parent = -1, inMST = false; set key[start] = 0 and push {start, 0} to min-heap.',
      'Pop minimum vertex u; if inMST[u] is already true, skip it (stale heap entry).',
      'Mark inMST[u] = true and add key[u] to total MST weight.',
      'For each neighbor (v, w) not in MST: if w < key[v], update key[v] = w, parent[v] = u, and push {v, w}.',
    ],
    pitfalls: [
      'In C++ std::priority_queue, there is no decrease-key! Pushing a better {v, w} leaves older entries in the heap, so you MUST check `if (inMST[u]) continue;` right after `pq.pop()`.',
      'In operator<(const Node& o) const, C++ priority_queue is a MAX-heap by default — use `return w > o.w;` (greater-than!) so the smallest weight sits at `pq.top()`.',
      'Unlike Dijkstra (which stores total path distance dist[u] + w), Prim compares only the single edge weight `w < key[v]`.',
    ],
  },
  complexity: {
    best: 'O((V + E) log V)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V) with min-heap',
    space: 'O(V + E)',
    keyConstraint: 'Handles negative weights (undirected connected graph); compares single edge w < key[v], NOT cumulative path cost.',
    examRelevance: 'Must-code C++ STL min-heap problem and frequent Prim vs. Kruskal comparison topic.',
    notes:
      'With an adjacency list and binary min-heap, up to E pushes take O(E log V) and V pops take O(V log V). On dense graphs (E ≈ V^2), an array scan gives O(V^2).',
  },
  dryRun: {
    title: 'Worked Trace: CLRS-Style Graph (7V, 11E, Start = 0)',
    inputDescription:
      'Trace popping min-key vertex u from pq and relaxing adjacent keys.',
    columns: ['Step (Pop u)', 'Edge Added', 'key[] Updates', 'MST Weight'],
    rows: [
      ['Init', '-', 'key[0]=0, others=INF', '0'],
      ['Pop 0 (w=0)', 'root = 0', 'key[1]=7(p=0), key[2]=5(p=0)', '0'],
      ['Pop 2 (w=5)', '(0, 2, 5)', 'key[3]=15(p=2), key[5]=6(p=2)', '5'],
      ['Pop 5 (w=6)', '(2, 5, 6)', 'key[3]=8(p=5), key[6]=11(p=5)', '11'],
      ['Pop 1 (w=7)', '(0, 1, 7)', 'key[4]=7(p=1)', '18'],
      ['Pop 4 (w=7)', '(1, 4, 7)', 'key[3]=5(p=4), key[6]=9(p=4)', '25'],
      ['Pop 3 (w=5)', '(4, 3, 5)', 'all neighbors checked', '30'],
      ['Pop 6 (w=9)', '(4, 6, 9)', 'all vertices in MST (skip stale)', '39'],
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
        'Why do we write `return w > o.w;` inside `struct Node` when using `priority_queue<Node>` in C++?',
      hint: 'std::priority_queue pops the element considered "largest" by operator<.',
      solutionSteps: [
        'C++ std::priority_queue is a max-heap by default: it keeps the element that compares greatest under `<` at `top()`.',
        'Defining `bool operator<(const Node& o) const { return w > o.w; }` reverses the ordering so a node with smaller `w` is treated as higher priority and placed at `top()`.',
      ],
      finalAnswer:
        'std::priority_queue is a max-heap by default; `w > o.w` reverses `<` to turn it into a min-heap.',
    },
    {
      id: 'prim-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Explain why `if (inMST[u]) continue;` is required in STL priority_queue Prim’s algorithm, and how it differs from textbook Decrease-Key.',
      hint: 'Think about what happens when key[v] is updated from 15 to 8 and then to 5.',
      solutionSteps: [
        'C++ priority_queue does not support modifying an element already inside the heap (no decrease-key).',
        'Instead, each successful relaxation pushes a fresh `{v, w}` pair, leaving older larger pairs for `v` in the queue.',
        'When `v` is first popped with its minimum weight and `inMST[v]` becomes `true`, any older copy popped later must be ignored via `if (inMST[u]) continue;` to avoid adding duplicate edges or extra weight.',
      ],
      finalAnswer:
        'It discards stale heap entries left behind because std::priority_queue lacks decrease-key.',
    },
    {
      id: 'prim-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'What is the key algorithmic difference between Prim’s relaxation step and Dijkstra’s relaxation step?',
      hint: 'Compare `w < key[v]` vs `dist[u] + w < dist[v]`.',
      solutionSteps: [
        'Prim minimizes the total weight of the spanning tree, so each vertex v tracks only the lightest single edge connecting it to the MST: `if (!inMST[v] && w < key[v]) key[v] = w;`.',
        'Dijkstra minimizes the cumulative path cost from the source s, so it tests `if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;`.',
      ],
      finalAnswer:
        'Prim compares single edge weight (`w < key[v]`); Dijkstra compares cumulative path length (`dist[u] + w < dist[v]`).',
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
        'Prim uses an adjacency list + min-heap in O((V + E) log V), or an unindexed O(V^2) scan on dense graphs without heap overhead, making O(V^2) Prim faster than O(E log E) Kruskal when E = Theta(V^2).',
      ],
      finalAnswer:
        'Use Kruskal on sparse/edge-list graphs or disconnected forests; use Prim (especially O(V^2) array variant) on dense graphs.',
    },
  ],
};
