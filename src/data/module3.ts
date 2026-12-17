import {
  GRAPH_COLORING_PSEUDOCODE,
  GRAPH_COLORING_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/graphColoring';
import {
  KNAPSACK_BB_PSEUDOCODE,
  KNAPSACK_BB_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/knapsackBB';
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
  toCppExplained,
  toPlainCodeLines,
  toPseudocodeExplained,
} from '@/lib/codeFormat';
import type { TopicStudyData } from '@/types/study';

export const PERMUTATION_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Permutation Generation lists every possible arrangement of n items by picking one slot at a time and undoing that choice when stepping back (backtracking).',
    keyIdea:
      'Imagine arranging 3 friends A, B, C into 3 chairs: pick who sits in Chair 1, recursively seat the remaining friends in Chairs 2–3, then ask Friend 1 to stand back up (undo swap) so someone else gets a turn in Chair 1!',
    stepsOverview: [
      'Base case: when idx == s.size(), print the finished permutation and return.',
      'Swap Mode: for i = idx..n-1, swap(s[idx], s[i]), recurse(idx + 1), then swap(s[idx], s[i]) again to undo.',
      'Used-Array Mode: for i = 0..n-1, skip if used[i], mark used[i] = true, append s[i], recurse, then pop_back() & reset used[i] = false.',
    ],
    pitfalls: [
      'Forgetting the undo step (second `swap(s[idx], s[i])` or `used[i] = false; cur.pop_back();`) leaves sibling branches corrupted with leftover changes.',
      'In Swap-in-Place, looping `i` from `0` instead of `idx` breaks the fixed prefix `0..idx-1` and produces invalid duplicates.',
      'If the input string contains repeated characters (like "AAB"), basic backtracking outputs duplicate arrangements unless guarded by sorting + skipping duplicates.',
    ],
  },
  complexity: {
    best: 'O(n · n!)',
    average: 'O(n · n!)',
    worst: 'O(n · n!)',
    space: 'O(n) recursion stack',
    keyConstraint:
      'Outputs all n! arrangements; Swap mode is NOT alphabetical, whereas Used-Array mode preserves sorted order.',
    examRelevance: 'Must-Code C++ backtracking problem + state-space tree diagram.',
    notes:
      'There are n! leaves, each costing O(n) to print/copy, plus internal calls totaling O(n · n!).',
  },
  theory: {
    whatIsIt:
      'A permutation is any ordering of all `n` distinct characters or numbers (for length `n`, there are `n! = n × (n - 1) × ... × 1` total orderings—for example `3! = 6` orderings of `"ABC"`). Backtracking solves this with a 3-step rhythm at every slot: **Choose** one letter for the current slot, **Explore** deeper recursively for the rest, and **Undo (Backtrack)** so the next loop turn starts cleanly.',
    realLifeAnalogy:
      'Think of seating 3 guests `{A, B, C}` in 3 chairs lined up left to right. Put Guest `A` in Chair 1, seat `{B, C}` in Chairs 2–3 (`ABC`, `ACB`), then pull `A` back out of Chair 1 (the Undo Swap!) so Guest `B` can try Chair 1 next (`BAC`, `BCA`), and finally Guest `C` (`CBA`, `CAB`).',
    keyTerms: [
      {
        term: 'Permutation (n!)',
        meaning: 'Every distinct full ordering of `n` items; `"ABC"` has `3! = 6`, `"ABCD"` has `4! = 24`.',
      },
      {
        term: 'Backtracking',
        meaning: 'Three-word pattern: Choose -> Explore -> Undo so sibling branches reuse the clean parent state.',
      },
      {
        term: 'Index idx',
        meaning: 'Current slot `0..n-1` being decided; indices `0..idx-1` are already locked in.',
      },
      {
        term: 'Swap-in-Place',
        meaning: 'Swapping `s[idx]` with `s[i]` using ONE shared string (`O(n)` total space, non-alphabetical order).',
      },
      {
        term: 'Undo Swap',
        meaning: 'Calling `swap(s[idx], s[i])` a SECOND time after recursion returns so `s` resets back.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Check Base Case (idx == len(s))',
        detail:
          'When `idx` reaches the end of the string, every slot `0..n-1` holds a valid chosen character. Print `s` as one completed permutation and `return`.',
      },
      {
        stepTitle: 'Try Each Remaining Choice (i = idx to n - 1)',
        detail:
          'Indices `0..idx-1` are already fixed, so only pick from unused remaining characters at indices `idx..n-1`.',
      },
      {
        stepTitle: 'Choose & Recurse Deeper',
        detail:
          'Execute `swap(s[idx], s[i])` to place choice `s[i]` into slot `idx`, then call `permute(s, idx + 1)` to fill remaining slots.',
      },
      {
        stepTitle: 'Undo Swap (Backtrack!)',
        detail:
          'As soon as recursion returns, run `swap(s[idx], s[i])` again! Since `&s` is passed by reference, skipping this second swap leaves `s` scrambled for iteration `i + 1`.',
      },
    ],
    workedDemo: {
      title: 'Full State-Space Walkthrough for s = "ABC"',
      inputSummary: 's = "ABC" (n = 3 -> 3! = 6 permutations), start at permute("ABC", idx = 0)',
      steps: [
        {
          step: 'Root idx=0',
          action: 'i=0: swap(0,0) keeps A at slot 0 -> recurse idx=1 on "ABC"',
          stateAfter: 'Branch A__: explores idx=1 with {"B", "C"}',
        },
        {
          step: 'Left Subtree',
          action: 'At idx=1: i=1 -> "ABC" (Leaf #1); undo, then i=2 swap(1,2) -> "ACB" (Leaf #2); undo swap(1,2) -> "ABC"',
          stateAfter: 'Emitted: ABC, ACB · Back at "ABC" (idx=0)',
        },
        {
          step: 'Mid Subtree',
          action: 'Back at idx=0, i=1: swap(0,1) puts B first -> "BAC", recurse idx=1',
          stateAfter: 'Emits BAC, BCA · Then undo swap(0,1) -> back to "ABC"!',
        },
        {
          step: 'Right Subtree',
          action: 'Back at idx=0, i=2: swap(0,2) puts C first -> "CBA", recurse idx=1',
          stateAfter: 'Emits CBA, CAB · Then undo swap(0,2) -> restores "ABC"!',
        },
      ],
      finalAnswer:
        'Outputs all 6 permutations: ABC, ACB, BAC, BCA, CBA, CAB. Notice how mandatory undo-swaps always return "ABC" cleanly to the parent!',
    },
    whyItWorksAndRules: [
      'Why the Second `swap(s[idx], s[i])` Is Mandatory: Passing `string& s` by reference saves memory by reusing ONE string. Every recursive call modifies `s`, so the second identical swap cancels the first swap before loop index `i + 1` runs.',
      'Why Loop Starts at `i = idx` (NOT `0`): Positions `0..idx-1` are already locked in by ancestor calls. Touching indices `< idx` would break previous decisions.',
      'Swap Mode vs. Used-Array Mode: Swap-in-Place uses no extra array (`CBA` prints before `CAB`), while Used-Array uses `used[i]` + `cur` and prints sorted alphabetical order (`ABC..CAB..CBA`). Step 2 lets you watch both live!',
    ],
    whenToUseAndLimits: {
      bestFor: 'Generating all orderings (`n!`) for small `n` (`n <= 9`) such as TSP brute force or combinatorial search.',
      avoidWhen: 'Larger `n` (`12! = 479 million`, `15! > 10^12`—far too slow for any computer!).',
      timeComplexity: 'O(n · n!)',
      spaceComplexity: 'O(n)',
      complexityInWords:
        'Produces `n!` complete permutations of length `n`, spending `O(n)` to build/print each leaf with recursion stack depth `n`.',
    },
  },
  shortPseudocode: PERMUTATION_SWAP_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1',
      title: '1. Function Signature (Current String & Slot)',
      explanation:
        '`permute(s, idx)` fixes positions `0..idx-1` as locked and decides what character goes into slot `idx`.',
    },
    {
      lines: '2 - 4',
      title: '1b. Base Case: All Slots Filled',
      explanation:
        'When `idx == len(s)`, no slots remain left to decide—print the completed permutation `s` and `return` up to the previous call.',
    },
    {
      lines: '5 - 7',
      title: '2. Choose Candidate & Recurse Deeper',
      explanation:
        'For each candidate index `i` from `idx` to `len(s) - 1`, swap `s[idx]` with `s[i]` to lock it into slot `idx`, then recursively call `permute(s, idx + 1)`.',
    },
    {
      lines: '8',
      title: '3. Undo Swap (Backtrack to Clean State)',
      explanation:
        'Swap `s[idx]` and `s[i]` a second time after recursion returns! That restores `s` so the next value of `i` gets the exact clean parent string.',
    },
  ],
  cppCode: toPlainCodeLines(PERMUTATION_SWAP_CPP, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(PERMUTATION_SWAP_CPP, true).join('\n'),
  cppExplained: toCppExplained(PERMUTATION_SWAP_CODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: State-Space Tree for "ABC" (Swap-in-Place)',
    inputDescription: 'Trace permute(s = "ABC", idx = 0) through all 3! = 6 leaves.',
    columns: ['Call / Action', 'idx', 'i', 'Array State', 'Event'],
    rows: [
      ['permute("ABC", 0)', '0', '-', 'A B C', 'Root of tree'],
      ['swap(0, 0) -> permute(1)', '1', '0', '[A] B C', 'Fix A at index 0'],
      ['swap(1, 1) -> permute(2)', '2', '1', '[A B] C', 'Fix B at index 1'],
      ['swap(2, 2) -> permute(3)', '3', '2', 'A B C', 'Leaf #1 emitted: ABC'],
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
        'In Swap-in-Place C++, why must `swap(s[idx], s[i]);` be called a second time right after `permute(s, idx + 1);`?',
      hint: 'Think about what `s` would look like in iteration `i + 1` if we did not undo the swap from iteration `i`.',
      solutionSteps: [
        'Because `s` is passed by reference (`string& s`), recursive calls modify the single shared string.',
        'Calling `swap(s[idx], s[i])` a second time restores `s` to its exact state before picking `s[i]`, so iteration `i + 1` branches cleanly from the parent state.',
      ],
      finalAnswer:
        'To restore the parent string state (backtracking) so subsequent loop iterations swap the right elements.',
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
      'The N-Queens problem places N chess queens on an N x N board (one per row) so no two queens can attack each other along any row, column, or diagonal.',
    keyIdea:
      'Picture placing 4 queens on 4 chessboard rows one row at a time: as soon as a square is attacked by a queen above it, throw away that entire branch immediately instead of wasting time placing the remaining rows!',
    stepsOverview: [
      'Place one queen per row starting at row = 0; if row == N, save the board as a solution.',
      'For each column col = 0..N-1, check if column, upper-left diagonal, and upper-right diagonal are safe.',
      'If safe: place \'Q\' at (row, col) and recurse to solve(row + 1).',
      'If unsafe: prune immediately; after returning, reset square back to \'.\' (backtrack).',
    ],
    pitfalls: [
      'Main diagonal index `row - col` can be negative! Always add `+(N - 1)` when using an array of size `2 * N - 1`.',
      'Always undo `board[row][col] = \'.\';` right after recursion returns, or ghost queens stay stuck on the board.',
      'Remember N-Queens has 0 solutions for N = 2 and N = 3, 2 solutions for N = 4, and 10 solutions for N = 5.',
    ],
  },
  complexity: {
    best: 'O(N!) upper bound',
    average: 'Much smaller than N! due to diagonal pruning',
    worst: 'O(N!) recursive states (vs O(N^N) brute force)',
    space: 'O(N^2) board / O(N) stack',
    keyConstraint: '0 solutions for N = 2 and N = 3; first multi-solution boards are N = 4 (2) and N = 5 (10).',
    examRelevance: 'Must-Code C++ backtracking implementation and classic state-space tree pruning diagram.',
    notes:
      'Placing one queen per row shrinks C(N^2, N) down to N^N; pruning conflicting columns and diagonals cuts N = 4 from 256 states to ~17.',
  },
  theory: {
    whatIsIt:
      'In chess, a Queen attacks any piece in the same **row**, same **column**, or either **diagonal** (top-left to bottom-right, or top-right to bottom-left). The N-Queens puzzle asks you to place `N` queens on an `N × N` chessboard so NO two queens attack each other. Instead of placing queens blindly everywhere, we place **exactly one queen per row** (`row = 0..N-1`) and immediately prune any unsafe column before going down to the next row.',
    realLifeAnalogy:
      'Think of seating 4 rival team captains on a 4×4 grid of office cubicles—one captain per floor (`row 0..3`). Whenever Floor 2 sees a cubicle directly below or diagonal to an earlier captain, you cross it out on the spot (`X Conflict`) and never bother looking at Floor 3 underneath it!',
    keyTerms: [
      {
        term: 'One Per Row Rule',
        meaning: 'Putting Queen #r strictly in row `r` guarantees zero horizontal row attacks automatically.',
      },
      {
        term: 'Same Column',
        meaning: 'Any earlier row `r < row` that already placed a queen in column `col` attacks `(row, col)`.',
      },
      {
        term: 'Main Diagonal (row - col)',
        meaning: 'Squares on the same top-left to bottom-right slash all share the constant `row - col`.',
      },
      {
        term: 'Anti-Diagonal (row + col)',
        meaning: 'Squares on the same top-right to bottom-left slash all share the constant `row + col`.',
      },
      {
        term: 'Pruning',
        meaning: 'Cutting off an entire subtree immediately as soon as `isSafe(row, col)` returns `false`.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Check Base Case (row == N)',
        detail:
          'When `row` reaches `N`, rows `0..N-1` each hold one conflict-free queen. Save this valid board and `return`.',
      },
      {
        stepTitle: 'Try Every Column (col = 0 to N - 1) in Current Row',
        detail:
          'Test placing a queen at `(row, col)` using `isSafe(row, col)`. Only check upward (`r < row`) because rows below are still empty!',
      },
      {
        stepTitle: 'Place Queen & Recurse if Safe',
        detail:
          'If no earlier queen attacks along column, upper-left diagonal, or upper-right diagonal, set `board[row][col] = \'Q\'` and call `solve(row + 1)`.',
      },
      {
        stepTitle: 'Prune Dead Cells & Backtrack Cleanly',
        detail:
          'If unsafe, skip `(row, col)` immediately. Whenever `solve(row + 1)` returns, erase `board[row][col] = \'.\'` so the next column gets a clean board.',
      },
    ],
    workedDemo: {
      title: 'First Solution & Dead-End Backtrack on 4-Queens (N = 4)',
      inputSummary: '4 × 4 board, placing Row 0 -> Row 1 -> Row 2 -> Row 3 left to right',
      steps: [
        {
          step: 'Row 0 -> (0,0)',
          action: 'Try Q at (0,0): safe -> descend to Row 1',
          stateAfter: 'Board cols: [0, ?, ?, ?]',
        },
        {
          step: 'Row 1 under (0,0)',
          action: 'Col 0 conflicts (col), Col 1 conflicts (diag), Col 2 safe -> try (1,2)',
          stateAfter: 'Under [0, 2, ?, ?], Row 2 fails all 4 cols -> BACKTRACK to Row 1!',
        },
        {
          step: 'Retry Row 1 -> (1,3)',
          action: 'Try (1,3) -> (2,1) safe -> Row 3 fails all 4 cols -> BACKTRACK to Row 0!',
          stateAfter: 'Entire (0,0) subtree finished with 0 solutions -> erase (0,0)!',
        },
        {
          step: 'Row 0 -> (0,1)',
          action: 'Try Q at (0,1) -> Row 1 skips 0,1,2 -> places (1,3) -> Row 2 places (2,0) -> Row 3 places (3,2)',
          stateAfter: 'row == 4 reached! Solution #1 = [col 1, col 3, col 0, col 2]',
        },
      ],
      finalAnswer:
        '4-Queens Solution #1 places queens at (0,1), (1,3), (2,0), (3,2). Pruning stopped Row 2 & Row 3 dead branches before wasting time exploring all 256 boards!',
    },
    whyItWorksAndRules: [
      'Why Upward-Only Check Works in `isSafe()`: Because we fill rows `0, 1, 2, ...` from top to bottom, rows `row + 1 .. N - 1` have NO queens yet—so checking straight up (`r < row`), upper-left (`r--, c--`), and upper-right (`r--, c++`) catches 100% of attacks!',
      'Math Trick for O(1) Checks: Moving down-right increments both `row` and `col` by `+1`, keeping `row - col` constant; moving down-left changes them by `+1, -1`, keeping `row + col` constant.',
      'Solution Counts to Know for Exams: `N=1 -> 1`, `N=2 -> 0`, `N=3 -> 0`, `N=4 -> 2`, `N=5 -> 10`.',
    ],
    whenToUseAndLimits: {
      bestFor: 'Constraint satisfaction problems where invalid partial choices can be detected and pruned early.',
      avoidWhen: 'Very large `N` (like `N = 25`), where exponential backtracking grows slow unless using symmetry/bitmask tricks.',
      timeComplexity: 'O(N!)',
      spaceComplexity: 'O(N^2) board / O(N) stack',
      complexityInWords:
        'Even after limiting to one queen per row (`N!`), diagonal pruning cuts out most subtrees high near the root.',
    },
  },
  shortPseudocode: N_QUEENS_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1 - 3',
      title: '1. Base Case: All N Queens Placed Safely',
      explanation:
        'Start `solve(row)` at `row = 0`. Once `row == N`, all `N` rows already hold non-attacking queens, so save `board` and return.',
    },
    {
      lines: '4 - 8',
      title: '2. Try Column, Recurse & Backtrack (Undo)',
      explanation:
        'Loop `col` across the current row. If `isSafe(row, col)` passes, place `\'Q\'`, recurse to `row + 1`, and ALWAYS reset back to `\'.\'` upon return so other columns start cleanly.',
    },
    {
      lines: '10 - 14',
      title: '3. Three-Way Upward Safety Check (isSafe)',
      explanation:
        'Since lower rows are still empty, scan ONLY rows `0..row-1` upward: straight column `col`, upper-left diagonal (`r--, c--`), and upper-right diagonal (`r--, c++`).',
    },
  ],
  cppCode: toPlainCodeLines(N_QUEENS_CPP, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(N_QUEENS_CPP, true).join('\n'),
  cppExplained: toCppExplained(N_QUEENS_CODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: First Solution for 4-Queens (N = 4)',
    inputDescription: 'Place queens row-by-row (0..3) with columns 0..3.',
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
      finalAnswer: 'Down-right (+1, +1) preserves `row - col`; down-left (+1, -1) preserves `row + col`.',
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
      finalAnswer: 'C(16,4)=1820 > 4^4=256 > 4!=24 > backtracking pruned tree (~17 valid states).',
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
      hint: 'Think about the return type of `solve(...)` (`void` vs `bool`).',
      solutionSteps: [
        'For ALL solutions: `void solve(...)` records the solution at `row == n`, returns, and continues the `for (int col = 0; col < n; col++)` loop after resetting `\'.\'`.',
        'For FIRST solution only: `bool solve(...)` returns `true` at `row == n`, and inside the loop checks `if (solve(board, row + 1, ...)) return true;` to stop immediately without exploring sibling branches.',
      ],
      finalAnswer:
        'Use `void` to collect all solutions; use `bool` returning `true` immediately when a valid full board is found to stop after #1.',
    },
  ],
};

export const GRAPH_COLORING_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Graph Coloring (m-Coloring) checks if you can paint every vertex of a graph using at most m colors so no connected neighbors have the same color.',
    keyIdea:
      'Think of coloring a map of neighboring countries with m crayons: try Crayons 1..m on Country v, skip any crayon already used by a border neighbor, and erase & backtrack if you ever get painted into a corner!',
    stepsOverview: [
      'If v == V, every vertex is validly colored -> return true.',
      'For color c = 1 to m: verify no neighbor u of v has color[u] == c.',
      'If safe: set color[v] = c and recurse to graphColoring(v + 1).',
      'If all colors fail down the line, reset color[v] = 0 (backtrack) and try c + 1.',
    ],
    pitfalls: [
      'If a graph has a triangle (K3) or odd cycle, its chromatic number chi(G) >= 3, so m = 2 ALWAYS fails.',
      'Always reset `color[v] = 0` when backtracking so old colors never create fake conflicts on alternate branches.',
      '2-Coloring takes linear O(V + E) time via BFS/DFS, whereas m >= 3 is NP-Complete!',
    ],
  },
  complexity: {
    best: 'O(V · (V + E))',
    average: 'Depends on m vs chromatic number chi(G)',
    worst: 'O(m^V) (exponential state-space tree)',
    space: 'O(V) color array & stack',
    keyConstraint: '2-Coloring is fast O(V + E); m >= 3 is NP-Complete! Triangles/odd cycles force chi >= 3.',
    examRelevance: 'Tests state-space tree pruning and chromatic number chi(G) reasoning on exam graphs.',
    notes:
      'Each level v can branch into up to m colors, giving at most 1 + m + m^2 + ... + m^V = O(m^V) states without pruning.',
  },
  theory: {
    whatIsIt:
      'In the **m-Coloring problem**, you are given a graph with `V` vertices and `m` distinct colors (`1, 2, ..., m`). Your job is to assign a color to every vertex so that **no two vertices joined by an edge share the same color**. The minimum number of colors needed for any graph is called its **Chromatic Number `χ(G)`**.',
    realLifeAnalogy:
      'Think of **university final-exam timetable scheduling**! Each course is a vertex, and two courses are connected by an edge if any student is taking BOTH courses. Each time slot (Monday 9 AM, Monday 2 PM, Tuesday 9 AM) is a "color". A valid m-coloring guarantees zero students ever have two final exams at the exact same hour!',
    keyTerms: [
      {
        term: 'm-Coloring',
        meaning: 'Assigning colors `1..m` to vertices so every edge connects two DIFFERENT colors.',
      },
      {
        term: 'Chromatic Number χ(G)',
        meaning: 'The smallest `m` that still allows a valid coloring (e.g., `χ = 3` for a triangle).',
      },
      {
        term: 'isSafe(v, c)',
        meaning: 'Conflict check ensuring no neighbor `u` adjacent to `v` currently holds color `c`.',
      },
      {
        term: 'Tree Pruning',
        meaning: 'Cutting off branch `v = c` immediately if ANY neighbor already uses color `c`.',
      },
      {
        term: 'Clique / Odd Cycle',
        meaning: 'A k-clique requires `>= k` colors; an odd cycle (like 3 or 5 nodes) always needs `>= 3` colors.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Check Base Case (v == V)',
        detail:
          'We color vertices in order `0, 1, ..., V - 1`. Once `v == V`, all vertices are legally colored—return `true`!',
      },
      {
        stepTitle: 'Try Colors c = 1..m on Vertex v',
        detail:
          'Test color `c` using `isSafe(v, c)`. If a neighbor `u` already has `color[u] == c`, PRUNE that branch immediately without going deeper.',
      },
      {
        stepTitle: 'Assign Safe Color & Recurse',
        detail:
          'When no neighbor uses `c`, paint `color[v] = c` and recursively call `graphColoring(v + 1)`. If that returns `true`, we win!',
      },
      {
        stepTitle: 'Undo Color on Failure (Backtrack)',
        detail:
          'If `graphColoring(v + 1)` returns `false`, reset `color[v] = 0` before trying `c + 1`. If all `m` colors fail, return `false` to change vertex `v - 1`.',
      },
    ],
    workedDemo: {
      title: '4-Vertex Triangle Graph: Comparing m = 2 (Fail) vs. m = 3 (Success)',
      inputSummary: 'Vertices {0, 1, 2, 3} with triangle edges (0-1), (1-2), (0-2) plus tail (1-3), (2-3)',
      steps: [
        {
          step: 'Try m = 2: v0, v1',
          action: 'Set v0 = C1 (Coral). v1 touches v0 -> C1 pruned! Set v1 = C2 (Sky).',
          stateAfter: 'Partial: [C1, C2, ?, ?]',
        },
        {
          step: 'Try m = 2: v2',
          action: 'v2 touches BOTH v0(C1) and v1(C2)! C1 pruned (edge 0-2), C2 pruned (edge 1-2) -> returns false!',
          stateAfter: 'Backtracks to v0 = C2 -> v1 = C1 -> v2 STILL blocked! Fails: χ(G) = 3 > 2!',
        },
        {
          step: 'Try m = 3: v0..v2',
          action: 'Set v0 = C1, v1 = C2. For v2: C1 pruned, C2 pruned, C3 (Mint) is SAFE!',
          stateAfter: 'Partial: [C1, C2, C3, ?]',
        },
        {
          step: 'Try m = 3: v3',
          action: 'v3 touches v1(C2) and v2(C3) (does NOT touch v0!). Try C1 -> SAFE! v == 4 -> Valid!',
          stateAfter: 'Final valid 3-coloring: v0=C1, v1=C2, v2=C3, v3=C1!',
        },
      ],
      finalAnswer:
        'Because {0, 1, 2} form a triangle, m = 2 FAILS (χ = 3), while m = 3 succeeds cleanly with [C1, C2, C3, C1]!',
    },
    whyItWorksAndRules: [
      'Why State-Space Pruning Helps: Without pruning, testing 3 colors on 5 vertices tries `3^5 = 243` leaves. With `isSafe`, any conflicting color dies immediately at its parent edge.',
      '2-Coloring vs. 3-Coloring Trap: Checking `m = 2` (Bipartite) is EASY (`O(V + E)` via BFS because choosing v0 forces every neighbor’s color!), whereas `m >= 3` is **NP-Complete**!',
      'Chromatic Bounds to Memorize: Trees (`V >= 2`) -> `2`; Even Cycles (`C4, C6`) -> `2`; Odd Cycles (`C3, C5`) -> `3`; Complete Graph `K_n` -> `n`.',
    ],
    whenToUseAndLimits: {
      bestFor: 'Exam timetable scheduling, map coloring, register allocation in compilers, and Sudoku puzzles.',
      avoidWhen: '`m = 2` (use simple O(V + E) BFS bipartite check instead of backtracking) or huge graphs.',
      timeComplexity: 'O(m^V) worst case',
      spaceComplexity: 'O(V)',
      complexityInWords:
        'At most `m` color branches at each of the `V` vertices, giving up to `m^V` combinations in the worst case.',
    },
  },
  shortPseudocode: GRAPH_COLORING_PSEUDOCODE,
  pseudocodeExplained: toPseudocodeExplained(GRAPH_COLORING_PSEUDOCODE_EXPLANATIONS),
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
      'Branch & Bound solves 0/1 Knapsack by exploring Take-vs-Skip item choices while using an optimistic Upper Bound (UB) to throw away hopeless subtrees early.',
    keyIdea:
      'Think of packing a carry-on suitcase with a strict weight limit: sort items by value-per-pound first, then at any partial bag estimate the absolute max dollars you could possibly fit (even slicing the next item). If that ceiling <= your best complete suitcase so far, smartly throw away that whole branch!',
    stepsOverview: [
      'Sort all n items descending by value/weight ratio (v_i / w_i) FIRST.',
      'Compute root Upper Bound using Fractional Knapsack and push root into priority queue (Best-First).',
      'Pop node u with highest UB; if u.ub <= bestProfit, prune u immediately.',
      'Branch Left (Take item i) and Right (Skip item i); reject if W > Cap, update bestProfit if feasible, and push only if UB > bestProfit.',
    ],
    pitfalls: [
      'Forgetting to sort items descending by v_i / w_i makes the fractional upper bound wrong and can prune the true optimal answer!',
      'A node with W > Cap is INFEASIBLE and must NEVER update bestProfit or branch further.',
      'Fractions are ONLY allowed inside `calcBound` to calculate the optimistic ceiling — actual 0/1 answers only take whole items.',
    ],
  },
  complexity: {
    best: 'O(n log n) when UB prunes near root',
    average: 'Far fewer than 2^n nodes via Best-First',
    worst: 'O(2^n) if bounds never prune',
    space: 'O(2^n) Best-First/FIFO · O(n) LIFO',
    keyConstraint:
      'Must sort descending by v/w first; fractional slicing allowed ONLY in UB estimation, never in final 0/1 subset.',
    examRelevance: 'Guaranteed final-exam Branch & Bound tree + Upper Bound arithmetic trace problem.',
    notes:
      'Unlike Dynamic Programming O(n · Cap), Branch & Bound handles large or decimal capacities cleanly whenever upper bounds prune early.',
  },
  theory: {
    whatIsIt:
      'In **0/1 Knapsack**, you have a backpack of capacity `W` and `n` items (each with weight `w[i]` and value `v[i]`), and you must decide to either **Take (1)** or **Skip (0)** each item to maximize profit without exceeding `W`. Plain Backtracking only prunes when weight overflows (`wt > W`). **Branch & Bound** goes a big step further: at every node it computes an optimistic **Upper Bound (`UB`)**—and if `UB <= bestProfit`, it kills the whole branch immediately because that branch *cannot possibly beat* what we already found!',
    realLifeAnalogy:
      'Suppose you are bidding on storage lockers with a $10,000 budget, and you already own a guaranteed suitcase worth $65. Before bidding on a new branch of items, you calculate: "Even if the remaining lockers let me chop the best leftover item into tiny gold dust (Fractional Knapsack), my max possible payout is only $57." Since `$57 <= $65`, you walk away instantly without opening that branch!',
    keyTerms: [
      {
        term: 'Ratio v[i] / w[i]',
        meaning: 'Value per unit weight. Items MUST be sorted highest-to-lowest ratio FIRST!',
      },
      {
        term: 'Upper Bound (UB)',
        meaning: 'Optimistic max profit possible from this node using greedy Fractional Knapsack on remaining items.',
      },
      {
        term: 'bestProfit',
        meaning: 'Best valid 0/1 integer profit found so far (`wt <= W`). Prunes any branch with `UB <= bestProfit`.',
      },
      {
        term: 'INFEASIBLE',
        meaning: 'Branch exceeds bag capacity (`wt > W`)—stamped red and killed immediately.',
      },
      {
        term: 'Best-First (LCBB)',
        meaning: 'Always expands the queued node with the highest `UB` first (usually expands the fewest nodes!).',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Sort Items Descending by v[i] / w[i]',
        detail:
          'Put the highest value-per-kg items first! Without ratio sorting, `calcBound` does not produce a valid upper ceiling.',
      },
      {
        stepTitle: 'Compute Fractional Upper Bound Formula',
        detail:
          'Start at `u.val` and `u.wt`. Add whole remaining items in sorted order while they fit; if space `(W - wt)` remains, add `(W - wt) * (v[next] / w[next])`.',
      },
      {
        stepTitle: 'Pop Promising Node & Check Bound',
        detail:
          'Best-First pops the node with largest `UB` (FIFO uses queue level-by-level; LIFO uses DFS stack). If `u.ub <= bestProfit`, prune `u`!',
      },
      {
        stepTitle: 'Branch Left (Take Item i) & Right (Skip Item i)',
        detail:
          'Left adds item `i`: if `wt > W` stamp `INFEASIBLE`; else update `bestProfit` if `P > bestProfit` and enqueue if `UB > bestProfit`. Right skips item `i`, computes `UB`, and enqueues if `UB > bestProfit`.',
      },
    ],
    workedDemo: {
      title: 'Classic 4-Item Exam Trace (Cap W = 10, Best-First)',
      inputSummary:
        'Sorted by ratio: I1(W=4, V=40, r=10), I2(W=7, V=42, r=6), I3(W=5, V=25, r=5), I4(W=3, V=12, r=4)',
      steps: [
        {
          step: 'N0 (Root)',
          action: 'W=0, P=0. Pack I1(40) + frac of I2: (10-4)*6 = 36 -> UB = 76',
          stateAfter: 'bestProfit = 0 · Branch on I1',
        },
        {
          step: 'N1 Take I1 / N2 Skip I1',
          action: 'N1: W=4, P=40 (new best=40!), UB = 40 + (10-4)*6 = 76. N2: W=0, P=0, UB = 42 + (10-7)*5 = 57',
          stateAfter: 'Expand N1 (UB=76 > 57); N2 stays queued',
        },
        {
          step: 'N3 Take I2 / N4 Skip I2',
          action: 'N3: W=4+7=11 > 10 -> INFEASIBLE! N4 (Skip I2): W=4, P=40, UB = 40 + 25(I3) + (10-9)*4(I4) = 69',
          stateAfter: 'Expand N4 (UB=69)',
        },
        {
          step: 'N5 Take I3 / N6 Skip I3',
          action: 'N5: W=9, P=65 (new bestProfit=65!), UB = 65 + 1*4 = 69. N6: W=4, P=40, UB = 40+12 = 52 <= 65 -> PRUNED!',
          stateAfter: 'Also N2 (UB=57 <= 65) gets PRUNED on pop!',
        },
        {
          step: 'N7 Take I4 / N8 Skip I4',
          action: 'N7: W=12 > 10 -> INFEASIBLE! N8 (Leaf): W=9, P=65 -> OPTIMAL BEST = 65 ({I1, I3})',
          stateAfter: 'Expanded only 9 nodes out of 31 possible!',
        },
      ],
      finalAnswer:
        'Optimal 0/1 Knapsack Profit = 65 (Take I1 & I3, Total Weight = 9 <= 10). Best-First beats FIFO & LIFO in fewest node expansions!',
    },
    whyItWorksAndRules: [
      'Backtracking vs. Branch & Bound: Backtracking uses DFS + validity checks (`isSafe`, `wt <= Cap`) to find feasible solutions; Branch & Bound adds an **Upper Bound** cost estimate (`UB <= bestProfit`) AND a queue order (Best-First / FIFO / LIFO) to optimize profit fast.',
      'FIFO vs. LIFO vs. Best-First: **Best-First** pops highest `UB` (fewest expanded nodes, `O(2^n)` memory); **LIFO** plunges deep first like DFS (`O(n)` memory!); **FIFO** visits breadth-first (`O(2^n)` memory, slow to find high `bestProfit`).',
      'Prune Condition Nuance: Use `UB <= bestProfit` when you only need one best profit; use `UB < bestProfit` only if asked for ALL tied best subsets.',
    ],
    whenToUseAndLimits: {
      bestFor: '0/1 optimization problems with tight upper bounds where Dynamic Programming table size `n × W` is too huge.',
      avoidWhen: 'Small integer capacity `W` (`O(nW)` DP is guaranteed polynomial pseudo-P) or badly sorted ratios.',
      timeComplexity: 'O(2^n) worst · Much faster in practice',
      spaceComplexity: 'O(2^n) Best-First / O(n) LIFO',
      complexityInWords:
        'Worst case explores the binary Take/Skip tree (`2^n`), though descending ratio bounds usually prune most branches near the top.',
    },
  },
  shortPseudocode: KNAPSACK_BB_PSEUDOCODE,
  pseudocodeExplained: toPseudocodeExplained(KNAPSACK_BB_PSEUDOCODE_EXPLANATIONS),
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
