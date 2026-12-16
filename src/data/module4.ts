import type { TopicStudyData } from '@/types/study';

export const NAIVE_MATCHING_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Naive Pattern Matching checks every possible alignment shift s from 0 to n - m by comparing pattern P[0..m-1] left-to-right against text slice T[s..s+m-1].',
    keyIdea:
      'When a mismatch occurs at P[j], the naive algorithm forgets all previously matched characters T[s..s+j-1], slides P forward by just 1 index (s -> s + 1), and restarts comparison from j = 0.',
    stepsOverview: [
      'Loop alignment shift s from 0 up to n - m.',
      'Initialize pattern index j = 0 and compare T[s + j] with P[j] while j < m and characters match.',
      'If j reaches m, all m characters matched: record occurrence at index s.',
      'Whether a match or mismatch occurred, advance shift s by 1 and reset j = 0.',
    ],
    pitfalls: [
      'Loop upper bound is `s <= n - m` (inclusive!), NOT `s < n - m`; missing equality skips a valid match ending at the last character of T.',
      'On inputs like T = "AAAAAAAAB" and P = "AAAB", every shift matches (m - 1) times before failing on the last character, degrading to O(n * m).',
      'If P is longer than T (m > n), the outer loop runs 0 times and returns an empty match list.',
    ],
  },
  complexity: {
    best: 'O(n) (mismatch on P[0] at every shift)',
    average: 'O(n) on random alphabets',
    worst: 'O((n - m + 1) · m) = O(n · m)',
    space: 'O(1) auxiliary space (excluding match output list)',
    notes:
      'Worst case occurs when T = "A...AB" and P = "A...B", performing m comparisons at each of the (n - m + 1) shifts.',
  },
  dryRun: {
    title: 'Worked Trace: T = "ABAAABCDABC", P = "ABC" (n = 11, m = 3)',
    inputDescription:
      'Check shifts s = 0 .. 8 (11 - 3 = 8) comparing T[s + j] vs P[j].',
    columns: ['Shift s', 'Aligned T[s..s+2]', 'Comparisons Made', 'Outcome'],
    rows: [
      ['0', 'ABA', 'A=A, B=B, A!=C (3)', 'Mismatch at j = 2'],
      ['1', 'BAA', 'B!=A (1)', 'Mismatch at j = 0'],
      ['2', 'AAA', 'A=A, A!=B (2)', 'Mismatch at j = 1'],
      ['3', 'AAA', 'A=A, A!=B (2)', 'Mismatch at j = 1'],
      ['4', 'ABC', 'A=A, B=B, C=C (3)', 'MATCH at index 4'],
      ['5', 'BCD', 'B!=A (1)', 'Mismatch at j = 0'],
      ['6', 'CDA', 'C!=A (1)', 'Mismatch at j = 0'],
      ['7', 'DAB', 'D!=A (1)', 'Mismatch at j = 0'],
      ['8', 'ABC', 'A=A, B=B, C=C (3)', 'MATCH at index 8'],
    ],
    conclusion:
      'Matches found at indices [4, 8] using 17 total character comparisons (worst-case bound = 9 * 3 = 27).',
  },
  examQuestions: [
    {
      id: 'naive-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Give an example of text T (length n) and pattern P (length m) that forces Naive Pattern Matching into its exact worst-case number of comparisons, and state that exact count.',
      hint: 'Make every shift match the first m - 1 characters and fail only on the m-th character.',
      solutionSteps: [
        'Choose T = "AA...A" (n copies of A) and P = "AA...AB" (m - 1 copies of A followed by B).',
        'There are (n - m + 1) valid shifts s = 0 .. n - m.',
        'At every shift, P[0..m-2] matches T[s..s+m-2] (m - 1 matches), then P[m-1] = B mismatches T[s+m-1] = A (1 mismatch), totaling m comparisons per shift.',
      ],
      finalAnswer:
        'T = "A^n", P = "A^(m-1)B"; exact comparisons = (n - m + 1) * m = Theta(n * m).',
    },
    {
      id: 'naive-q2',
      difficulty: 'Easy',
      marks: '3 Marks',
      question:
        'When does Naive Pattern Matching achieve O(n) best-case time, and why is preprocessing P unnecessary there?',
      hint: 'Suppose P[0] rarely or never appears in T.',
      solutionSteps: [
        'If P[0] does not match T[s] at almost every shift s (e.g., T = "BBBBBBBB", P = "ABCD"), the inner while-loop exits after 1 comparison.',
        'Across (n - m + 1) shifts, total work is n - m + 1 = O(n) comparisons with O(1) extra space.',
      ],
      finalAnswer:
        'O(n) when mismatches occur at j = 0 at nearly every shift (no preprocessing needed).',
    },
    {
      id: 'naive-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Why is the outer loop condition `s <= n - m` instead of `s < n`?',
      hint: 'What happens if `s > n - m` when trying to compare `T[s + m - 1]`?',
      solutionSteps: [
        'A pattern of length m starting at index s spans indices s, s + 1, ..., s + m - 1.',
        'For s + m - 1 < n to stay within T[0..n-1], we require s <= n - m.',
        'Checking s > n - m would read past the end of T (fewer than m characters remain).',
      ],
      finalAnswer:
        'Because `s = n - m` is the last starting index with at least m characters remaining in T.',
    },
    {
      id: 'naive-q4',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Suppose all characters in pattern P are pairwise distinct (e.g., P = "ABCD"). Can Naive Matching skip ahead by more than 1 after a mismatch after matching j characters?',
      hint: 'If T[s..s+j-1] == P[0..j-1] and P has all unique characters, can P[0] appear inside T[s+1..s+j-1]?',
      solutionSteps: [
        'Since T[s..s+j-1] equals P[0..j-1] and all characters in P are distinct, P[0] cannot appear at T[s+1], ..., T[s+j-1].',
        'Therefore, any shift s + 1 .. s + j - 1 would immediately mismatch at P[0], so we could safely advance s by j (or by 1 if j == 0), achieving O(n) total comparisons!',
      ],
      finalAnswer:
        'Yes — when P has distinct characters, advancing s by max(1, j) skips impossible alignments in O(n) time.',
    },
  ],
};

export const KMP_MATCHING_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Knuth–Morris–Pratt (KMP) eliminates redundant backtracking on text T by precomputing the Longest Proper Prefix which is also a Suffix (LPS) table for pattern P.',
    keyIdea:
      'Whenever P[j] mismatches T[i], we already know T[i-j .. i-1] equals P[0 .. j-1]. The value lps[j - 1] tells us the longest prefix of P that already matches the suffix ending right before i, so j jumps directly to lps[j - 1] while i NEVER moves backward.',
    stepsOverview: [
      'Phase A (buildLPS): Compute lps[0..m-1] where lps[k] is the length of the longest proper prefix of P[0..k] that equals a suffix of P[0..k].',
      'In buildLPS, maintain prefix length len = 0 and index i = 1: on match P[i] == P[len], set lps[i++] = ++len; on mismatch, fall back len = lps[len - 1] if len > 0 else lps[i++] = 0.',
      'Phase B (kmpSearch): Scan T with i = 0 and P with j = 0.',
      'On T[i] == P[j], advance both i++ and j++. If j == m, record match at i - m and fall back j = lps[j - 1] to find overlapping matches.',
      'On mismatch, if j > 0 jump j = lps[j - 1] (keeping i fixed); if j == 0 advance i++.',
    ],
    pitfalls: [
      'A proper prefix CANNOT be the entire string itself, so lps[0] is ALWAYS 0.',
      'On mismatch in both buildLPS (`len = lps[len - 1]`) and kmpSearch (`j = lps[j - 1]`), do NOT increment `i` during fallback — re-compare the same character `i` against the new shorter prefix!',
      'After recording a full match (`j == m`), remember `j = lps[j - 1]` rather than `j = 0`, otherwise overlapping occurrences (e.g., "AA" inside "AAA") are missed.',
    ],
  },
  complexity: {
    best: 'O(n + m)',
    average: 'O(n + m)',
    worst: 'O(n + m) deterministic linear time',
    space: 'O(m) for the LPS array',
    notes:
      'Amortized potential proof: in kmpSearch, `i` increments at most n times (`j` increases at most n times), and every fallback `j = lps[j - 1]` strictly decreases `j >= 0`, so total fallbacks <= n. Similarly buildLPS takes <= 2m steps.',
  },
  dryRun: {
    title: 'Worked Trace: LPS Table for P = "ABABCABAB" (m = 9)',
    inputDescription:
      'Trace buildLPS(P) computing lps[0..8] using len and i.',
    columns: ['i', 'P[i]', 'len before', 'Comparison / Fallback', 'lps[i]', 'Matched Prefix == Suffix'],
    rows: [
      ['0', 'A', '-', 'Base case (proper prefix < 1)', '0', '-'],
      ['1', 'B', '0', 'P[1]=B != P[0]=A', '0', '-'],
      ['2', 'A', '0', 'P[2]=A == P[0]=A -> len=1', '1', '"A"'],
      ['3', 'B', '1', 'P[3]=B == P[1]=B -> len=2', '2', '"AB"'],
      ['4', 'C', '2', 'C!=A -> len=lps[1]=0; C!=A', '0', '-'],
      ['5', 'A', '0', 'P[5]=A == P[0]=A -> len=1', '1', '"A"'],
      ['6', 'B', '1', 'P[6]=B == P[1]=B -> len=2', '2', '"AB"'],
      ['7', 'A', '2', 'P[7]=A == P[2]=A -> len=3', '3', '"ABA"'],
      ['8', 'B', '3', 'P[8]=B == P[3]=B -> len=4', '4', '"ABAB"'],
    ],
    conclusion:
      'Final LPS array for "ABABCABAB" is [0, 0, 1, 2, 0, 1, 2, 3, 4] in O(m) time.',
  },
  examQuestions: [
    {
      id: 'kmp-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Compute the LPS array for pattern P = "AABAACAABAA" (length 11).',
      hint: 'Remember lps[0] = 0 and check proper prefixes matching suffixes at each index 0..10.',
      solutionSteps: [
        'i=0 (A): 0; i=1 (A): P[1]==P[0] -> 1; i=2 (B): B!=A, len=lps[0]=0, B!=A -> 0.',
        'i=3 (A): A==P[0] -> 1; i=4 (A): A==P[1] -> 2; i=5 (C): C!=P[2]=B -> len=lps[1]=1 -> C!=P[1]=A -> len=0 -> 0.',
        'i=6 (A): 1; i=7 (A): 2; i=8 (B): 3; i=9 (A): 4; i=10 (A): 5.',
      ],
      finalAnswer: 'lps = [0, 1, 0, 1, 2, 0, 1, 2, 3, 4, 5].',
    },
    {
      id: 'kmp-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Prove why `kmpSearch` performs at most 2n character comparisons even though the `else { j = lps[j - 1]; }` branch does not increment `i`.',
      hint: 'Use a potential argument on `j` (how much `j` can grow vs shrink).',
      solutionSteps: [
        'Text pointer `i` starts at 0 and NEVER decrements; each match or `j == 0` mismatch increments `i`, which can happen at most n times.',
        'Every time `j` increases by +1, `i` also increases by +1, so `j` can increase at most n times in total across the whole scan.',
        'Each `j = lps[j - 1]` fallback strictly decreases `j` by at least 1, and `j >= 0` always holds. Therefore at most n fallbacks can occur.',
        'Total iterations/comparisons <= n (increments of i) + n (decrements of j) = 2n = O(n).',
      ],
      finalAnswer:
        '`i` advances n times and `j` can fall back at most as many times as it grew (<= n), bounding comparisons to <= 2n = O(n).',
    },
    {
      id: 'kmp-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Why must `buildLPS` set `len = lps[len - 1]` on mismatch instead of simply resetting `len = 0`?',
      hint: 'Test P = "AABAAAB" at the last character B (or P = "ABACABAB" at the last B).',
      solutionSteps: [
        'Consider P = "AAAB" vs P = "AAACAAAB": at i = 6 (A), len = 3 ("AAA"), P[6]=A == P[3]=C fails! Wait: better example P = "AABAAAB" at i=6 (B): len=2 ("AA"), P[2]=B == P[6]=B matches -> len=3; wait at P = "AAACAAAA" at i = 7 (A): before i=7, len = 3 ("AAA"), P[7]=A != P[3]=C!',
        'If we naively reset len = 0, we would check P[0]=A == P[7]=A and get lps[7] = 1, MISSING the true longest border "AAA" (length 3)!Wait: checking len = lps[2] = 2 -> P[2]=A == P[7]=A gives lps[7] = 3!',
      ],
      finalAnswer:
        'Resetting to 0 skips shorter non-empty borders; `len = lps[len - 1]` steps down to the next-longest valid prefix-suffix border (e.g., P = "AAACAAAA" at index 7).',
    },
    {
      id: 'kmp-q4',
      difficulty: 'Hard',
      marks: '4 Marks',
      question:
        'How can KMP find the smallest period of a string S of length n in O(n) time?',
      hint: 'Examine `p = n - lps[n - 1]`.',
      solutionSteps: [
        'Compute `lps` for S in O(n) time.',
        'Let `p = n - lps[n - 1]`. If `n % p == 0`, then S consists of exact repetitions of its prefix S[0..p-1], so `p` is the smallest period.',
        'Otherwise, S is not an exact power of a shorter string (smallest period is n).',
      ],
      finalAnswer:
        'Let p = n - lps[n - 1]; if n % p == 0, the smallest period is p, else n.',
    },
  ],
};

export const COMPLEXITY_CLASSES_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Computational complexity classifies decision problems (YES/NO outputs) by whether a deterministic Turing machine can solve them in polynomial time (P) vs verify a YES-certificate in polynomial time (NP), and identifies the hardest problems via polynomial-time reductions (NP-Hard & NP-Complete).',
    keyIdea:
      'NP stands for "Nondeterministic Polynomial time" — NOT "Non-Polynomial"! Every problem in P is automatically in NP (just ignore the certificate and solve it in polynomial time). A problem X is NP-Complete iff (1) X ∈ NP and (2) every problem in NP reduces to X in polynomial time.',
    stepsOverview: [
      'Class P: Decision problems solvable deterministically in O(n^k) time (e.g., Sorting check, Shortest Path, MST, 2-Coloring, 2-SAT).',
      'Class NP: Decision problems where a proposed YES-certificate can be verified deterministically in polynomial time (equivalently, solvable by a nondeterministic machine in polynomial time).',
      'Class NP-Hard: Problems at least as hard as every problem in NP (Y <=_p X for all Y ∈ NP); an NP-Hard problem does NOT have to be in NP (e.g., Halting Problem, Optimization TSP).',
      'Class NP-Complete (NPC = NP ∩ NP-Hard): The hardest decision problems inside NP (3-SAT, Clique, Vertex Cover, Hamiltonian Cycle, 0/1 Knapsack Decision, Graph 3-Coloring).',
    ],
    pitfalls: [
      'NP does NOT mean "Not Polynomial" — P is a subset of NP (P ⊆ NP).',
      'To prove a new problem X is NP-Hard, you MUST reduce FROM a known NP-Complete problem Y TO X (`Y <=_p X`), NOT `X <=_p Y`! Reducing X to SAT only shows X is no harder than SAT.',
      'Optimization problems (e.g., "Find shortest TSP tour") are NP-Hard rather than NP-Complete because NP and NP-Complete contain strictly YES/NO decision problems.',
    ],
  },
  complexity: {
    best: 'P: O(n^k) deterministic solve',
    average: 'NP: O(n^k) deterministic verify',
    worst: 'Known NPC algorithms take super-polynomial (e.g., O(2^n)) worst-case time unless P = NP',
    space: 'Polynomial certificates |y| <= poly(|x|)',
    notes:
      'If ANY single NP-Complete problem is ever solved in deterministic polynomial time, then every problem in NP becomes solvable in polynomial time (P = NP).',
  },
  dryRun: {
    title: 'Two-Step Proof Template: Showing Decision Problem X is NP-Complete',
    inputDescription:
      'Standard CSE246 exam proof structure (must include BOTH steps for full marks).',
    columns: ['Proof Step', 'Requirement', 'What You Write on Exam'],
    rows: [
      ['Step 1: X ∈ NP', 'Polynomial-time verifier V(x, cert)', 'Describe certificate (e.g., subset, coloring, truth assignment) and show checking constraints takes O(n^k) time.'],
      ['Step 2: X ∈ NP-Hard', 'Reduce known NPC Y <=_p X', 'Pick a known NPC problem (3-SAT, Clique, VC, HamCycle), build polynomial-time map f(x), and prove x ∈ Y <=> f(x) ∈ X.'],
      ['Conclusion', 'X ∈ NP ∩ NP-Hard', 'Therefore X is NP-Complete; solving X in P would collapse P = NP.'],
    ],
    conclusion:
      'Forgetting either Step 1 (membership in NP) or backward reduction direction (Y <=_p X) is the #1 exam deduction.',
  },
  examQuestions: [
    {
      id: 'cc-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Explain why the statement "NP stands for Non-Polynomial" is false, and show why P ⊆ NP.',
      hint: 'Recall the definition of NP in terms of deterministic verification.',
      solutionSteps: [
        'NP stands for Nondeterministic Polynomial time — decision problems whose YES-instances have a certificate verifiable in deterministic polynomial time.',
        'If a problem L is in P, there is a deterministic polynomial-time algorithm A(x) deciding L.',
        'We can build a polynomial-time verifier V(x, cert) that simply ignores cert and runs A(x) in polynomial time. Therefore L ∈ NP, proving P ⊆ NP.',
      ],
      finalAnswer:
        'NP means Nondeterministic Polynomial time; every problem in P is trivially verifiable in polynomial time by running its P solver, so P ⊆ NP.',
    },
    {
      id: 'cc-q2',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Why do we reduce a known NP-Complete problem Y to X (Y <=_p X) rather than reducing X to Y (X <=_p Y) when proving X is NP-Hard?',
      hint: 'Recall what Y <=_p X implies about relative hardness.',
      solutionSteps: [
        'Y <=_p X means: if we had a fast (polynomial) solver for X, we could use it to solve Y in polynomial time too — so X is AT LEAST AS HARD as Y.',
        'Since Y is already at least as hard as everything in NP, transitivity implies every problem in NP reduces to X, making X NP-Hard.',
        'Conversely, reducing X <=_p Y only proves X is at most as hard as Y (even a trivial O(1) problem reduces to 3-SAT!).',
      ],
      finalAnswer:
        'Y <=_p X proves X is at least as hard as known NPC problem Y; reversing the arrow only shows X is no harder than Y.',
    },
    {
      id: 'cc-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Place the Halting Problem among {P, NP, NP-Hard, NP-Complete} assuming P != NP, and explain why.',
      hint: 'Is the Halting Problem decidable / in NP?',
      solutionSteps: [
        'Every problem in NP is decidable (can be solved in finite, at most exponential time by enumerating all polynomial-length certificates).',
        'The Halting Problem is undecidable, so it CANNOT belong to NP (and therefore cannot be NP-Complete).',
        'However, any problem in NP can be reduced to the Halting Problem (simulate enumerating certificates and halt iff one verifies, otherwise loop forever), so Halting ∈ NP-Hard \\ NP.',
      ],
      finalAnswer: 'NP-Hard (strictly outside NP and NP-Complete, because it is undecidable).',
    },
    {
      id: 'cc-q4',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Contrast the Decision version vs the Optimization version of 0/1 Knapsack in terms of complexity classes.',
      hint: 'Why can NP-Complete only contain YES/NO problems?',
      solutionSteps: [
        'Decision 0/1 Knapsack ("Given items, capacity W, and target K, is there a subset with weight <= W and value >= K?") outputs YES/NO and has a polynomial verifier -> it is NP-Complete.',
        'Optimization 0/1 Knapsack ("Find the maximum achievable value") does not output YES/NO, so technically it is NP-Hard (though reducible via binary search on K using at most O(log V_sum) decision calls).',
      ],
      finalAnswer:
        'Decision 0/1 Knapsack is NP-Complete; Optimization 0/1 Knapsack is NP-Hard.',
    },
    {
      id: 'cc-q5',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'Compare a Deterministic Algorithm vs a Non-Deterministic Algorithm using the Guess-and-Verify model.',
      hint: 'Contrast single deterministic execution path vs choice() + deterministic verifier.',
      solutionSteps: [
        'A deterministic algorithm follows a unique computational state transition at every step; searching an exponential space (like 2^n subsets) takes exponential time.',
        'A non-deterministic algorithm executes in two conceptual stages: Stage 1 (`choice()`) guesses a candidate certificate in O(1) nondeterministic steps (branching over all possibilities); Stage 2 runs a deterministic polynomial-time verifier returning `success()` or `failure()`.',
        'The input is accepted iff at least one guessing branch leads to `success()`.',
      ],
      finalAnswer:
        'Deterministic explores one sequential path (often O(2^n)); Non-Deterministic guesses a certificate in O(1) and verifies deterministically in polynomial time.',
    },
    {
      id: 'cc-q6',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'What happens to the Euler diagram of P, NP, NP-Complete, and NP-Hard if someone proves P = NP tomorrow?',
      hint: 'Check what collapses and what remains outside NP.',
      solutionSteps: [
        'If P = NP, every problem in NP (including every NP-Complete problem like 3-SAT, Clique, and TSP-Decision) becomes deterministically solvable in polynomial time, so P = NP = NP-Complete.',
        'However, NP-Hard still remains strictly larger because undecidable problems (like the Halting Problem) and EXPTIME-complete problems cannot be in P.',
      ],
      finalAnswer:
        'P, NP, and NP-Complete collapse into one class, while NP-Hard still extends outside (e.g., Halting Problem).',
    },
  ],
};

export const THREE_SAT_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'The 3-SAT problem asks whether there exists a True/False truth assignment to Boolean variables x_1..x_n that satisfies a formula in 3-Conjunctive Normal Form (3-CNF): an AND of clauses where each clause is an OR of 3 literals.',
    keyIdea:
      '3-SAT is the canonical NP-Complete problem (Cook–Levin Theorem). While checking whether a GIVEN truth assignment satisfies all m clauses takes only O(m) polynomial time, finding a satisfying assignment from scratch explores a binary state-space tree of height n (up to 2^n leaves) with early pruning whenever any clause becomes all-False.',
    stepsOverview: [
      'Branch on variables x_1, x_2, ..., x_n in order: left branch assigns True (T), right branch assigns False (F).',
      'After each assignment, evaluate every clause C_k = (l_1 ∨ l_2 ∨ l_3): if at least one literal is True, C_k is SATISFIED; if all 3 literals are False, C_k is FALSIFIED.',
      'If ANY clause is FALSIFIED, prune the entire subtree immediately (no assignment below can rescue an AND of clauses).',
      'If depth == n and every clause is SATISFIED, mark the leaf as a valid satisfying truth assignment!',
    ],
    pitfalls: [
      'Do not confuse CNF (AND of ORs) with DNF (OR of ANDs): DNF satisfiability is in P (check if any single term lacks x and ¬x), whereas 3-CNF satisfiability (3-SAT) is NP-Complete!',
      '2-SAT is solvable in linear O(V + E) time via implication graphs and strongly connected components, whereas jumping to 3 literals per clause (3-SAT) crosses into NP-Complete.',
      'In a 3-CNF clause (l_1 ∨ l_2 ∨ l_3), only ONE literal needs to be True to satisfy the entire clause; ALL clauses must be satisfied simultaneously.',
    ],
  },
  complexity: {
    best: 'O(n · m) when the first branch satisfies all clauses',
    average: 'Depends on clause density and early falsified-clause pruning',
    worst: 'O(2^n · m) backtracking search vs O(m) verification',
    space: 'O(n) assignment array and recursion stack',
    notes:
      'Verification of a candidate truth assignment takes O(m) time (proving 3-SAT ∈ NP). Backtracking explores at most 2^n leaves.',
  },
  dryRun: {
    title: 'Worked Trace: (x1 ∨ ¬x2 ∨ x3) ∧ (¬x1 ∨ x2 ∨ x3) ∧ (x1 ∨ x2 ∨ ¬x3)',
    inputDescription:
      'Branch x1 -> x2 -> x3 with T before F; evaluate C1, C2, C3 at leaves.',
    columns: ['(x1, x2, x3)', 'C1: (x1 ∨ ¬x2 ∨ x3)', 'C2: (¬x1 ∨ x2 ∨ x3)', 'C3: (x1 ∨ x2 ∨ ¬x3)', 'Result'],
    rows: [
      ['(T, T, T)', 'T ∨ F ∨ T = T', 'F ∨ T ∨ T = T', 'T ∨ T ∨ F = T', 'SATISFIABLE'],
      ['(T, T, F)', 'T ∨ F ∨ F = T', 'F ∨ T ∨ F = T', 'T ∨ T ∨ T = T', 'SATISFIABLE'],
      ['(T, F, T)', 'T ∨ T ∨ T = T', 'F ∨ F ∨ T = T', 'T ∨ F ∨ F = T', 'SATISFIABLE'],
      ['(T, F, F)', 'T ∨ T ∨ F = T', 'F ∨ F ∨ F = F', 'T ∨ F ∨ T = T', 'FALSIFIED (C2)'],
      ['(F, T, T)', 'F ∨ F ∨ T = T', 'T ∨ T ∨ T = T', 'F ∨ T ∨ F = T', 'SATISFIABLE'],
      ['(F, T, F)', 'F ∨ F ∨ F = F', 'T ∨ T ∨ F = T', 'F ∨ T ∨ T = T', 'FALSIFIED (C1)'],
      ['(F, F, T)', 'F ∨ T ∨ T = T', 'T ∨ F ∨ T = T', 'F ∨ F ∨ F = F', 'FALSIFIED (C3)'],
      ['(F, F, F)', 'F ∨ T ∨ F = T', 'T ∨ F ∨ F = T', 'F ∨ F ∨ T = T', 'SATISFIABLE'],
    ],
    conclusion:
      '5 of 8 truth assignments satisfy the formula; assignments (T,F,F), (F,T,F), and (F,F,T) fail one clause each.',
  },
  examQuestions: [
    {
      id: '3sat-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question:
        'Explain why 3-SAT belongs to NP even though the best known solver takes exponential O(2^n) worst-case time.',
      hint: 'Separate finding a solution from checking a given truth assignment.',
      solutionSteps: [
        'Membership in NP requires a deterministic polynomial-time VERIFIER given a certificate.',
        'Here, the certificate is a truth assignment (x_1, ..., x_n) ∈ {T, F}^n of size n bits.',
        'Evaluating m clauses of 3 literals each takes O(m) time, which is polynomial in the formula size. Hence 3-SAT ∈ NP.',
      ],
      finalAnswer:
        'Given a candidate assignment, verifying all m clauses takes O(m) polynomial time, placing 3-SAT in NP.',
    },
    {
      id: '3sat-q2',
      difficulty: 'Medium',
      marks: '4 Marks',
      question:
        'Why is 3-SAT (CNF) NP-Complete while 3-DNF Satisfiability (OR of 3-literal AND-clauses) is in P?',
      hint: 'To satisfy an OR of clauses, how many clauses must evaluate to True?',
      solutionSteps: [
        'In 3-DNF, the formula is C_1 ∨ C_2 ∨ ... ∨ C_m where each C_i = (l_1 ∧ l_2 ∧ l_3).',
        'The whole formula is True iff AT LEAST ONE term C_i can be made True, which holds iff C_i does not contain both a variable x and its negation ¬x — checkable in O(m) time!',
        'In 3-CNF, ALL clauses must be satisfied simultaneously, creating global variable coupling.',
      ],
      finalAnswer:
        '3-DNF only needs ONE non-contradictory AND-term (checkable in O(m)), whereas 3-CNF requires ALL OR-clauses satisfied simultaneously.',
    },
    {
      id: '3sat-q3',
      difficulty: 'Medium',
      marks: '5 Marks',
      question:
        'How does early pruning work in a 3-SAT state-space tree, and when can a clause trigger pruning before reaching depth n?',
      hint: 'What happens if a clause uses variables {x_1, x_2, x_3} inside a 4-variable formula?',
      solutionSteps: [
        'As soon as all 3 variables appearing in a clause C_k are assigned, C_k can be evaluated even if other variables (e.g., x_4..x_n) are still unassigned.',
        'If all 3 literals of C_k evaluate to False, C_k is FALSIFIED; since the formula is a conjunction (AND), no extension below this node can satisfy C_k, so the entire subtree of size 2^(n - depth) is pruned.',
      ],
      finalAnswer:
        'When all literals in any clause become False at depth d < n, the whole conjunction fails and the remaining 2^(n-d) leaves are pruned immediately.',
    },
    {
      id: '3sat-q4',
      difficulty: 'Hard',
      marks: '5 Marks',
      question:
        'State the Cook–Levin Theorem and explain its role in proving other problems (like Clique or Vertex Cover) are NP-Complete.',
      hint: 'What was the very first NP-Complete problem, and how does transitivity of <=_p work?',
      solutionSteps: [
        'The Cook–Levin Theorem proved that Boolean Satisfiability (SAT), and by a simple clause-splitting reduction 3-SAT, is NP-Complete: every problem in NP reduces to 3-SAT in polynomial time.',
        'Because polynomial-time reductions are transitive, we no longer need to reduce EVERY NP problem from scratch to prove a new problem X is NP-Hard — we only need to show 3-SAT <=_p X (and X ∈ NP).',
      ],
      finalAnswer:
        'Cook–Levin established SAT/3-SAT as the root NP-Complete problem, enabling simple single-reduction proofs (3-SAT <=_p X) via transitivity.',
    },
  ],
};
