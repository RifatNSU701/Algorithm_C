import type { SemanticState, SimulationStep } from '@/types/simulation';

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
  'function naiveMatch(T, P):',
  '  n <- T.length; m <- P.length',
  '  for s <- 0 to n - m:',
  '    j <- 0',
  '    while j < m and T[s + j] == P[j]:',
  '      j <- j + 1',
  '    if j == m: recordMatch(s)',
  '  return matches',
];

export const NAIVE_CPP_CODE: string[] = [
  '#include <iostream>',
  '#include <string>',
  '#include <vector>',
  'using namespace std;',
  '',
  'vector<int> naiveMatch(const string& t, const string& p) {',
  '    int n = (int)t.size(), m = (int)p.size();',
  '    vector<int> matches;',
  '    for (int s = 0; s <= n - m; s++) {',
  '        int j = 0;',
  '        while (j < m && t[s + j] == p[j]) {',
  '            j++;',
  '        }',
  '        if (j == m) {',
  '            matches.push_back(s);',
  '        }',
  '    }',
  '    return matches;',
  '}',
  '',
  'int main() {',
  '    string t, p;',
  '    cin >> t >> p;',
  '    vector<int> ans = naiveMatch(t, p);',
  '    for (int idx : ans) cout << idx << " ";',
  '    cout << "\\n";',
  '    return 0;',
  '}',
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
    activeCodeLines: [6, 7, 8],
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
          activeCodeLines: [9, 10, 11, 12],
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
          activeCodeLines: [11],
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
        activeCodeLines: [14, 15],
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
    activeCodeLines: [18, 25],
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
