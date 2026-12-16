import type {
  CodeBlockExplanation,
  CppCodeLine,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export interface NaiveMatchingState {
  text: string;
  pattern: string;
  s: number;
  j: number;
  comparisons: number;
  worstCaseBound: number;
  matches: number[];
  compareResult: 'idle' | 'match' | 'mismatch' | 'full-match' | 'shift' | 'done';
  textStates: SemanticState[];
  patternStates: SemanticState[];
}

export const NAIVE_PRESETS = [
  {
    id: 'naive-std',
    name: 'Standard: T="ABAAABCDABC", P="ABC"',
    text: 'ABAAABCDABC',
    pattern: 'ABC',
  },
  {
    id: 'naive-worst',
    name: 'Worst-Case O(nm): T="AAAAAAAAB", P="AAAB"',
    text: 'AAAAAAAAB',
    pattern: 'AAAB',
  },
];

export const NAIVE_PSEUDOCODE: string[] = [
  'Algorithm naiveSearch(text, pattern):',
  '  Let n = length of text, m = length of pattern',
  '  For starting index i from 0 to n - m:',
  '    Start pattern pointer j = 0',
  '    For j from 0 to m - 1: break if text[i + j] != pattern[j]',
  '      Advance to next pattern character',
  '    If j == m (all m chars matched): record match at index i',
  '  Return all match indices',
];

export const NAIVE_CPP_CODE: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <string>' },
  { code: '#include <vector>' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'vector<int> naiveSearch(const string& text, const string& pattern) {' },
  { code: '    int n = (int)text.size();', comment: 'Cast .size() to signed int cleanly' },
  { code: '    int m = (int)pattern.size();' },
  { code: '    vector<int> matches;' },
  { code: '    for (int i = 0; i <= n - m; i++) {', comment: 'Try every starting shift i (inclusive <= n - m)' },
  { code: '        int j = 0;' },
  { code: '        for (; j < m; j++) {', comment: 'Compare pattern[0..m-1] left to right' },
  { code: '            if (text[i + j] != pattern[j]) {' },
  { code: '                break;', comment: 'Mismatch -> give up on this shift i immediately' },
  { code: '            }' },
  { code: '        }' },
  { code: '        if (j == m) {', comment: 'Inner loop finished without breaking -> full match!' },
  { code: '            matches.push_back(i);' },
  { code: '        }' },
  { code: '    }' },
  { code: '    return matches;' },
  { code: '}' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    string text, pattern;' },
  { code: '    cin >> text >> pattern;' },
  { code: '    vector<int> ans = naiveSearch(text, pattern);' },
  { code: '    for (int idx : ans) cout << "Match at " << idx << "\\n";' },
  { code: '    return 0;' },
  { code: '}' },
];

export const NAIVE_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'naive-bounds',
    title: 'Signed Lengths & Inclusive Outer Loop (i <= n - m)',
    lineRange: [7, 10],
    explanation:
      'Store `n` and `m` as signed `int`s and slide starting index `i` from `0` through `n - m`. Stopping at `n - m` ensures enough characters remain in `text` to fit the whole `pattern`.',
    examTrap:
      'Writing `i < n - m` misses a match at the very end of `text`! And forgetting `(int)` before `.size()` causes unsigned underflow if `m > n` (`n - m` becomes huge positive).',
  },
  {
    id: 'naive-inner',
    title: 'Compare Characters Left-to-Right & Break on Mismatch',
    lineRange: [11, 16],
    explanation:
      'Compare `text[i + j]` against `pattern[j]`. On the first mismatch, `break` out early and advance `i` by 1. Worst case happens when mismatches occur at the VERY LAST character (`T = "AAA...B", P = "AA...B"`), costing O(n * m).',
  },
  {
    id: 'naive-match',
    title: 'Check Full Match (j == m)',
    lineRange: [17, 21],
    explanation:
      'Because `j` was declared just outside the inner `for` loop, if no `break` occurred then `j` equals `m`—meaning all `m` characters matched starting at index `i`.',
  },
];

export function generateNaiveMatchingSteps(
  rawText: string,
  rawPattern: string
): SimulationStep<NaiveMatchingState>[] {
  const text = (rawText.trim() || 'ABAAABCDABC').slice(0, 24);
  const pattern = (rawPattern.trim() || 'ABC').slice(0, 12);
  const n = text.length;
  const m = pattern.length;
  const worstCaseBound = m <= n ? (n - m + 1) * m : 0;

  const steps: SimulationStep<NaiveMatchingState>[] = [];
  const matches: number[] = [];
  let comparisons = 0;

  const makeBlankStates = (): {
    textStates: SemanticState[];
    patternStates: SemanticState[];
  } => ({
    textStates: Array(n).fill('idle'),
    patternStates: Array(m).fill('idle'),
  });

  // Step 0: Init
  const initStates = makeBlankStates();
  steps.push({
    stepIndex: 0,
    title: `Initialize Naive Pattern Matching (n=${n}, m=${m})`,
    explanation:
      m > n
        ? `Pattern length m=${m} > text length n=${n}; 0 alignments are possible.`
        : `Align pattern P="${pattern}" at shift s = 0 under text T="${text}". Up to n - m + 1 = ${n - m + 1} shifts will be tested.`,
    activePseudocodeLines: [1, 2],
    activeCodeLines: [6, 7, 8, 9],
    state: {
      text,
      pattern,
      s: 0,
      j: 0,
      comparisons: 0,
      worstCaseBound,
      matches: [],
      compareResult: 'idle',
      textStates: initStates.textStates,
      patternStates: initStates.patternStates,
    },
  });

  for (let s = 0; s <= n - m; s++) {
    let j = 0;
    while (j < m) {
      comparisons += 1;
      const isCharMatch = text[s + j] === pattern[j];
      const states = makeBlankStates();

      // Prior matched prefix at current shift
      for (let k = 0; k < j; k++) {
        states.textStates[s + k] = 'settled';
        states.patternStates[k] = 'settled';
      }

      if (isCharMatch) {
        states.textStates[s + j] = 'settled';
        states.patternStates[j] = 'settled';

        steps.push({
          stepIndex: steps.length,
          title: `Shift s=${s}, j=${j}: Match T[${s + j}]='${text[s + j]}' == P[${j}]='${pattern[j]}'`,
          explanation: `Character match at T[${s + j}] == P[${j}] ('${pattern[j]}'). Advance j from ${j} to ${j + 1}.`,
          activePseudocodeLines: [3, 4, 5, 6],
          activeCodeLines: [10, 11, 12, 13],
          state: {
            text,
            pattern,
            s,
            j,
            comparisons,
            worstCaseBound,
            matches: [...matches],
            compareResult: 'match',
            textStates: states.textStates,
            patternStates: states.patternStates,
          },
        });
        j += 1;
      } else {
        states.textStates[s + j] = 'conflict';
        states.patternStates[j] = 'conflict';

        steps.push({
          stepIndex: steps.length,
          title: `Shift s=${s}, j=${j}: Mismatch T[${s + j}]='${text[s + j]}' != P[${j}]='${pattern[j]}'`,
          explanation: `Mismatch at j=${j} ('${text[s + j]}' != '${pattern[j]}'). Break inner loop and ${s < n - m ? `slide shift s -> ${s + 1}, resetting j = 0.` : 'all shifts finished.'}`,
          activePseudocodeLines: [5],
          activeCodeLines: [13, 14],
          state: {
            text,
            pattern,
            s,
            j,
            comparisons,
            worstCaseBound,
            matches: [...matches],
            compareResult: 'mismatch',
            textStates: states.textStates,
            patternStates: states.patternStates,
          },
        });
        break;
      }
    }

    if (j === m) {
      matches.push(s);
      const matchStates = makeBlankStates();
      for (let k = 0; k < m; k++) {
        matchStates.textStates[s + k] = 'settled';
        matchStates.patternStates[k] = 'settled';
      }

      steps.push({
        stepIndex: steps.length,
        title: `Full Match Found at Index s = ${s}!`,
        explanation: `j == m (${m}). Pattern "${pattern}" matches T[${s}..${s + m - 1}]. Record match index ${s}${s < n - m ? ` and shift s -> ${s + 1}.` : '.'}`,
        activePseudocodeLines: [7],
        activeCodeLines: [17, 18],
        state: {
          text,
          pattern,
          s,
          j,
          comparisons,
          worstCaseBound,
          matches: [...matches],
          compareResult: 'full-match',
          textStates: matchStates.textStates,
          patternStates: matchStates.patternStates,
        },
      });
    }
  }

  const finalStates = makeBlankStates();
  for (const idx of matches) {
    for (let k = 0; k < m; k++) {
      finalStates.textStates[idx + k] = 'settled';
    }
  }

  steps.push({
    stepIndex: steps.length,
    title: `Naive Search Complete — ${matches.length} Match(es) Found`,
    explanation: `Finished all shifts in ${comparisons} character comparisons (worst-case upper bound (n-m+1)*m = ${worstCaseBound}). Matches at: [${matches.join(', ') || 'none'}].`,
    activePseudocodeLines: [8],
    activeCodeLines: [21, 27],
    state: {
      text,
      pattern,
      s: Math.max(0, n - m),
      j: 0,
      comparisons,
      worstCaseBound,
      matches: [...matches],
      compareResult: 'done',
      textStates: finalStates.textStates,
      patternStates: finalStates.patternStates,
    },
  });

  return steps;
}
