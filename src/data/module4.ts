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
  THREE_SAT_PSEUDOCODE,
  THREE_SAT_PSEUDOCODE_EXPLANATIONS,
} from '@/algorithms/threeSat';
import {
  toCppExplained,
  toPlainCodeLines,
  toPseudocodeExplained,
} from '@/lib/codeFormat';
import type { TopicStudyData } from '@/types/study';

export const COMPLEXITY_ND_PSEUDOCODE: string[] = [
  'NondetVerify(x):  // Guess + Check in NP',
  '  cert = choice()  // Stage 1: guess answer in O(1)',
  '  if size(cert) > poly(|x|): return FAILURE',
  '  ok = verifyDeterministically(x, cert)  // O(|x|^k)',
  '  if ok: return SUCCESS',
  '  return FAILURE',
  '',
  'ProveNPComplete(X):  // 2-Step Exam Proof',
  '  1. Build polynomial verifier V(x, cert) -> X in NP',
  '  2. Pick known NPC Y and map Y <=_p X -> X in NP-Hard',
  '  return X in NP-Complete  // NP intersect NP-Hard',
];

export const NAIVE_MATCHING_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Naive Pattern Matching slides pattern P one character at a time across text T and compares all characters left-to-right at every alignment.',
    keyIdea:
      'Imagine hunting for the word "ABC" on a printed banner by sliding a tiny cutout window 1 letter right at a time and re-checking every letter from scratch—even if you just matched 9 letters before failing on letter 10!',
    stepsOverview: [
      'Loop starting index i from 0 up to n - m (inclusive).',
      'Compare text[i + j] with pattern[j] for j = 0..m-1; break immediately on mismatch.',
      'If j reaches m without breaking, record a full match at index i.',
      'Slide i forward by 1 and restart j from 0.',
    ],
    pitfalls: [
      'Loop upper bound MUST be `i <= n - m` (inclusive!), NOT `i < n - m`; missing `=` skips a match touching the end of T.',
      'On repetitive inputs like T = "AAAAAAAAB" and P = "AAAB", every shift matches (m - 1) chars before failing on the last char, hitting O(n · m).',
      'If P is longer than T (m > n), the outer loop executes 0 times (cast `.size()` to `(int)` in C++ so `n - m` never underflows unsigned size_t!).',
    ],
  },
  complexity: {
    best: 'O(n) (fails at P[0] on every shift)',
    average: 'O(n) on random text',
    worst: 'O((n - m + 1) · m) = O(n · m)',
    space: 'O(1) auxiliary space',
    keyConstraint: 'Zero preprocessing needed, but slows down to O(n · m) on repetitive text like "AAAA...B".',
    examRelevance: 'Must-Code nested-loop algorithm and baseline explaining why KMP is faster.',
    notes:
      'Worst case happens when T = "A...A" and P = "A...AB", making m comparisons at each of the (n - m + 1) alignments.',
  },
  theory: {
    whatIsIt:
      'Pattern Matching asks: given a long string **Text `T`** (length `n`) and a short string **Pattern `P`** (length `m`), find EVERY starting index `i` where `P` appears inside `T`. The **Naive (Brute-Force)** algorithm tries every possible starting shift `i = 0, 1, ..., n - m` one notch at a time, comparing `T[i + j]` against `P[j]` until either a mismatch breaks out or all `m` characters match.',
    realLifeAnalogy:
      'Picture checking a bicycle padlock combination `"AAAB"` against a ticker tape `"AAAAAAAAB"` through a 4-letter cardboard window. At slot 0 you match `A`, `A`, `A`, then fail at `B`; instead of remembering the `A`s you already saw, you slide the cardboard window 1 notch right and stubbornly re-check `A, A, A, B` all over again!',
    keyTerms: [
      {
        term: 'Text T (length n)',
        meaning: 'The main long string being searched (indexed `0..n-1`).',
      },
      {
        term: 'Pattern P (length m)',
        meaning: 'The target substring we want to find inside `T` (`0..m-1`).',
      },
      {
        term: 'Shift i (0..n-m)',
        meaning: 'Current starting position in `T` lined up underneath `P[0]`. Stops at `n - m` so `P` fits inside `T`.',
      },
      {
        term: 'Best Case O(n)',
        meaning: 'First letter `P[0]` mismatches immediately at almost every shift (1 check per shift).',
      },
      {
        term: 'Worst Case O(nm)',
        meaning: 'Every shift matches `m - 1` characters and fails only at the end (`T="AAAAAAAAB"`, `P="AAAB"`).',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Measure Lengths & Slide Outer Shift i (0 to n - m)',
        detail:
          'Find `n = text.size()` and `m = pattern.size()`. Slide starting index `i` from `0` through `n - m` inclusive (stopping early when fewer than `m` letters remain).',
      },
      {
        stepTitle: 'Compare Characters Left-to-Right Using j',
        detail:
          'Reset `j = 0`. While `j < m` and `text[i + j] == pattern[j]`, increment `j`. On ANY mismatch, break out immediately.',
      },
      {
        stepTitle: 'Detect a Complete Match (j == m)',
        detail:
          'If the inner loop walked all the way to `j == m` without breaking, record starting index `i` in `matches`.',
      },
      {
        stepTitle: 'Shift Right by 1 & Restart j = 0',
        detail:
          'Move `i` forward by 1 regardless of how many characters just matched, and repeat until `i == n - m`.',
      },
    ],
    workedDemo: {
      title: 'Shift-by-Shift Demo: T = "ABAAABCDABC", P = "ABC"',
      inputSummary: 'n = 11, m = 3 -> last valid shift is n - m = 11 - 3 = 8 (9 total shifts: 0..8)',
      steps: [
        {
          step: 'Shift i = 0..1',
          action: 'i=0 aligns "ABA": A=A, B=B, A!=C (3 compares -> fail). i=1 aligns "BAA": B!=A (1 compare -> fail)',
          stateAfter: 'Total compares = 4 · Matches = []',
        },
        {
          step: 'Shift i = 2..3',
          action: 'i=2 aligns "AAA": A=A, A!=B (2 compares -> fail). i=3 aligns "AAA": A=A, A!=B (2 compares -> fail)',
          stateAfter: 'Total compares = 8 · Matches = []',
        },
        {
          step: 'Shift i = 4',
          action: 'i=4 aligns "ABC": A=A, B=B, C=C (j reaches m = 3!)',
          stateAfter: 'MATCH at index 4! · Total compares = 11',
        },
        {
          step: 'Shift i = 5..8',
          action: 'i=5,6,7 fail at j=0 (3 compares). i=8 aligns "ABC": A=A, B=B, C=C!',
          stateAfter: 'MATCH at index 8! Final Matches = [4, 8] (17 total comparisons)',
        },
      ],
      finalAnswer:
        'Found matches at indices 4 and 8 using 17 comparisons (out of max possible 9 × 3 = 27). Try T="AAAAAAAAB", P="AAAB" in Step 2 to watch O(nm) worst case live!',
    },
    whyItWorksAndRules: [
      'Why Stop at `i <= n - m`? A match starting at `i` covers `T[i .. i + m - 1]`. If `i > n - m`, then `i + m - 1 >= n`, running off the end of `T`!',
      'C++ Signed Cast Rule: Always write `(int)text.size()` BEFORE subtracting `n - m`! In C++, `.size()` returns unsigned `size_t`, so `2 - 5` wraps around to a giant positive integer (~4 billion) if `m > n`!',
      'Naive vs. KMP Trade-off: Naive uses `O(1)` extra memory and zero setup, whereas KMP invests `O(m)` memory to avoid ever re-checking matched characters (`O(n + m)` time).',
    ],
    whenToUseAndLimits: {
      bestFor: 'Short texts, tiny patterns, or non-repetitive alphabets where `P[0]` mismatches almost everywhere in `O(n)` time.',
      avoidWhen: 'Long DNA/binary streams or repetitive strings where `O(n · m)` worst case causes Time Limit Exceeded (use KMP!).',
      timeComplexity: 'O(n) best · O(n · m) worst',
      spaceComplexity: 'O(1)',
      complexityInWords:
        'Uses no extra table (`O(1)` memory), checking up to `(n - m + 1) × m` characters when every shift almost finishes matching.',
    },
  },
  shortPseudocode: NAIVE_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1 - 2',
      title: '1. Measure String Lengths n and m',
      explanation:
        'Compute `n = len(text)` and `m = len(pattern)`. If `m > n`, the loop `0 to n - m` never runs and returns `[]`.',
    },
    {
      lines: '3 - 6',
      title: '2. Slide Shift i & Compare P[0..m-1] Left-to-Right',
      explanation:
        'Test every starting position `i = 0..n-m`. Reset `j = 0` and advance `j` as long as `text[i + j]` matches `pattern[j]`, stopping on the first mismatch.',
    },
    {
      lines: '7 - 8',
      title: '3. Record Complete Matches & Return',
      explanation:
        'If `j` reached `m` without mismatching, every character matched at shift `i`—save `i` to `matches`, then return `matches` after all shifts finish.',
    },
  ],
  cppCode: toPlainCodeLines(NAIVE_CPP_CODE, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(NAIVE_CPP_CODE, true).join('\n'),
  cppExplained: toCppExplained(NAIVE_CODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: T = "ABAAABCDABC", P = "ABC" (n = 11, m = 3)',
    inputDescription: 'Check shifts s = 0 .. 8 (11 - 3 = 8) comparing T[s + j] vs P[j].',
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
      finalAnswer: 'T = "A^n", P = "A^(m-1)B"; exact comparisons = (n - m + 1) * m = Theta(n * m).',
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
      finalAnswer: 'O(n) when mismatches occur at j = 0 at nearly every shift (no preprocessing needed).',
    },
    {
      id: 'naive-q3',
      difficulty: 'Medium',
      marks: '4 Marks',
      question: 'Why is the outer loop condition `i <= n - m` instead of `i < n`?',
      hint: 'What happens if `i > n - m` when trying to compare `T[i + m - 1]`?',
      solutionSteps: [
        'A pattern of length m starting at index i spans indices i, i + 1, ..., i + m - 1.',
        'For i + m - 1 < n to stay within T[0..n-1], we require i <= n - m.',
        'Checking i > n - m reads past the end of T (fewer than m characters remain).',
      ],
      finalAnswer: 'Because `i = n - m` is the last starting index with at least m characters remaining in T.',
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
      'KMP (Knuth–Morris–Pratt) searches a text in guaranteed O(n + m) linear time by precomputing an LPS jump table so text pointer i NEVER steps backward.',
    keyIdea:
      'Instead of forgetting every letter you just matched like Naive search, KMP remembers self-overlaps inside P! When P[j] fails, `lps[j - 1]` instantly tells you how many starting letters of P ALREADY match the text right behind i—so you keep those matched letters and test `P[lps[j - 1]]` immediately!',
    stepsOverview: [
      'Phase 1 (buildLPS): Compute lps[0..m-1] storing the longest proper prefix of P[0..i] that equals a suffix.',
      'On buildLPS mismatch with len != 0, fall back `len = lps[len - 1]` without incrementing `i`.',
      'Phase 2 (kmpSearch): Walk text with `i` and pattern with `j`; advance both on match.',
      'On full match (`j == m`), save `i - j` and jump `j = lps[j - 1]`; on mismatch (`j != 0`), jump `j = lps[j - 1]` keeping `i` fixed.',
    ],
    pitfalls: [
      'A PROPER prefix cannot be the entire string itself, so `lps[0]` is ALWAYS `0`.',
      'On mismatch in both `buildLPS` (`len = lps[len - 1]`) and `kmpSearch` (`j = lps[j - 1]`), NEVER advance `i` during fallback—keep `i` frozen and re-check the same character!',
      'After recording a full match (`j == m`), jump `j = lps[j - 1]` instead of `j = 0`, so overlapping occurrences (like "AA" in "AAA") are caught.',
    ],
  },
  complexity: {
    best: 'O(n + m)',
    average: 'O(n + m)',
    worst: 'O(n + m) strict linear time',
    space: 'O(m) LPS table',
    keyConstraint: 'Text pointer `i` strictly moves forward (`0 -> n`); precomputes `lps[0..m-1]` first.',
    examRelevance: 'Must-Code 2-function C++ program and guaranteed LPS array hand-computation question.',
    notes:
      'Amortized potential proof: in `kmpSearch`, `i` advances at most `n` times and `j` falls back at most as often as it grew (`<= n`), bounding total scan work to `<= 2n`.',
  },
  theory: {
    whatIsIt:
      'Naive search runs slowly (`O(nm)`) because every mismatch throws away everything matched so far and moves text pointer `i` backward. **KMP (Knuth–Morris–Pratt)** fixes that completely: **text pointer `i` NEVER moves backward!** First, KMP inspects ONLY the pattern `P` in `O(m)` time to build the **LPS array** (`Longest Proper Prefix which is also a Suffix`). Then during the scan, `lps[j - 1]` tells pattern pointer `j` exactly how far back inside `P` to jump on a mismatch without re-reading earlier text.',
    realLifeAnalogy:
      'Imagine typing a secret passcode `"ABABC"` and after correctly typing `"ABAB"` you accidentally hit `\'X\'` instead of `\'C\'`. A Naive guard makes you erase everything and wait for the NEXT `\'A\'`. A KMP guard notices the END of `"ABAB"` ALREADY ends with `"AB"` (the start of your passcode!), so those last 2 letters count as `"AB"` already typed and you immediately wait for `\'A\'` at index 2!',
    keyTerms: [
      {
        term: 'Proper Prefix',
        meaning: 'A prefix starting at index 0 that is SHORTER than the full substring (e.g., proper prefixes of `"ABC"` are `""`, `"A"`, `"AB"`).',
      },
      {
        term: 'LPS[i]',
        meaning: 'Length of the longest PROPER prefix of `P[0..i]` that ALSO appears as a suffix ending at `i`. Always `lps[0] = 0`.',
      },
      {
        term: 'Pointer i (Text)',
        meaning: 'Scans text `T[0..n-1]` strictly left-to-right; NEVER decreases!',
      },
      {
        term: 'len = lps[len - 1]',
        meaning: 'Smart fallback inside `buildLPS`: if extending length `len` fails, try the longest shorter overlap inside `P[0..len-1]`.',
      },
      {
        term: 'j = lps[j - 1]',
        meaning: 'Smart jump inside `kmpSearch`: slides pattern right while keeping matched suffix letters lined up behind `i`.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Understand LPS on 3 Tiny Examples First',
        detail:
          '1) `"ABAB"`: `"AB"` is both prefix & suffix -> `lps = [0, 0, 1, 2]`. 2) `"AAAA"`: overlap grows each char -> `lps = [0, 1, 2, 3]`. 3) `"ABABC"`: `\'C\'` breaks overlap -> `lps = [0, 0, 1, 2, 0]`.',
      },
      {
        stepTitle: 'Phase 1: Build lps[0..m-1] Using len and i',
        detail:
          'Start `lps[0] = 0`, `len = 0`, `i = 1`. If `P[i] == P[len]`, increment `len`, store `lps[i] = len`, and advance `i++`. On mismatch: if `len != 0` shrink `len = lps[len - 1]` (keep `i` fixed!); else store `lps[i] = 0` and advance `i++`.',
      },
      {
        stepTitle: 'Phase 2: Scan Text Without Ever Backing Up i',
        detail:
          'Walk `i` over `T` and `j` over `P`. When `T[i] == P[j]`, increment BOTH `i++` and `j++`. When `j == m`, save match start `i - j` and jump `j = lps[j - 1]` (allowing overlapping matches!).',
      },
      {
        stepTitle: 'Jump j on Mismatch (Keep i Still)',
        detail:
          'When `T[i] != P[j]`: if `j != 0`, jump `j = lps[j - 1]` without changing `i`. Only when `j == 0` do we advance `i++`.',
      },
    ],
    workedDemo: {
      title: 'Building LPS for P = "ABABC" + Scanning T = "ABABDABABC"',
      inputSummary: 'Text T = "ABABDABABC" (n=10), Pattern P = "ABABC" (m=5)',
      steps: [
        {
          step: 'Phase 1: Build LPS("ABABC")',
          action: 'i=0:0 · i=1(B!=A):0 · i=2(A==A):1 · i=3(B==B):2 · i=4(C!=A -> len=lps[1]=0 -> C!=A):0',
          stateAfter: 'lps = [0, 0, 1, 2, 0] built in O(m) time',
        },
        {
          step: 'Phase 2: i=0..3',
          action: 'T[0..3]="ABAB" matches P[0..3]="ABAB" -> i=4, j=4',
          stateAfter: 'At i=4 (T[4]=\'D\' vs P[4]=\'C\'): MISMATCH!',
        },
        {
          step: 'Jump j = lps[3] = 2',
          action: 'Since j=4 != 0, jump j = lps[4-1] = 2 while i STAYS 4! Compare T[4]=\'D\' vs P[2]=\'A\' -> mismatch -> jump j=lps[1]=0 -> mismatch at j=0 -> i advances to 5!',
          stateAfter: 'Zero backtracking of i! Notice how we skipped checking i=1,2,3 cleanly.',
        },
        {
          step: 'Phase 2: i=5..9',
          action: 'T[5..9]="ABABC" matches P[0..4]="ABABC" -> i=10, j=5 (== m!)',
          stateAfter: 'MATCH saved at index i - j = 10 - 5 = 5! Jump j = lps[4] = 0 -> Done!',
        },
      ],
      finalAnswer:
        'LPS = [0, 0, 1, 2, 0], Match found at index 5 in O(n + m) time with text pointer i strictly moving forward!',
    },
    whyItWorksAndRules: [
      'Why `len = lps[len - 1]` (Instead of `len = 0`) Matters: Test `P = "AAACAAAA"` at `i = 7`: before `i = 7`, `len = 3` (`"AAA"`), and `P[7]=A != P[3]=C`. Setting `len = 0` would compare `P[0]=A == P[7]=A` and wrongly get `1`; using `len = lps[2] = 2` tries `"AAA"` properly and gets `lps[7] = 3`!',
      'Why `kmpSearch` Is Always O(n + m): `buildLPS` runs in `<= 2m` steps, and `kmpSearch` runs in `<= 2n` steps (`i` increases `<= n` times; `j` can only fall back as many steps as it previously grew, `<= n`). Total = `O(n + m)`.',
      'Why `j = lps[j - 1]` After Full Match (`j == m`): Finding `"AA"` inside `"AAA"` matches at index 0 (`j=2`). Jumping `j = lps[1] = 1` keeps the trailing `\'A\'` matched so it catches index 1 immediately!',
    ],
    whenToUseAndLimits: {
      bestFor: 'Exact single-pattern string search needing worst-case O(n + m) speed and streaming text (no backward jumps in T).',
      avoidWhen: 'Simultaneously searching thousands of patterns (Aho–Corasick automaton handles multiple patterns together).',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(m)',
      complexityInWords:
        'Spends `O(m)` time & space building `lps[0..m-1]`, then walks `T` in linear `O(n)` time (`<= 2n` comparisons).',
    },
  },
  shortPseudocode: KMP_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1 - 5',
      title: '1. Initialize buildLPS & Extend Matching Border',
      explanation:
        'Start `lps[0] = 0`, `len = 0`, `i = 1`. When `P[i] == P[len]`, the matching prefix/suffix border grows by 1 (`len++`, `lps[i] = len`, `i++`).',
    },
    {
      lines: '6 - 8',
      title: '2. Fall Back len = lps[len - 1] (Never Advance i!)',
      explanation:
        'When `P[i] != P[len]` and `len > 0`, jump `len = lps[len - 1]` to test the longest shorter border without changing `i`. Only when `len == 0` do we record `lps[i] = 0` and advance `i++`.',
    },
    {
      lines: '9 - 15',
      title: '3. KMP Scan: Advance Match & Handle Full Match Overlap',
      explanation:
        'Precompute `lps`. Compare `T[i]` and `P[j]`: on match advance both `i++`, `j++`. When `j == m`, save match at `i - j` and jump `j = lps[j - 1]` so overlapping matches are never skipped.',
    },
    {
      lines: '16 - 18',
      title: '4. Jump j on Mismatch (Text i Stays Put)',
      explanation:
        'If `T[i] != P[j]` after `j > 0` matches, slide pattern via `j = lps[j - 1]` while `i` stays fixed. Only if `j == 0` does `i++` move to the next character of `T`.',
    },
  ],
  cppCode: toPlainCodeLines(KMP_CPP_CODE, false).join('\n'),
  cppCodeWithComments: toPlainCodeLines(KMP_CPP_CODE, true).join('\n'),
  cppExplained: toCppExplained(KMP_CODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: LPS Table for P = "ABABCABAB" (m = 9)',
    inputDescription: 'Trace buildLPS(P) computing lps[0..8] using len and i.',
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
      question: 'Compute the LPS array for pattern P = "AABAACAABAA" (length 11).',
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
        'Prove why `kmpSearch` performs at most 2n character comparisons even though the `j = lps[j - 1];` branch does not increment `i`.',
      hint: 'Use a potential argument on `j` (how much `j` can grow vs shrink).',
      solutionSteps: [
        'Text pointer `i` starts at 0 and NEVER decrements; each match or `j == 0` mismatch increments `i`, which can happen at most n times.',
        'Every time `j` increases by +1, `i` also increases by +1, so `j` can increase at most n times in total across the whole scan.',
        'Each `j = lps[j - 1]` fallback strictly decreases `j` by at least 1, and `j >= 0` always holds. Therefore at most n fallbacks can occur.',
        'Total loop steps <= n (increments of i) + n (decrements of j) = 2n = O(n).',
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
      hint: 'Test P = "AAACAAAA" at the last character i = 7.',
      solutionSteps: [
        'For P = "AAACAAAA", at i = 6 we have len = 3 (`"AAA"` matching prefix `"AAA"`). At i = 7 (`A`), `P[7]=A != P[3]=C` fails!',
        'If we wrongly reset `len = 0`, we would test `P[0]=A == P[7]=A` and falsely get `lps[7] = 1`, missing the true longest border `"AAA"` of length 3!',
        'Falling back via `len = lps[len - 1] = lps[2] = 2` tests `P[2]=A == P[7]=A`, immediately getting the right `lps[7] = 3`!',
      ],
      finalAnswer:
        'Resetting to 0 skips shorter non-empty borders; `len = lps[len - 1]` steps down to the next-longest valid prefix-suffix border (e.g., P = "AAACAAAA" at index 7).',
    },
    {
      id: 'kmp-q4',
      difficulty: 'Hard',
      marks: '4 Marks',
      question: 'How can KMP find the smallest period of a string S of length n in O(n) time?',
      hint: 'Examine `p = n - lps[n - 1]`.',
      solutionSteps: [
        'Compute `lps` for S in O(n) time.',
        'Let `p = n - lps[n - 1]`. If `n % p == 0`, then S consists of exact repetitions of its prefix S[0..p-1], so `p` is the smallest period.',
        'Otherwise, S is not an exact power of a shorter string (smallest period is n).',
      ],
      finalAnswer: 'Let p = n - lps[n - 1]; if n % p == 0, the smallest period is p, else n.',
    },
  ],
};

export const COMPLEXITY_CLASSES_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      'Computational complexity groups YES/NO decision problems by whether they can be SOLVED quickly (P) vs CHECKED quickly (NP), and identifies the hardest problems (NP-Complete & NP-Hard).',
    keyIdea:
      'Think of a Sudoku puzzle: solving an empty grid from scratch takes hard searching, but if a friend hands you a filled grid, checking that every row, column, and 3×3 box holds 1–9 takes just seconds! Fast to solve = P; fast to verify = NP (Nondeterministic Polynomial—NOT "Not Polynomial"!).',
    stepsOverview: [
      'Class P: YES/NO problems solvable fast in O(n^k) time (Sorting, Dijkstra, MST, 2-Coloring, 2-SAT).',
      'Class NP: YES/NO problems whose answer certificate is verifiable in O(n^k) time (includes ALL of P!).',
      'Class NP-Hard: At least as hard as every problem in NP (Y <=_p X); need NOT be in NP (Halting Problem, Optimization TSP).',
      'Class NP-Complete (NP ∩ NP-Hard): Hardest YES/NO problems inside NP (3-SAT, Clique, Vertex Cover, 3-Coloring).',
    ],
    pitfalls: [
      'NP does NOT mean "Not Polynomial" — it means Nondeterministic Polynomial, so P ⊆ NP.',
      'To prove X is NP-Hard, ALWAYS reduce FROM a known NP-Complete problem Y TO X (`Y <=_p X`), NEVER backwards (`X <=_p Y`)!',
      'Optimization problems ("Find shortest tour" / "Find max profit") are NP-Hard rather than NP-Complete because NP and NP-Complete contain strictly YES/NO decision problems.',
    ],
  },
  complexity: {
    best: 'P: O(n^k) deterministic solve',
    average: 'NP: O(n^k) deterministic verify',
    worst: 'Known NPC algorithms take O(2^n) unless P = NP',
    space: 'Polynomial-size certificates',
    keyConstraint: 'NP means "Nondeterministic Polynomial" (fast verifier), NOT "Not Polynomial"! Always reduce known NPC Y <=_p X.',
    examRelevance: 'Core CSE246 theory exam topic: Euler diagram, P vs NP, Halting Problem, and 2-step NPC proofs.',
    notes:
      'If ANY single NP-Complete problem is ever solved in deterministic polynomial time, then every problem in NP becomes solvable in polynomial time (P = NP).',
  },
  theory: {
    whatIsIt:
      'Computer scientists group problems by difficulty. First, separate **Decision Problems** (YES/NO questions like *"Is there a subset adding up to 18?"*) from **Optimization Problems** (*"Find the maximum possible sum"*). **Class P** holds decision problems we can SOLVE fast in polynomial `O(n^k)` time. **Class NP** holds decision problems where—even if solving is slow—we can **VERIFY** a candidate YES-certificate in fast `O(n^k)` time!',
    realLifeAnalogy:
      'Imagine two tasks with a giant 1,000-piece jigsaw puzzle (or Sudoku). **Solving it from scratch** deterministically means testing combinations step by step (very slow!). **Checking someone’s completed puzzle** only requires glancing across the finished picture once—fast polynomial verification! That difference (Solving vs. Verifying) is literally the famous **P vs. NP** question.',
    keyTerms: [
      {
        term: 'Class P',
        meaning: 'YES/NO problems solved deterministically in polynomial `O(n^k)` time (e.g., Sorting, Dijkstra, MST, 2-SAT).',
      },
      {
        term: 'Class NP',
        meaning: 'Nondeterministic Polynomial (NOT "Not Polynomial"!): YES-answers can be verified deterministically in `O(n^k)` time. Every P problem is in NP (`P ⊆ NP`).',
      },
      {
        term: 'Deterministic vs. Non-Deterministic',
        meaning: 'Deterministic follows 1 fixed sequential path; Non-Deterministic "magically guesses" a certificate via `choice()` in O(1), then verifies it deterministically in O(n^k).',
      },
      {
        term: 'Reduction (Y <=_p X)',
        meaning: 'Fast polynomial translator turning ANY input for problem `Y` into an equivalent input for `X`—meaning solving `X` solves `Y`, so `X` is AT LEAST as hard as `Y`.',
      },
      {
        term: 'NP-Hard vs. NP-Complete',
        meaning: '`NP-Hard`: at least as hard as everything in NP (even Halting Problem or Optimization TSP!). `NP-Complete`: inside `NP ∩ NP-Hard` (hardest YES/NO problems inside NP, like 3-SAT & Clique).',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Step 1: Check Decision vs. Optimization Framing',
        detail:
          'NP and NP-Complete contain ONLY YES/NO decision problems! Turning "Find shortest TSP tour" (Optimization -> NP-Hard) into "Does a tour of length <= K exist?" puts it inside NP-Complete.',
      },
      {
        stepTitle: 'Step 2: Understand NP via Guess-and-Verify',
        detail:
          'A problem is in NP if a Non-Deterministic machine can guess a polynomial-size certificate (like a subset or truth assignment) and a Deterministic verifier checks it in `O(n^k)` time.',
      },
      {
        stepTitle: 'Step 3: Master Reduction Direction (Known NPC Y <=_p X)',
        detail:
          'Think of `<=_p` like `<=` ("no harder than"): `Y <=_p X` reads "`Y` is no harder than `X`", which proves `X` is at least as hard as known NPC `Y`!',
      },
      {
        stepTitle: 'Step 4: Write the 2-Step Exam Proof for NP-Completeness',
        detail:
          'Always write BOTH: (1) Prove `X ∈ NP` by describing a polynomial-time verifier; (2) Prove `X ∈ NP-Hard` by reducing a known NPC problem `Y <=_p X`.',
      },
    ],
    workedDemo: {
      title: 'Verifying a Subset-Sum Certificate + 2-Step NP-Complete Exam Template',
      inputSummary: 'Instance: Set S = {3, 7, 11, 14}, Target T = 18. Candidate Certificate = {7, 11}.',
      steps: [
        {
          step: 'Deterministic Search',
          action: 'Try subsets {}, {3}, {7}, {11}, {14}, {3,7}, {3,11}, {7,11}... checking up to 2^4 = 16 subsets',
          stateAfter: 'Takes exponential O(2^n) worst case to find from scratch',
        },
        {
          step: 'Step 1 (Show X ∈ NP)',
          action: 'Given certificate {7, 11}, check elements belong to S and sum: 7 + 11 = 18 == Target',
          stateAfter: 'Verified YES in O(n) polynomial time! -> Subset Sum is in NP',
        },
        {
          step: 'Step 2 (Show X ∈ NP-Hard)',
          action: 'Reduce known NPC 3-SAT <=_p Subset Sum (polynomial-time gadget encoding clauses into base-10 integers)',
          stateAfter: 'Any 3-SAT solver could use Subset Sum -> Subset Sum is NP-Hard',
        },
        {
          step: 'Final Classification',
          action: 'Combine Step 1 (NP) + Step 2 (NP-Hard)',
          stateAfter: 'Subset Sum (Decision) ∈ NP ∩ NP-Hard = NP-Complete!',
        },
      ],
      finalAnswer:
        'Decision Subset-Sum is NP-Complete; meanwhile, Halting Problem is undecidable (cannot verify in finite time -> NP-Hard \\ NP).',
    },
    whyItWorksAndRules: [
      '#1 Exam Trap: **NP NEVER means "Not Polynomial"!** Every problem in `P` (like Sorting or Dijkstra) is automatically inside `NP` (`P ⊆ NP`).',
      'What Happens If P = NP? Classes `P`, `NP`, and `NP-Complete` collapse into ONE circle—yet `NP-Hard` stays strictly bigger because undecidable problems like the Halting Problem still cannot be solved!',
      'Arrow Direction Rule: `Y <=_p X` means `Y` reduces to `X`. Always put the KNOWN NP-Complete problem on the LEFT (`3-SAT <=_p X`), NEVER `X <=_p 3-SAT`!',
    ],
    whenToUseAndLimits: {
      bestFor: 'Identifying whether a problem has a fast polynomial algorithm (`P`) vs likely requires exponential search/heuristics (`NPC`).',
      avoidWhen: 'Trying to find an exact `O(n^k)` algorithm for an NP-Complete problem before checking approximation, DP on small weights, or backtracking.',
      timeComplexity: 'P: O(n^k) solve · NP: O(n^k) verify',
      spaceComplexity: 'Poly-size certificates',
      complexityInWords:
        'Problems in P solve fast from scratch; NP problems check a given certificate fast; NP-Complete are the hardest problems inside NP.',
    },
  },
  shortPseudocode: COMPLEXITY_ND_PSEUDOCODE,
  pseudocodeExplained: [
    {
      lines: '1 - 3',
      title: '1. Non-Deterministic Stage 1: Guess a Certificate',
      explanation:
        'Use conceptual `choice()` to guess a candidate answer (`cert`) of polynomial size in `O(1)` nondeterministic time—for example guessing a truth assignment or subset.',
    },
    {
      lines: '4 - 6',
      title: '2. Deterministic Stage 2: Verify in Polynomial Time',
      explanation:
        'Run a normal deterministic checker `verifyDeterministically(x, cert)` in `O(|x|^k)` time. The nondeterministic machine accepts `x` iff AT LEAST ONE guess reaches `SUCCESS`.',
    },
    {
      lines: '8 - 11',
      title: '3. Two-Step Exam Proof Template for NP-Completeness',
      explanation:
        'To prove `X` is NP-Complete on an exam, always prove BOTH: (1) `X ∈ NP` via a polynomial-time verifier, AND (2) `X ∈ NP-Hard` via a polynomial reduction `Y <=_p X` from a known NPC problem like 3-SAT.',
    },
  ],
  dryRun: {
    title: 'Two-Step Proof Template: Showing Decision Problem X is NP-Complete',
    inputDescription: 'Standard CSE246 exam proof structure (must include BOTH steps for full marks).',
    columns: ['Proof Step', 'Requirement', 'What You Write on Exam'],
    rows: [
      [
        'Step 1: X ∈ NP',
        'Polynomial-time verifier V(x, cert)',
        'Describe certificate (e.g., subset, coloring, truth assignment) and show checking constraints takes O(n^k) time.',
      ],
      [
        'Step 2: X ∈ NP-Hard',
        'Reduce known NPC Y <=_p X',
        'Pick a known NPC problem (3-SAT, Clique, VC, HamCycle), build polynomial-time map f(x), and prove x ∈ Y <=> f(x) ∈ X.',
      ],
      ['Conclusion', 'X ∈ NP ∩ NP-Hard', 'Therefore X is NP-Complete; solving X in P would collapse P = NP.'],
    ],
    conclusion:
      'Forgetting either Step 1 (membership in NP) or the reduction direction (Y <=_p X) is the #1 exam deduction.',
  },
  examQuestions: [
    {
      id: 'cc-q1',
      difficulty: 'Easy',
      marks: '4 Marks',
      question: 'Explain why the statement "NP stands for Non-Polynomial" is false, and show why P ⊆ NP.',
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
      question: 'Place the Halting Problem among {P, NP, NP-Hard, NP-Complete} assuming P != NP, and explain why.',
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
      question: 'Contrast the Decision version vs the Optimization version of 0/1 Knapsack in terms of complexity classes.',
      hint: 'Why can NP-Complete only contain YES/NO problems?',
      solutionSteps: [
        'Decision 0/1 Knapsack ("Given items, capacity W, and target K, is there a subset with weight <= W and value >= K?") outputs YES/NO and has a polynomial verifier -> it is NP-Complete.',
        'Optimization 0/1 Knapsack ("Find the maximum achievable value") does not output YES/NO, so technically it is NP-Hard (though reducible via binary search on K using at most O(log V_sum) decision calls).',
      ],
      finalAnswer: 'Decision 0/1 Knapsack is NP-Complete; Optimization 0/1 Knapsack is NP-Hard.',
    },
    {
      id: 'cc-q5',
      difficulty: 'Medium',
      marks: '5 Marks',
      question: 'Compare a Deterministic Algorithm vs a Non-Deterministic Algorithm using the Guess-and-Verify model.',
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
      question: 'What happens to the Euler diagram of P, NP, NP-Complete, and NP-Hard if someone proves P = NP tomorrow?',
      hint: 'Check what collapses and what remains outside NP.',
      solutionSteps: [
        'If P = NP, every problem in NP (including every NP-Complete problem like 3-SAT, Clique, and TSP-Decision) becomes deterministically solvable in polynomial time, so P = NP = NP-Complete.',
        'However, NP-Hard still remains strictly larger because undecidable problems (like the Halting Problem) and EXPTIME-complete problems cannot be in P.',
      ],
      finalAnswer: 'P, NP, and NP-Complete collapse into one class, while NP-Hard still extends outside (e.g., Halting Problem).',
    },
  ],
};

export const THREE_SAT_STUDY_DATA: TopicStudyData = {
  intuition: {
    summary:
      '3-SAT asks if you can assign True/False to Boolean variables x1..xn so that EVERY 3-literal OR-clause in an AND-formula evaluates to True.',
    keyIdea:
      'Picture n light switches wired to m security alarms: each alarm (clause) has 3 switches joined by OR (just ONE True switch turns that alarm green), and ALL alarms must be green together (AND). Checking a completed switch panel takes O(m), while searching from scratch builds a binary tree of up to 2^n paths!',
    stepsOverview: [
      'Branch on variables x1..xn in order: try True first, then False.',
      'Evaluate every clause: >= 1 True literal -> Satisfied; all 3 False -> Falsified.',
      'If ANY clause becomes Falsified, prune that entire subtree immediately.',
      'If depth == n with zero falsified clauses, record a valid satisfying assignment.',
    ],
    pitfalls: [
      'Do NOT confuse 3-CNF (AND of ORs -> NP-Complete) with 3-DNF (OR of ANDs -> P) or 2-SAT (2 literals per clause -> P)!',
      'Inside a single 3-CNF clause `(l1 ∨ l2 ∨ l3)`, only ONE literal needs to be True to turn the clause True; ALL clauses must hold True together.',
      'Once all 3 variables inside a clause are assigned and evaluate to False, prune immediately—waiting until depth n wastes exponential subtrees.',
    ],
  },
  complexity: {
    best: 'O(n · m)',
    average: 'Prunes early on falsified clauses',
    worst: 'O(2^n · m) search vs O(m) verify',
    space: 'O(n) assignment array & stack',
    keyConstraint: '3-CNF (3-SAT) is NP-Complete, whereas 2-SAT and 3-DNF are both solvable in polynomial time P!',
    examRelevance: 'Cook–Levin root NP-Complete problem + binary state-space tree dry-run question.',
    notes:
      'Checking a given assignment takes O(m) time (proving 3-SAT ∈ NP). State-space tree backtracking explores up to 2^n leaves.',
  },
  theory: {
    whatIsIt:
      'In **3-SAT**, you are given `n` True/False variables (`x1, x2, ..., xn`). A **literal** is either a variable (`x1`) or its negation (`¬x1`, meaning `NOT x1`). Three literals joined by OR (`∨`) form a **clause** like `(x1 ∨ ¬x2 ∨ x3)`, which is True as long as AT LEAST ONE of its 3 literals is True. A **3-CNF formula** connects `m` clauses with AND (`∧`), asking: *"Does ANY assignment of True/False to `x1..xn` make ALL `m` clauses True simultaneously?"*',
    realLifeAnalogy:
      'Imagine 3 roommates (`C1, C2, C3`) picking pizza toppings (`x1 = Mushroom`, `x2 = Onion`, `x3 = Olive`). Each roommate gives a 3-option OR wishlist like `C1 = (Mushroom OR NOT-Onion OR Olive)`—meaning Roommate 1 is happy if AT LEAST ONE wish comes true! Can the chef toggle each topping On/Off (`T`/`F`) so **EVERY** roommate is happy at once?',
    keyTerms: [
      {
        term: 'Literal (x or ¬x)',
        meaning: 'Either `x` (True when `x=T`) or its opposite `¬x` (True when `x=F`).',
      },
      {
        term: 'Clause (OR of 3)',
        meaning: 'Group of 3 literals joined by `∨` (`OR`). Turns green as soon as 1 literal is `T`; turns red (`Falsified`) if all 3 are `F`.',
      },
      {
        term: '3-CNF Formula (AND)',
        meaning: '`C1 ∧ C2 ∧ ... ∧ Cm`: EVERY clause must evaluate to True together.',
      },
      {
        term: 'Cook–Levin Theorem',
        meaning: 'Landmarked theorem proving SAT / 3-SAT was the FIRST NP-Complete problem—every problem in NP reduces to it.',
      },
      {
        term: 'Falsified Pruning',
        meaning: 'Killing a partial branch early whenever all 3 literals of ANY single clause are already False.',
      },
    ],
    howItWorksSteps: [
      {
        stepTitle: 'Check Every Clause Under Current Partial Assignment',
        detail:
          'Even if some variables are still `?`, check whether any clause already has ALL 3 literals `False`. If yes, NO child below can fix that clause—prune immediately!',
      },
      {
        stepTitle: 'Check Base Case (depth == n)',
        detail:
          'If all `n` variables have `T`/`F` values and zero clauses are falsified, EVERY clause must hold at least one True literal—save the satisfying assignment!',
      },
      {
        stepTitle: 'Branch Binary Tree (True then False)',
        detail:
          'At variable `x_(depth+1)`, set it to `True` and recurse left; then reset and try `False` and recurse right.',
      },
      {
        stepTitle: 'Unassign on Backtrack',
        detail:
          'Reset `assign[depth] = UNASSIGNED` after exploring both `T` and `F` so ancestor branches stay clean.',
      },
    ],
    workedDemo: {
      title: '3-Variable Binary Tree Demo (3 Clauses)',
      inputSummary: 'C1 = (x1 ∨ ¬x2 ∨ x3) · C2 = (¬x1 ∨ x2 ∨ x3) · C3 = (x1 ∨ x2 ∨ ¬x3)',
      steps: [
        {
          step: 'Root -> x1 = T',
          action: 'C1 has x1=T (already Satisfied!), C3 has x1=T (Satisfied!), C2 needs x2 or x3',
          stateAfter: 'Partial x1=T leaves C1=SAT, C2=Pending, C3=SAT',
        },
        {
          step: 'x1=T, x2=T',
          action: 'C2 gets x2=T (Satisfied!). Now ALL 3 clauses are already Satisfied regardless of x3!',
          stateAfter: 'Both (T,T,T) and (T,T,F) are SATISFIABLE leaves!',
        },
        {
          step: 'x1=T, x2=F, x3=F',
          action: 'Wait: x1=T -> x2=F -> x3=T works (C2 gets x3=T). Try x3=F: C2 becomes (F ∨ F ∨ F) = FALSIFIED!',
          stateAfter: 'Branch (T, F, F) PRUNED on C2!',
        },
        {
          step: 'Explore x1 = F Subtree',
          action: '(F,T,T) -> SAT; (F,T,F) falsifies C1 -> PRUNED; (F,F,T) falsifies C3 -> PRUNED; (F,F,F) -> SAT',
          stateAfter: 'Total: 5 Satisfying Assignments, 3 Falsified Leaves',
        },
      ],
      finalAnswer:
        'Formula is SATISFIABLE (e.g., (T,T,T), (T,T,F), (T,F,T), (F,T,T), (F,F,F)). Notice how checking one leaf takes O(m), while searching builds up to 2^n nodes!',
    },
    whyItWorksAndRules: [
      'Why 3-SAT Is NP-Complete: First, `3-SAT ∈ NP` because verifying ANY candidate assignment `(x1..xn)` takes just `O(m)` time. Second, by the **Cook–Levin Theorem**, every problem in `NP` reduces to SAT / 3-SAT—making 3-SAT the foundation for proving Clique, Vertex Cover, and 3-Coloring NP-Complete!',
      'Easy Decoys vs. 3-SAT: **2-SAT** (2 literals/clause) runs in fast linear `O(V + E)` time (`P`), and **3-DNF** (OR of 3-literal AND-terms) runs in `O(m)` time (`P`) because making just ONE term True satisfies the whole OR!',
      'Tree Pruning Power: In a 10-variable formula, if clause `(x1 ∨ x2 ∨ x3)` turns False at depth 3, pruning immediately skips `2^(10 - 3) = 128` wasted leaves!',
    ],
    whenToUseAndLimits: {
      bestFor: 'Boolean constraint solving, circuit verification, hardware testing, and NP-Completeness reduction proofs (`3-SAT <=_p X`).',
      avoidWhen: 'Large formulas with hundreds of variables unless using modern CDCL SAT heuristics.',
      timeComplexity: 'O(2^n · m) search · O(m) verify',
      spaceComplexity: 'O(n)',
      complexityInWords:
        'Verifying an answer is instant (`O(m)`), while finding one searches a binary decision tree of height `n` (`<= 2^n` leaves).',
    },
  },
  shortPseudocode: THREE_SAT_PSEUDOCODE,
  pseudocodeExplained: toPseudocodeExplained(THREE_SAT_PSEUDOCODE_EXPLANATIONS),
  dryRun: {
    title: 'Worked Trace: (x1 ∨ ¬x2 ∨ x3) ∧ (¬x1 ∨ x2 ∨ x3) ∧ (x1 ∨ x2 ∨ ¬x3)',
    inputDescription: 'Branch x1 -> x2 -> x3 with T before F; evaluate C1, C2, C3 at leaves.',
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
      question: 'Why is 3-SAT (CNF) NP-Complete while 3-DNF Satisfiability (OR of 3-literal AND-clauses) is in P?',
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
