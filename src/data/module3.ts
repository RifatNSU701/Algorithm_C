import type { TopicStudyData } from '@/types/study';

export const PERMUTATION_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Permutation Generation recursively constructs every distinct ordering of n elements by deciding one position at a time from index 0 to n - 1 and restoring state upon returning (backtracking).',
    keyIdea:
      'There are n choices for position 0, (n - 1) remaining choices for position 1, ..., and 1 choice for position n - 1, yielding n! leaves. Two classic implementations exist: Swap-in-Place (O(n) extra space) and Used-Boolean-Array (preserves lexicographical order cleanly).',
    stepsOverview: [
      'Base case: when recursion depth idx == n, record the complete arrangement as a valid permutation.',
      'Swap-in-Place: for i from idx to n - 1, swap s[idx] and s[i], recurse on idx + 1, then swap back to restore s before the next iteration.',
      'Used-Boolean-Array: for i from 0 to n - 1, skip if used[i] is true; otherwise set used[i] = true, append s[i] to cur, recurse, then pop_back and reset used[i] = false.',
    ],
    pitfalls: [
      'Forgetting the undo step (second swap `swap(s[idx], s[i])` or `used[i] = false; cur.pop_back();`) corrupts sibling branches with leftover state.',
      'In Swap-in-Place, looping `i` from `0` instead of `idx` breaks the fixed prefix `0..idx-1` and emits invalid duplicates.',
      'If the input string contains duplicate characters (e.g., "AAB"), basic backtracking generates duplicate leaves unless guarded with sorting + skip logic.',
    ],
  },
  complexity: {
    best: 'O(n · n!)',
    average: 'O(n · n!)',
    worst: 'O(n · n!)',
    space: 'O(n) recursion stack (+ O(n) used[] if used-array)',
    notes:
      'There are n! output permutations, each of length n (costing O(n) to copy/print), plus at most n * n! internal calls.',
  },
  dryRun: {
    title: 'Worked Trace: State-Space Tree for "ABC" (Swap-in-Place)',
    inputDescription:
      'Trace solve(s = "ABC", idx = 0) through all 3! = 6 leaves.',
    columns: ['Call / Action', 'idx', 'i', 'Array State', 'Event'],
    rows: [
      ['solve("ABC", 0)', '0', '-', 'A B C', 'Root of tree'],
      ['swap(0, 0) -> solve(1)', '1', '0', '[A] B C', 'Fix A at index 0'],
      ['swap(1, 1) -> solve(2)', '2', '1', '[A B] C', 'Fix B at index 1'],
      ['swap(2, 2) -> solve(3)', '3', '2', 'A B C', 'Leaf #1 emitted: ABC'],
      ['backtrack idx=1, swap(1, 2)', '2', '2', '[A C] B', 'Fix C at index 1 -> Leaf #2: ACB'],
      ['backtrack idx=0, swap(0, 1)', '1', '1', '[B] A C', 'Fix B at index 0 -> Leaves: BAC, BCA'],
      ['backtrack idx=0, swap(0, 2)', '1', '2', '[C] B A', 'Fix C at index 0 -> Leaves: CBA, CAB'],
    ],
    conclusion:
      'All 3! = 6 permutations {ABC, ACB, BAC, BCA, CBA, CAB} are visited and array restores cleanly to "ABC".',
  },
  examQuestions: [
    {
      id: 'perm-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Why is the time complexity of generating all permutations of n distinct items O(n · n!) rather than just O(n!)?',
      hint: 'Count both the number of leaves and the work done at each leaf (copying/printing length n) or across all edges of the recursion tree.',
      solutionSteps: [
        'The recursion tree has n! leaves, and outputting/copying each permutation of length n takes Theta(n) work -> Theta(n · n!).',
        'Equivalently, the number of tree nodes at depth k is n! / (n - k)!, summing across k = 0..n to at most e · n! nodes, and at each leaf we spend O(n) to emit the result.',
      ],
      finalAnswer: 'O(n · n!) because there are n! permutations and each takes O(n) work to construct/copy.',
    },
    {
      id: 'perm-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Compare Swap-in-Place vs Used-Boolean-Array permutation generation: which produces sorted lexicographical output for "ABC" and why?',
      hint: 'Trace the 3rd branch at idx = 0 for Swap-in-Place ("ABC" -> swap(0, 2) -> "CBA").',
      solutionSteps: [
        'In Swap-in-Place, swapping index 0 and index 2 of "ABC" gives "CBA", placing B before A in the remaining suffix — so the outputs are ABC, ACB, BAC, BCA, CBA, CAB (CBA comes before CAB, not lexicographical).',
        'In Used-Boolean-Array, if the input is sorted ("ABC") and the loop scans i = 0..n-1 left to right, the remaining unused elements always stay in sorted order, guaranteeing strictly lexicographical output.',
      ],
      finalAnswer:
        'Used-Boolean-Array preserves lexicographical order on sorted input; Swap-in-Place does not (e.g., CBA before CAB).',
    },
    {
      id: 'perm-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'In Swap-in-Place C++, why must `swap(s[idx], s[i]);` be called a second time right after the recursive call `solve(s, idx + 1)`?',
      hint: 'Think about what `s` would look like in iteration `i + 1` if we did not undo the swap from iteration `i`.',
      solutionSteps: [
        'Because `s` is passed by reference (or modified in-place), recursive calls rearrange indices idx..n-1.',
        'Restoring `swap(s[idx], s[i])` returns `s` to the exact snapshot before choosing `s[i]` for position `idx`, ensuring the next iteration `i + 1` branches cleanly from the parent state.',
      ],
      finalAnswer:
        'To restore the parent array state (backtracking) so subsequent loop iterations swap the intended original elements.',
    },
    {
      id: 'perm-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'How many internal + leaf nodes exist in the complete recursion tree for n = 4 (stopping at base case idx == 4)?',
      hint: 'Sum P(4, k) = 4! / (4 - k)! for k = 0, 1, 2, 3, 4.',
      solutionSteps: [
        'Depth 0 (root): 1 node.',
        'Depth 1: 4 nodes.',
        'Depth 2: 4 x 3 = 12 nodes.',
        'Depth 3: 4 x 3 x 2 = 24 nodes.',
        'Depth 4 (leaves): 4! = 24 nodes.',
        'Total nodes = 1 + 4 + 12 + 24 + 24 = 65 nodes.',
      ],
      finalAnswer: '65 total tree nodes (including 24 leaf permutations).',
    },
  ],
};

export const N_QUEENS_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'The N-Queens problem places N chess queens on an N x N board such that no two queens attack each other horizontally, vertically, or diagonally.',
    keyIdea:
      'Place exactly one queen per row (eliminating row conflicts by construction). At row r, try columns c = 0..N-1 and prune immediately in O(1) time if column c, main diagonal (r - c), or anti-diagonal (r + c) is already occupied.',
    stepsOverview: [
      'Process one row at a time starting from row = 0.',
      'For each column c from 0 to N - 1, check if column c, main diagonal (r - c + N - 1), and anti-diagonal (r + c) are free.',
      'If safe: place queen at (r, c), mark the 3 attack trackers true, and recurse to row + 1.',
      'If unsafe: prune the branch immediately (X Conflict) without recursing into row + 1.',
      'Upon returning from row + 1, remove the queen and unmark the 3 trackers (backtrack).',
    ],
    pitfalls: [
      'Main diagonal index `row - col` can be negative! Always shift it by `+ (N - 1)` when indexing an array of size `2 * N - 1`.',
      'Scanning the entire board inside `isSafe()` takes O(N) per check; using `cols[]`, `diag1[]`, and `diag2[]` boolean arrays makes `isSafe()` O(1).',
      'N-Queens has 0 solutions for N = 2 and N = 3, 2 solutions for N = 4, and 10 solutions for N = 5.',
    ],
  },
  complexity: {
    best: 'O(N!) upper bound',
    average: 'Much smaller than N! due to diagonal pruning',
    worst: 'O(N!) recursive placements (vs O(N^N) brute force)',
    space: 'O(N) for col/diagonal arrays and recursion stack',
    notes:
      'Even restricting to one queen per row without diagonal pruning tests N! permutations; pruning invalid diagonals eliminates most subtrees high up in the state-space tree.',
  },
  dryRun: {
    title: 'Worked Trace: First Solution for 4-Queens (N = 4)',
    inputDescription:
      'Place queens row-by-row (0..3) with columns 0..3.',
    columns: ['Step', 'Board (row -> col)', 'Attempted (r, c)', 'Check Result', 'Action'],
    rows: [
      ['1', '[-, -, -, -]', '(0, 0)', 'Safe', 'Place Q@(0,0), descend row 1'],
      ['2', '[0, -, -, -]', '(1, 0), (1, 1)', 'Col 0 / Diag conflict', 'Pruned (X)'],
      ['3', '[0, -, -, -]', '(1, 2)', 'Safe', 'Place Q@(1,2), descend row 2'],
      ['4', '[0, 2, -, -]', '(2, 0..3)', 'All 4 cols conflict!', 'Backtrack to row 1'],
      ['5', '[0, -, -, -]', '(1, 3)', 'Safe', 'Place Q@(1,3), descend row 2'],
      ['6', '[0, 3, -, -]', '(2, 1)', 'Safe', 'Place Q@(2,1), descend row 3'],
      ['7', '[0, 3, 1, -]', '(3, 0..3)', 'All 4 cols conflict!', 'Dead end -> backtrack to row 0!'],
      ['8', '[1, -, -, -]', '(0, 1)', 'Safe', 'Try Q@(0,1)'],
      ['9', '[1, 3, 0, 2]', '(1,3)->(2,0)->(3,2)', 'All safe!', 'Solution #1 Found: [1, 3, 0, 2]'],
    ],
    conclusion:
      'First valid 4-Queens placement is [1, 3, 0, 2] (0-indexed columns for rows 0..3). Mirror image [2, 0, 3, 1] is Solution #2.',
  },
  examQuestions: [
    {
      id: 'nq-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Why do cells on the same main diagonal share the same `row - col` value, and cells on the same anti-diagonal share `row + col`?',
      hint: 'Check what happens to row and col when stepping down-right (+1, +1) vs down-left (+1, -1).',
      solutionSteps: [
        'Moving one step down-right increments both row and col by +1: `(row + 1) - (col + 1) = row - col` stays invariant.',
        'Moving one step down-left increments row by +1 and decrements col by -1: `(row + 1) + (col - 1) = row + col` stays invariant.',
        'Since `row - col` spans `[-(N-1), +(N-1)]`, adding `N - 1` maps it cleanly to `0 .. 2N - 2`.',
      ],
      finalAnswer:
        'Down-right (+1, +1) preserves `row - col`; down-left (+1, -1) preserves `row + col`.',
    },
    {
      id: 'nq-q2',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'For N = 4, compare the search space size of (a) brute-force placements anywhere, (b) one queen per row (N^N), (c) permutation of columns (N!), and (d) backtracking with bounding.',
      hint: 'Compute C(16, 4), 4^4, and 4! vs pruned 4-Queens nodes.',
      solutionSteps: [
        'Arbitrary 4 cells on 16 squares: C(16, 4) = 1,820.',
        'One queen per row without pruning: 4^4 = 256 leaves.',
        'Permutation of distinct columns: 4! = 24 leaves.',
        'Backtracking with column + diagonal pruning explores only ~17 safe partial placements (vs 256 row-wise leaves) to find both solutions.',
      ],
      finalAnswer:
        'C(16,4)=1820 > 4^4=256 > 4!=24 > backtracking pruned tree (~17 valid states).',
    },
    {
      id: 'nq-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'How many solutions exist for N = 1, 2, 3, and 4? Why do N = 2 and N = 3 fail?',
      hint: 'Try placing 2 queens on a 2x2 or 3 queens on a 3x3 board.',
      solutionSteps: [
        'N = 1: 1 solution (trivial 1x1).',
        'N = 2: 0 solutions — any cell on row 0 attacks the entire row 1 (col + diagonal cover both squares).',
        'N = 3: 0 solutions — placing a corner at (0,0) leaves only (1,2) in row 1, which attacks (2,1) and (2,2), while (2,0) shares column 0 with (0,0). Placing center (0,1) blocks all of row 1.',
        'N = 4: 2 solutions ([1, 3, 0, 2] and [2, 0, 3, 1]).',
      ],
      finalAnswer: 'N=1: 1, N=2: 0, N=3: 0, N=4: 2.',
    },
    {
      id: 'nq-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'In C++ backtracking for N-Queens, what changes if we want ALL solutions vs stopping at the FIRST solution?',
      hint: 'Think about the return type of `solve(row)` (`void` vs `bool`).',
      solutionSteps: [
        'For ALL solutions: `void solve(int row)` records the solution at `row == n`, returns, and continues the `for (int col = 0; col < n; col++)` loop after unmarking.',
        'For FIRST solution only: `bool solve(int row)` returns `true` at `row == n`, and inside the loop checks `if (solve(row + 1)) return true;` to unwind immediately without exploring remaining branches.',
      ],
      finalAnswer:
        'Use `void` to collect all solutions; use `bool` returning `true` immediately when the recursive call succeeds to stop at the first solution.',
    },
  ],
};

export const GRAPH_COLORING_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'The m-Coloring problem decides whether every vertex of an undirected graph can be assigned one of m colors such that no two adjacent vertices share the same color.',
    keyIdea:
      'Order vertices 0 .. V - 1. At vertex v, test colors 1 .. m in sequence; a color c is safe iff no already-colored neighbor u of v has color[u] == c. If all m colors conflict, backtrack to vertex v - 1 and try its next color.',
    stepsOverview: [
      'Initialize color[0..V-1] = 0 (uncolored).',
      'At vertex v: if v == V, all vertices are validly colored -> return true (solution found).',
      'For color c = 1 to m: check all neighbors u of v; if color[u] == c, prune color c immediately.',
      'If safe: assign color[v] = c and recurse to graphColoring(v + 1).',
      'If recursion returns false, reset color[v] = 0 (backtrack) and try c + 1.',
    ],
    pitfalls: [
      'If a graph contains a clique of size k (such as a triangle K3 or 4-clique K4), its chromatic number chi(G) >= k, so any m < k is guaranteed to fail.',
      'Do not forget to reset `color[v] = 0` when backtracking; leaving an old color behind causes false neighbor conflicts on alternate paths.',
      'Finding the exact minimum chromatic number chi(G) is NP-Hard in general, though bipartite check (m = 2) takes linear O(V + E) time via BFS/DFS.',
    ],
  },
  complexity: {
    best: 'O(V · (V + E)) when greedy first colors succeed without conflict',
    average: 'Depends strongly on graph density and m vs chi(G)',
    worst: 'O(m^V) (exponential state-space tree of branching factor m and depth V)',
    space: 'O(V) for color[] array and recursion stack',
    notes:
      'Each node at level v can branch into at most m colors, giving at most 1 + m + m^2 + ... + m^V = O(m^V) states in the worst case.',
  },
  dryRun: {
    title: 'Worked Trace: 4-Vertex Triangle Graph (0-1-2 + 1-3, 2-3)',
    inputDescription:
      'Compare m = 2 (fails on vertex 2) vs m = 3 (succeeds). Colors: C1=Coral, C2=Sky, C3=Mint.',
    columns: ['m', 'v = 0', 'v = 1', 'v = 2', 'v = 3', 'Outcome'],
    rows: [
      ['m = 2', 'C1', 'C2 (adj 0!=C1)', 'C1 conflicts v0; C2 conflicts v1 -> Backtrack!', '-', 'FAILS (χ(G) = 3 > 2)'],
      ['m = 3', 'C1', 'C2', 'C3 (adj 0,1 safe)', 'C1 (adj 1=C2, 2=C3 safe!)', 'VALID: [C1, C2, C3, C1]'],
    ],
    conclusion:
      'Because vertices {0, 1, 2} form a triangle (K3), chromatic number chi(G) = 3: m = 2 always fails after backtracking, while m = 3 finds [C1, C2, C3, C1].',
  },
  examQuestions: [
    {
      id: 'gc-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Define the chromatic number chi(G) and give chi(G) for: (a) a tree with V >= 2, (b) an even cycle C_6, (c) an odd cycle C_5, and (d) complete graph K_4.',
      hint: 'Trees and even cycles are bipartite; odd cycles need one extra color.',
      solutionSteps: [
        'Chromatic number chi(G) is the minimum number of colors m needed for a valid vertex coloring of G.',
        '(a) Tree (V >= 2): bipartite -> chi = 2.',
        '(b) Even cycle C_6: alternates C1, C2 cleanly -> chi = 2.',
        '(c) Odd cycle C_5: last vertex touches both ends -> chi = 3.',
        '(d) Complete graph K_4: every vertex is adjacent to every other -> chi = 4.',
      ],
      finalAnswer: 'chi(Tree) = 2, chi(C_6) = 2, chi(C_5) = 3, chi(K_4) = 4.',
    },
    {
      id: 'gc-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Explain why 2-Coloring can be solved in polynomial O(V + E) time while 3-Coloring is NP-Complete with worst-case O(3^V) backtracking.',
      hint: 'Once you color one vertex in a connected component for m = 2, what happens to all neighbors?',
      solutionSteps: [
        'For m = 2, assigning color 1 to a start vertex FORCES every neighbor to be color 2, their neighbors to be color 1, and so on — zero branching choices exist, so one BFS/DFS pass checks 2-colorability in O(V + E).',
        'For m >= 3, a vertex adjacent to color 1 still has 2 valid choices {2, 3}, creating exponential branching decisions across the graph.',
      ],
      finalAnswer:
        'm = 2 has forced deterministic neighbor colors (BFS bipartite check in O(V + E)); m >= 3 requires branching search (NP-Complete).',
    },
    {
      id: 'gc-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'In the m-Coloring state-space tree for V vertices and m colors, how many nodes are in the unpruned tree?',
      hint: 'Sum geometric series 1 + m + m^2 + ... + m^V.',
      solutionSteps: [
        'Depth 0 has 1 root, depth 1 has m nodes, ..., depth V has m^V leaves.',
        'Total nodes = (m^(V+1) - 1) / (m - 1) = Theta(m^V).',
        'Each `isSafe(v, c)` check takes O(deg(v)) <= O(V), giving O(V · m^V) worst-case time.',
      ],
      finalAnswer: '(m^(V+1) - 1) / (m - 1) = Theta(m^V) nodes.',
    },
    {
      id: 'gc-q4',
      difficulty: 'Hard',
      marks: '4 Marks',
      question:
        'Name one vertex-ordering heuristic that dramatically reduces backtracking in m-Coloring.',
      hint: 'Which vertices are hardest to color later if left unconstrained?',
      solutionSteps: [
        'Largest Degree First (Welsh–Powell) orders vertices by decreasing degree so heavily constrained hubs are colored near the top of the tree.',
        'Minimum Remaining Values (MRV / DSATUR) dynamically picks the uncolored vertex with the fewest remaining valid colors, detecting conflicts much earlier.',
      ],
      finalAnswer:
        'Color highest-degree vertices first (Welsh–Powell) or fewest remaining legal colors (MRV / DSATUR).',
    },
  ],
};

export const KNAPSACK_BB_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Branch & Bound solves 0/1 Knapsack by exploring the binary decision tree (Include vs Exclude each item) while computing a Fractional Knapsack Upper Bound (UB) at every node to prune branches that cannot beat the best feasible profit found so far.',
    keyIdea:
      'Always sort items by descending value-to-weight ratio (v_i / w_i) first. For any node with current weight W and profit P, greedily pack remaining items (including a fraction of the first item that overflows) to get an optimistic upper bound UB. If W > Cap (infeasible) or UB <= bestProfit, prune the entire subtree immediately.',
    stepsOverview: [
      'Sort all n items in descending order of ratio v_i / w_i.',
      'Compute root node (level = -1, W = 0, P = 0) upper bound UB and insert into live node container (Max-Heap for Best-First, Queue for FIFO, Stack for LIFO).',
      'Pop next live node u. If u.ub <= bestProfit, prune immediately without generating children.',
      'Branch left (Include next item i): update W_inc = u.W + w_i, P_inc = u.P + v_i. If W_inc <= Cap, update bestProfit = max(bestProfit, P_inc) and push if UB_inc > bestProfit; otherwise mark INFEASIBLE.',
      'Branch right (Exclude next item i): keep W_exc = u.W, P_exc = u.P, compute UB_exc using items > i; push only if UB_exc > bestProfit.',
    ],
    pitfalls: [
      'Forgetting to sort items by v_i / w_i descending makes the fractional upper bound invalid (not a true upper bound!).',
      'A node with W > Cap is INFEASIBLE and must NEVER update bestProfit or branch further.',
      'Even when UB > bestProfit, you can still prune as soon as bestProfit later grows >= that node’s UB (checked both on push and on pop in Best-First).',
    ],
  },
  complexity: {
    best: 'O(n log n) when bounds prune near the root',
    average: 'Explores far fewer than 2^n nodes via Best-First UB pruning',
    worst: 'O(2^n) if all bounds tie or exceed optimal until leaves',
    space: 'O(2^n) worst-case live frontier (or O(n) for LIFO)',
    notes:
      'Unlike Dynamic Programming O(n · Cap) which depends on integer capacity, Branch & Bound handles large or real-valued weights cleanly when bounds prune aggressively.',
  },
  dryRun: {
    title: 'Worked Trace: 4-Item Textbook Dataset (Capacity = 10, Best-First)',
    inputDescription:
      'Sorted by v/w: Item 1 (W=4, V=40, ratio=10), Item 2 (W=7, V=42, ratio=6), Item 3 (W=5, V=25, ratio=5), Item 4 (W=3, V=12, ratio=4).',
    columns: ['Node', 'Decision Path', 'Weight W', 'Profit P', 'Upper Bound UB', 'Status'],
    rows: [
      ['N0 (Root)', 'Start', '0', '0', '40 + (10-4)*6 = 76', 'Expand'],
      ['N1', 'Take Item 1', '4', '40', '40 + (10-4)*6 = 76', 'Expand (Best UB=76)'],
      ['N2', 'Skip Item 1', '0', '0', '42 + (10-7)*5 = 57', 'Queued, later PRUNED (57 <= 65)'],
      ['N3', 'Take Item 2', '11 (>10)', '82', '-', 'INFEASIBLE (W > 10)'],
      ['N4', 'Skip Item 2', '4', '40', '40 + 25 + (10-9)*4 = 69', 'Expand (UB=69)'],
      ['N5', 'Take Item 3', '9', '65', '65 + (10-9)*4 = 69', 'bestProfit = 65! Expand'],
      ['N6', 'Skip Item 3', '4', '40', '40 + 12 = 52', 'PRUNED (52 <= 65)'],
      ['N7', 'Take Item 4', '12 (>10)', '77', '-', 'INFEASIBLE (W > 10)'],
      ['N8', 'Skip Item 4', '9', '65', '65', 'OPTIMAL BEST = 65 ({Item 1, Item 3})'],
    ],
    conclusion:
      'Best-First explores only 9 tree nodes (vs 31 in full 2^(4+1)-1 tree) and proves Optimal Profit = 65 (Items 1 & 3, Weight = 9 <= 10).',
  },
  examQuestions: [
    {
      id: 'kbb-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Why MUST items be sorted in descending order of v_i / w_i before computing the Branch & Bound upper bound?',
      hint: 'What property guarantees that the fractional greedy relaxation is >= every valid 0/1 completion?',
      solutionSteps: [
        'The greedy fractional knapsack solution is optimal ONLY when items are added in decreasing order of value per unit weight (v_i / w_i).',
        'Since every 0/1 completion is a valid fractional completion, the fractional optimal profit is a mathematically guaranteed upper bound (UB >= true 0/1 optimum) for that subtree.',
        'Without descending ratio sorting, a node’s bound could underestimate a better remaining item, causing Branch & Bound to prune the true optimum!',
      ],
      finalAnswer:
        'Fractional knapsack is an upper bound for 0/1 knapsack only when remaining items are packed in descending v_i / w_i order.',
    },
    {
      id: 'kbb-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Compare Best-First (Max-Heap by UB), FIFO (Queue), and LIFO (Stack) search strategies in Branch & Bound.',
      hint: 'Contrast memory usage, speed to find the first feasible leaf, and total nodes expanded.',
      solutionSteps: [
        'Best-First (LCBB): always expands the live node with the highest UB, typically expanding the fewest total nodes and never expanding any node with UB < optimal profit.',
        'LIFO (DFS): plunges straight down to a feasible leaf first (raising bestProfit quickly) using only O(n) stack space, though early suboptimal branches may explore extra nodes.',
        'FIFO (BFS): expands level-by-level, taking O(2^n) queue space and finding feasible leaves last, which delays pruning.',
      ],
      finalAnswer:
        'Best-First minimizes node expansions; LIFO minimizes memory O(n); FIFO suffers high memory and delayed pruning.',
    },
    {
      id: 'kbb-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Suppose node u has current profit P = 40, weight W = 4, capacity = 10, and remaining sorted items are (W=5, V=25) and (W=3, V=12). Compute u’s fractional upper bound.',
      hint: 'Pack whole remaining items while they fit, then multiply remaining capacity by the next item’s v/w.',
      solutionSteps: [
        'Remaining capacity = 10 - 4 = 6.',
        'Item (W=5, V=25) fits completely: profit becomes 40 + 25 = 65, remaining capacity becomes 6 - 5 = 1.',
        'Next item (W=3, V=12) does not fit wholly (3 > 1). Its ratio is 12 / 3 = 4.',
        'Add fractional value: UB = 65 + 1 * 4 = 69.',
      ],
      finalAnswer: 'UB = 40 + 25 + (10 - 9) * 4 = 69.',
    },
    {
      id: 'kbb-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'Can Branch & Bound prune a node when `UB == bestProfit` (strictly equal, not strictly less)?',
      hint: 'If a branch can achieve at best the profit we already hold, do we need it if only one optimal solution is required?',
      solutionSteps: [
        'When finding a single optimal profit/subset: YES, `UB <= bestProfit` safely prunes the branch because no completion in that subtree can strictly improve `bestProfit`.',
        'Only if the problem asks for ALL distinct tied optimal solutions must you use `UB < bestProfit`.',
      ],
      finalAnswer:
        'Yes — `UB <= bestProfit` safely prunes when finding one optimal solution (use `<` only to enumerate all tied optima).',
    },
  ],
};
