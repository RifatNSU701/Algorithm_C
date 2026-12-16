import type { SemanticState, SimulationStep } from '@/types/simulation';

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
  'function buildLPS(P):',
  '  lps[0] <- 0; len <- 0; i <- 1',
  '  while i < P.length:',
  '    if P[i] == P[len]:',
  '      len <- len + 1; lps[i] <- len; i <- i + 1',
  '    else if len != 0:',
  '      len <- lps[len - 1]',
  '    else:',
  '      lps[i] <- 0; i <- i + 1',
  '',
  'function kmpSearch(T, P, lps):',
  '  i <- 0; j <- 0',
  '  while i < T.length:',
  '    if T[i] == P[j]:',
  '      i <- i + 1; j <- j + 1',
  '      if j == P.length:',
  '        recordMatch(i - j); j <- lps[j - 1]',
  '    else if j != 0:',
  '      j <- lps[j - 1]  // i never moves back',
  '    else:',
  '      i <- i + 1',
];

export const KMP_CPP_CODE: string[] = [
  '#include <iostream>',
  '#include <string>',
  '#include <vector>',
  'using namespace std;',
  '',
  'vector<int> buildLPS(const string& p) {',
  '    int m = (int)p.size();',
  '    vector<int> lps(m, 0);',
  '    int len = 0, i = 1;',
  '    while (i < m) {',
  '        if (p[i] == p[len]) {',
  '            lps[i++] = ++len;',
  '        } else if (len != 0) {',
  '            len = lps[len - 1];',
  '        } else {',
  '            lps[i++] = 0;',
  '        }',
  '    }',
  '    return lps;',
  '}',
  '',
  'vector<int> kmpSearch(const string& t, const string& p) {',
  '    int n = (int)t.size(), m = (int)p.size();',
  '    vector<int> lps = buildLPS(p);',
  '    vector<int> matches;',
  '    int i = 0, j = 0;',
  '    while (i < n) {',
  '        if (t[i] == p[j]) {',
  '            i++;',
  '            j++;',
  '            if (j == m) {',
  '                matches.push_back(i - j);',
  '                j = lps[j - 1];',
  '            }',
  '        } else if (j != 0) {',
  '            j = lps[j - 1];',
  '        } else {',
  '            i++;',
  '        }',
  '    }',
  '    return matches;',
  '}',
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
    activeCodeLines: [6, 7, 8, 9],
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
        activeCodeLines: [10, 11, 12],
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
        activeCodeLines: [13, 14],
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
        activeCodeLines: [15, 16],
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
    activeCodeLines: [22, 24, 26],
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
          activeCodeLines: [28, 29, 30, 31, 32, 33],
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
        activeCodeLines: [35, 36],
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
        activeCodeLines: [37, 38],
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
    activeCodeLines: [41],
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
