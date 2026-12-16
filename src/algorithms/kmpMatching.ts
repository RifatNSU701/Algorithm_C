import type {
  CodeBlockExplanation,
  CppCodeLine,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export interface KmpMatchingState {
  phase: 'lps' | 'scan' | 'done';
  text: string;
  pattern: string;
  lps: Array<number | null>; // null = not yet filled
  lpsLen: number;
  lpsI: number;
  lpsFallbackFrom: number | null;
  lpsFallbackTo: number | null;
  scanI: number;
  scanJ: number;
  scanJumpFrom: number | null;
  scanJumpTo: number | null;
  scanJumpLpsIndex: number | null;
  kmpComparisons: number;
  lpsComparisons: number;
  naiveComparisons: number;
  matches: number[];
  textStates: SemanticState[];
  patternStates: SemanticState[];
}

export const KMP_PRESETS = [
  {
    id: 'kmp-clrs',
    name: 'Standard KMP: T="ABABDABACDABABCABAB", P="ABABCABAB"',
    text: 'ABABDABACDABABCABAB',
    pattern: 'ABABCABAB',
  },
  {
    id: 'kmp-worst-naive',
    name: 'Linear Speedup: T="AAAAAAAAB", P="AAAB"',
    text: 'AAAAAAAAB',
    pattern: 'AAAB',
  },
];

export const KMP_PSEUDOCODE: string[] = [
  'Algorithm buildLPS(pattern):',
  '  Set lps[0] = 0, len = 0 (prefix length), i = 1',
  '  While i < length of pattern:',
  '    If pattern[i] == pattern[len]:',
  '      len++, store lps[i] = len, and advance i++',
  '    Else if len != 0 (mismatch after matched prefix):',
  '      Fallback len = lps[len - 1] (keep i fixed!)',
  '    Else (len == 0):',
  '      Set lps[i] = 0 and advance i++',
  '',
  'Algorithm kmpSearch(text, pattern):',
  '  Precompute lps = buildLPS(pattern); start i = 0, j = 0',
  '  While i < length of text:',
  '    If text[i] == pattern[j]:',
  '      Advance both i++ and j++',
  '      If j == length of pattern:',
  '        Record match at i - j, then jump j = lps[j - 1]',
  '    Else if j != 0 (mismatch mid-pattern):',
  '      Jump j = lps[j - 1] (text pointer i never goes back!)',
  '    Else (mismatch at j == 0):',
  '      Advance text pointer i++',
];

export const KMP_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <string>' },
  { code: '#include <vector>' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'vector<int> buildLPS(const string& pattern) {' },
  { code: '    int m = (int)pattern.size();' },
  { code: '    vector<int> lps(m, 0);', comment: 'lps[0] = 0 (single char has no proper prefix)' },
  { code: '    int len = 0;', comment: 'Length of the longest matching prefix so far' },
  { code: '    int i = 1;', comment: 'Current index in pattern we are filling' },
  { code: '    while (i < m) {' },
  { code: '        if (pattern[i] == pattern[len]) {' },
  { code: '            len++;', comment: 'Prefix & suffix match extends by 1 char!' },
  { code: '            lps[i] = len;' },
  { code: '            i++;' },
  { code: '        } else if (len != 0) {' },
  { code: '            len = lps[len - 1];', comment: 'Shrink to next-best border; do NOT advance i yet!' },
  { code: '        } else {' },
  { code: '            lps[i] = 0;', comment: 'len is 0 -> no prefix matches suffix ending at i' },
  { code: '            i++;' },
  { code: '        }' },
  { code: '    }' },
  { code: '    return lps;' },
  { code: '}' },
  { code: '' },
  { code: 'vector<int> kmpSearch(const string& text, const string& pattern) {' },
  { code: '    int n = (int)text.size(), m = (int)pattern.size();' },
  { code: '    vector<int> lps = buildLPS(pattern);', comment: 'Precompute jump table in O(m)' },
  { code: '    vector<int> matches;' },
  { code: '    int i = 0, j = 0;', comment: 'i walks text (never moves back!), j walks pattern' },
  { code: '    while (i < n) {' },
  { code: '        if (text[i] == pattern[j]) {', comment: 'Characters match -> move both pointers forward' },
  { code: '            i++;' },
  { code: '            j++;' },
  { code: '            if (j == m) {', comment: 'Whole pattern matched!' },
  { code: '                matches.push_back(i - j);', comment: 'Save starting index of match' },
  { code: '                j = lps[j - 1];', comment: 'Reuse overlap so overlapping matches still work' },
  { code: '            }' },
  { code: '        } else if (j != 0) {' },
  { code: '            j = lps[j - 1];', comment: 'Mismatch after j chars: jump j back, keep i fixed!' },
  { code: '        } else {' },
  { code: '            i++;', comment: 'Mismatch at pattern[0]: just move text i forward' },
  { code: '        }' },
  { code: '    }' },
  { code: '    return matches;' },
  { code: '}' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    string text, pattern;' },
  { code: '    cin >> text >> pattern;' },
  { code: '    vector<int> ans = kmpSearch(text, pattern);' },
  { code: '    for (int idx : ans) cout << "Match at " << idx << "\\n";' },
  { code: '    return 0;' },
  { code: '}' },
];

export const KMP_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'kmp-lps-init',
    title: 'Initialize buildLPS(pattern)',
    lineRange: [6, 10],
    explanation:
      'lps[i] stores the length of the longest proper prefix of pattern[0..i] that equals a suffix ending at i. Because a proper prefix cannot be the whole 1-char string, `lps[0] = 0`, `len = 0`, and we start at `i = 1`.',
  },
  {
    id: 'kmp-lps-fallback',
    title: 'Match vs Tricky `len = lps[len - 1]` Fallback',
    lineRange: [11, 21],
    explanation:
      'On `pattern[i] == pattern[len]`, increment `len`, record `lps[i] = len`, and advance `i++`. On mismatch when `len != 0`, we shrink `len = lps[len - 1]`—meaning we try the longest SHORTER border that already matched `pattern[0..len-1]`—and re-compare against the SAME `pattern[i]`!',
    examTrap:
      'Two massive exam traps: (1) Writing `len = 0;` instead of `len = lps[len - 1];` misses shorter valid borders like "AAA" in "AAACAAAA"; (2) Incrementing `i++` during fallback skips computing `lps[i]`!',
  },
  {
    id: 'kmp-scan-match',
    title: 'KMP Text Scan & Overlapping Match Fallback',
    lineRange: [30, 38],
    explanation:
      '`i` scans text left-to-right and NEVER decreases. Whenever characters match, advance both `i++` and `j++`. When `j == m`, save match start `i - j`, then jump `j = lps[j - 1]` (NOT `0`) so overlapping matches like "AA" in "AAA" are never missed.',
  },
  {
    id: 'kmp-scan-mismatch',
    title: 'Never Backtrack `i`: Jump `j = lps[j - 1]`',
    lineRange: [39, 44],
    explanation:
      'If `text[i] != pattern[j]` after `j > 0` matches, we already know `pattern[0..lps[j-1]-1]` matches text right before `i`. Jumping `j = lps[j - 1]` aligns that prefix right under `i` without moving `i` backward—guaranteeing O(n + m) total time!',
  },
];

function countNaiveComparisons(text: string, pattern: string): number {
  const n = text.length;
  const m = pattern.length;
  if (m === 0 || m > n) return 0;
  let total = 0;
  for (let s = 0; s <= n - m; s++) {
    for (let j = 0; j < m; j++) {
      total += 1;
      if (text[s + j] !== pattern[j]) break;
    }
  }
  return total;
}

export function generateKmpMatchingSteps(
  rawText: string,
  rawPattern: string
): SimulationStep<KmpMatchingState>[] {
  const text = (rawText.trim() || 'ABABDABACDABABCABAB').slice(0, 24);
  const pattern = (rawPattern.trim() || 'ABABCABAB').slice(0, 12);
  const n = text.length;
  const m = pattern.length;
  const naiveComparisons = countNaiveComparisons(text, pattern);

  const steps: SimulationStep<KmpMatchingState>[] = [];
  const lps: Array<number | null> = Array(m).fill(null);
  const lpsNum = Array(m).fill(0);
  const matches: number[] = [];

  let lpsComparisons = 0;
  let kmpComparisons = 0;

  const blankT = (): SemanticState[] => Array(n).fill('idle');
  const blankP = (): SemanticState[] => Array(m).fill('idle');

  // Phase A: LPS Precomputation
  if (m > 0) {
    lps[0] = 0;
    lpsNum[0] = 0;
  }

  const p0 = blankP();
  if (m > 0) p0[0] = 'settled';

  steps.push({
    stepIndex: 0,
    title: `Phase A — Initialize buildLPS(P="${pattern}")`,
    explanation: `Set lps[0] = 0 (a single character has no non-empty proper prefix), len = 0, and i = 1.`,
    activePseudocodeLines: [1, 2],
    activeCodeLines: [6, 7, 8, 9, 10],
    state: {
      phase: 'lps',
      text,
      pattern,
      lps: [...lps],
      lpsLen: 0,
      lpsI: m > 1 ? 1 : 0,
      lpsFallbackFrom: null,
      lpsFallbackTo: null,
      scanI: 0,
      scanJ: 0,
      scanJumpFrom: null,
      scanJumpTo: null,
      scanJumpLpsIndex: null,
      kmpComparisons: 0,
      lpsComparisons: 0,
      naiveComparisons,
      matches: [],
      textStates: blankT(),
      patternStates: p0,
    },
  });

  let len = 0;
  let i = 1;
  while (i < m) {
    lpsComparisons += 1;
    const pStates = blankP();

    if (pattern[i] === pattern[len]) {
      // Highlight matching prefix [0..len] and suffix [i-len..i]
      for (let k = 0; k <= len; k++) pStates[k] = 'frontier';
      for (let k = i - len; k <= i; k++) pStates[k] = 'settled';
      pStates[len] = 'settled';
      pStates[i] = 'settled';

      const newLen = len + 1;
      lps[i] = newLen;
      lpsNum[i] = newLen;

      steps.push({
        stepIndex: steps.length,
        title: `LPS Match: P[${i}]='${pattern[i]}' == P[${len}]='${pattern[len]}' -> lps[${i}] = ${newLen}`,
        explanation: `Proper prefix "${pattern.slice(0, newLen)}" matches suffix ending at index ${i}. Increment len -> ${newLen}, set lps[${i}] = ${newLen}, and advance i -> ${i + 1}.`,
        activePseudocodeLines: [3, 4, 5],
        activeCodeLines: [11, 12, 13, 14, 15],
        state: {
          phase: 'lps',
          text,
          pattern,
          lps: [...lps],
          lpsLen: newLen,
          lpsI: i,
          lpsFallbackFrom: null,
          lpsFallbackTo: null,
          scanI: 0,
          scanJ: 0,
          scanJumpFrom: null,
          scanJumpTo: null,
          scanJumpLpsIndex: null,
          kmpComparisons: 0,
          lpsComparisons,
          naiveComparisons,
          matches: [],
          textStates: blankT(),
          patternStates: pStates,
        },
      });

      len = newLen;
      i += 1;
    } else if (len !== 0) {
      const nextLen = lpsNum[len - 1];
      for (let k = 0; k < len; k++) pStates[k] = 'frontier';
      pStates[len] = 'conflict';
      pStates[i] = 'conflict';

      steps.push({
        stepIndex: steps.length,
        title: `LPS Mismatch: P[${i}]='${pattern[i]}' != P[${len}]='${pattern[len]}' -> Fallback len = lps[${len - 1}] = ${nextLen}`,
        explanation: `Mismatch with len=${len} > 0. Keep i=${i} fixed and fall back len -> lps[${len - 1}] = ${nextLen} to check the next shorter border.`,
        activePseudocodeLines: [6, 7],
        activeCodeLines: [16, 17],
        state: {
          phase: 'lps',
          text,
          pattern,
          lps: [...lps],
          lpsLen: len,
          lpsI: i,
          lpsFallbackFrom: len,
          lpsFallbackTo: nextLen,
          scanI: 0,
          scanJ: 0,
          scanJumpFrom: null,
          scanJumpTo: null,
          scanJumpLpsIndex: null,
          kmpComparisons: 0,
          lpsComparisons,
          naiveComparisons,
          matches: [],
          textStates: blankT(),
          patternStates: pStates,
        },
      });

      len = nextLen;
    } else {
      lps[i] = 0;
      lpsNum[i] = 0;
      pStates[0] = 'conflict';
      pStates[i] = 'conflict';

      steps.push({
        stepIndex: steps.length,
        title: `LPS Mismatch at len=0: P[${i}]='${pattern[i]}' != P[0]='${pattern[0]}' -> lps[${i}] = 0`,
        explanation: `No non-empty prefix matches suffix ending at ${i} (len == 0). Set lps[${i}] = 0 and advance i -> ${i + 1}.`,
        activePseudocodeLines: [8, 9],
        activeCodeLines: [18, 19, 20],
        state: {
          phase: 'lps',
          text,
          pattern,
          lps: [...lps],
          lpsLen: 0,
          lpsI: i,
          lpsFallbackFrom: null,
          lpsFallbackTo: null,
          scanI: 0,
          scanJ: 0,
          scanJumpFrom: null,
          scanJumpTo: null,
          scanJumpLpsIndex: null,
          kmpComparisons: 0,
          lpsComparisons,
          naiveComparisons,
          matches: [],
          textStates: blankT(),
          patternStates: pStates,
        },
      });

      i += 1;
    }
  }

  // Phase B: KMP Text Scan
  steps.push({
    stepIndex: steps.length,
    title: `Phase B — Start KMP Text Scan (lps = [${lpsNum.join(', ')}])`,
    explanation: `LPS array complete in ${lpsComparisons} comparisons. Begin scanning T="${text}" with i = 0, j = 0.`,
    activePseudocodeLines: [11, 12],
    activeCodeLines: [28, 29, 30],
    state: {
      phase: 'scan',
      text,
      pattern,
      lps: [...lps],
      lpsLen: 0,
      lpsI: m,
      lpsFallbackFrom: null,
      lpsFallbackTo: null,
      scanI: 0,
      scanJ: 0,
      scanJumpFrom: null,
      scanJumpTo: null,
      scanJumpLpsIndex: null,
      kmpComparisons: 0,
      lpsComparisons,
      naiveComparisons,
      matches: [],
      textStates: blankT(),
      patternStates: blankP(),
    },
  });

  let ti = 0;
  let pj = 0;
  while (ti < n) {
    kmpComparisons += 1;
    const tStates = blankT();
    const pStates = blankP();
    const shift = ti - pj;

    for (let k = 0; k < pj; k++) {
      if (shift + k >= 0 && shift + k < n) tStates[shift + k] = 'settled';
      pStates[k] = 'settled';
    }

    if (text[ti] === pattern[pj]) {
      tStates[ti] = 'settled';
      pStates[pj] = 'settled';

      const nextTi = ti + 1;
      const nextPj = pj + 1;

      if (nextPj === m) {
        const matchStart = nextTi - nextPj;
        matches.push(matchStart);
        const fallbackJ = lpsNum[nextPj - 1];

        steps.push({
          stepIndex: steps.length,
          title: `Full Match at Index ${matchStart}! Jump j -> lps[${nextPj - 1}] = ${fallbackJ}`,
          explanation: `T[${ti}]=='${text[ti]}' matches P[${pj}], completing full match at index ${matchStart}! Advance i -> ${nextTi} and jump j -> lps[${nextPj - 1}] = ${fallbackJ} to search for overlapping matches.`,
          activePseudocodeLines: [14, 15, 16, 17],
          activeCodeLines: [32, 33, 34, 35, 36, 37],
          state: {
            phase: 'scan',
            text,
            pattern,
            lps: [...lps],
            lpsLen: 0,
            lpsI: m,
            lpsFallbackFrom: null,
            lpsFallbackTo: null,
            scanI: ti,
            scanJ: pj,
            scanJumpFrom: nextPj - 1,
            scanJumpTo: fallbackJ,
            scanJumpLpsIndex: nextPj - 1,
            kmpComparisons,
            lpsComparisons,
            naiveComparisons,
            matches: [...matches],
            textStates: tStates,
            patternStates: pStates,
          },
        });

        ti = nextTi;
        pj = fallbackJ;
      } else {
        steps.push({
          stepIndex: steps.length,
          title: `Scan Match: T[${ti}]='${text[ti]}' == P[${pj}]='${pattern[pj]}'`,
          explanation: `Characters match at (i=${ti}, j=${pj}). Advance i -> ${nextTi} and j -> ${nextPj}.`,
          activePseudocodeLines: [14, 15],
          activeCodeLines: [32, 33, 34],
          state: {
            phase: 'scan',
            text,
            pattern,
            lps: [...lps],
            lpsLen: 0,
            lpsI: m,
            lpsFallbackFrom: null,
            lpsFallbackTo: null,
            scanI: ti,
            scanJ: pj,
            scanJumpFrom: null,
            scanJumpTo: null,
            scanJumpLpsIndex: null,
            kmpComparisons,
            lpsComparisons,
            naiveComparisons,
            matches: [...matches],
            textStates: tStates,
            patternStates: pStates,
          },
        });

        ti = nextTi;
        pj = nextPj;
      }
    } else if (pj !== 0) {
      const nextPj = lpsNum[pj - 1];
      tStates[ti] = 'conflict';
      pStates[pj] = 'conflict';

      steps.push({
        stepIndex: steps.length,
        title: `Mismatch at (i=${ti}, j=${pj}): Jump j -> lps[${pj - 1}] = ${nextPj} (i stays ${ti})`,
        explanation: `T[${ti}]='${text[ti]}' != P[${pj}]='${pattern[pj]}'. Because prefix P[0..${nextPj - 1}] already matches T[${ti - nextPj}..${ti - 1}], jump j from ${pj} to lps[${pj - 1}] = ${nextPj} — i NEVER moves backward!`,
        activePseudocodeLines: [18, 19],
        activeCodeLines: [39, 40],
        state: {
          phase: 'scan',
          text,
          pattern,
          lps: [...lps],
          lpsLen: 0,
          lpsI: m,
          lpsFallbackFrom: null,
          lpsFallbackTo: null,
          scanI: ti,
          scanJ: pj,
          scanJumpFrom: pj,
          scanJumpTo: nextPj,
          scanJumpLpsIndex: pj - 1,
          kmpComparisons,
          lpsComparisons,
          naiveComparisons,
          matches: [...matches],
          textStates: tStates,
          patternStates: pStates,
        },
      });

      pj = nextPj;
    } else {
      tStates[ti] = 'conflict';
      pStates[0] = 'conflict';

      steps.push({
        stepIndex: steps.length,
        title: `Mismatch at (i=${ti}, j=0): Advance i -> ${ti + 1}`,
        explanation: `T[${ti}]='${text[ti]}' != P[0]='${pattern[0]}' and j == 0. Advance i -> ${ti + 1} (shift pattern by 1).`,
        activePseudocodeLines: [20, 21],
        activeCodeLines: [41, 42],
        state: {
          phase: 'scan',
          text,
          pattern,
          lps: [...lps],
          lpsLen: 0,
          lpsI: m,
          lpsFallbackFrom: null,
          lpsFallbackTo: null,
          scanI: ti,
          scanJ: 0,
          scanJumpFrom: null,
          scanJumpTo: null,
          scanJumpLpsIndex: null,
          kmpComparisons,
          lpsComparisons,
          naiveComparisons,
          matches: [...matches],
          textStates: tStates,
          patternStates: pStates,
        },
      });

      ti += 1;
    }
  }

  const finalT = blankT();
  for (const idx of matches) {
    for (let k = 0; k < m; k++) {
      finalT[idx + k] = 'settled';
    }
  }

  steps.push({
    stepIndex: steps.length,
    title: `KMP Complete — ${matches.length} Match(es) Found`,
    explanation: `Text scan finished in ${kmpComparisons} scan comparisons (+ ${lpsComparisons} LPS comparisons) vs ${naiveComparisons} Naive comparisons. Matches at: [${matches.join(', ') || 'none'}].`,
    activePseudocodeLines: [13],
    activeCodeLines: [45, 51],
    state: {
      phase: 'done',
      text,
      pattern,
      lps: [...lps],
      lpsLen: 0,
      lpsI: m,
      lpsFallbackFrom: null,
      lpsFallbackTo: null,
      scanI: n,
      scanJ: 0,
      scanJumpFrom: null,
      scanJumpTo: null,
      scanJumpLpsIndex: null,
      kmpComparisons,
      lpsComparisons,
      naiveComparisons,
      matches: [...matches],
      textStates: finalT,
      patternStates: blankP(),
    },
  });

  return steps;
}
