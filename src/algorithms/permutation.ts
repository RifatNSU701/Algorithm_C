import type { TreeNodeDatum } from '@/components/visualizers/StateSpaceTree';
import type { SimulationStep } from '@/types/simulation';

export type PermutationMode = 'swap' | 'used';

export interface PermutationState {
  mode: PermutationMode;
  chars: string[];
  used: boolean[];
  curChars: string[];
  idx: number;
  loopI: number | null;
  swapPair: [number, number] | null;
  actionType: 'init' | 'choose' | 'solution' | 'backtrack' | 'done';
  callStack: string[];
  outputs: string[];
  treeNodes: TreeNodeDatum[];
  activeNodeId: string | null;
}

export const PERMUTATION_SWAP_PSEUDOCODE: string[] = [
  'function permuteSwap(s, idx):',
  '  if idx == s.length:',
  '    output.push_back(s); return',
  '  for i <- idx to s.length - 1:',
  '    swap(s[idx], s[i])',
  '    permuteSwap(s, idx + 1)',
  '    swap(s[idx], s[i])  // undo swap',
];

export const PERMUTATION_SWAP_CPP: string[] = [
  '#include <iostream>',
  '#include <string>',
  '#include <vector>',
  '#include <algorithm>',
  'using namespace std;',
  '',
  'void permuteSwap(string& s, int idx, vector<string>& out) {',
  '    if (idx == (int)s.size()) {',
  '        out.push_back(s);',
  '        return;',
  '    }',
  '    for (int i = idx; i < (int)s.size(); i++) {',
  '        swap(s[idx], s[i]);',
  '        permuteSwap(s, idx + 1, out);',
  '        swap(s[idx], s[i]);',
  '    }',
  '}',
  '',
  'int main() {',
  '    string s;',
  '    cin >> s;',
  '    vector<string> out;',
  '    permuteSwap(s, 0, out);',
  '    for (const string& p : out) cout << p << "\\n";',
  '    return 0;',
  '}',
];

export const PERMUTATION_USED_PSEUDOCODE: string[] = [
  'function permuteUsed(s, used, cur):',
  '  if cur.length == s.length:',
  '    output.push_back(cur); return',
  '  for i <- 0 to s.length - 1:',
  '    if used[i]: continue',
  '    used[i] <- true; cur.push_back(s[i])',
  '    permuteUsed(s, used, cur)',
  '    cur.pop_back(); used[i] <- false',
];

export const PERMUTATION_USED_CPP: string[] = [
  '#include <iostream>',
  '#include <string>',
  '#include <vector>',
  'using namespace std;',
  '',
  'void permuteUsed(const string& s, vector<bool>& used, string& cur, vector<string>& out) {',
  '    if (cur.size() == s.size()) {',
  '        out.push_back(cur);',
  '        return;',
  '    }',
  '    for (int i = 0; i < (int)s.size(); i++) {',
  '        if (used[i]) continue;',
  '        used[i] = true;',
  '        cur.push_back(s[i]);',
  '        permuteUsed(s, used, cur, out);',
  '        cur.pop_back();',
  '        used[i] = false;',
  '    }',
  '}',
  '',
  'int main() {',
  '    string s;',
  '    cin >> s;',
  '    vector<bool> used(s.size(), false);',
  '    string cur;',
  '    vector<string> out;',
  '    permuteUsed(s, used, cur, out);',
  '    for (const string& p : out) cout << p << "\\n";',
  '    return 0;',
  '}',
];

function cloneTree(nodes: TreeNodeDatum[]): TreeNodeDatum[] {
  return nodes.map((n) => ({ ...n, lines: [...n.lines] }));
}

export function generatePermutationSteps(
  inputRaw: string,
  mode: PermutationMode
): SimulationStep<PermutationState>[] {
  const sanitized = inputRaw.trim().slice(0, 4);
  const chars = (sanitized.length > 0 ? sanitized : 'ABC').split('');
  const n = chars.length;

  const steps: SimulationStep<PermutationState>[] = [];
  const treeNodes: TreeNodeDatum[] = [];
  const outputs: string[] = [];
  let nodeSeq = 0;

  const updateTreeStatus = (
    id: string,
    status: TreeNodeDatum['status'],
    badge?: string
  ) => {
    const found = treeNodes.find((t) => t.id === id);
    if (found) {
      found.status = status;
      if (badge !== undefined) found.badge = badge;
    }
  };

  if (mode === 'swap') {
    const arr = [...chars];
    const callStack: string[] = [`permuteSwap("${arr.join('')}", idx=0)`];
    const rootId = `n-${nodeSeq++}`;
    treeNodes.push({
      id: rootId,
      parentId: null,
      lines: [`"${arr.join('')}"`, 'idx = 0'],
      status: 'active',
    });

    steps.push({
      stepIndex: 0,
      title: `Start Swap-in-Place Permutations for "${arr.join('')}"`,
      explanation: `Enter permuteSwap(s="${arr.join('')}", idx=0). At each depth idx, swap s[idx] with every s[i] (i = idx..${n - 1}), recurse, then swap back.`,
      activePseudocodeLines: [1],
      activeCodeLines: [7, 23],
      state: {
        mode,
        chars: [...arr],
        used: Array(n).fill(false),
        curChars: [],
        idx: 0,
        loopI: null,
        swapPair: null,
        actionType: 'init',
        callStack: [...callStack],
        outputs: [],
        treeNodes: cloneTree(treeNodes),
        activeNodeId: rootId,
      },
    });

    const dfs = (idx: number, parentNodeId: string) => {
      if (idx === n) {
        const perm = arr.join('');
        outputs.push(perm);
        updateTreeStatus(parentNodeId, 'solution', `#${outputs.length}`);

        steps.push({
          stepIndex: steps.length,
          title: `Base Case Reached: Emit Permutation "${perm}" (#${outputs.length})`,
          explanation: `idx == ${n} == length. Record "${perm}" into output and return to backtrack.`,
          activePseudocodeLines: [2, 3],
          activeCodeLines: [8, 9, 10],
          state: {
            mode,
            chars: [...arr],
            used: Array(n).fill(false),
            curChars: [...arr],
            idx,
            loopI: null,
            swapPair: null,
            actionType: 'solution',
            callStack: [...callStack],
            outputs: [...outputs],
            treeNodes: cloneTree(treeNodes),
            activeNodeId: parentNodeId,
          },
        });
        return;
      }

      for (let i = idx; i < n; i++) {
        // Swap
        const temp = arr[idx];
        arr[idx] = arr[i];
        arr[i] = temp;

        updateTreeStatus(parentNodeId, 'explored');
        const childId = `n-${nodeSeq++}`;
        const edgeLabel = idx === i ? `fix ${arr[idx]}` : `swap(${idx},${i})`;
        treeNodes.push({
          id: childId,
          parentId: parentNodeId,
          edgeLabel,
          lines: [`"${arr.join('')}"`, `idx = ${idx + 1}`],
          status: 'active',
        });

        callStack.push(`permuteSwap("${arr.join('')}", idx=${idx + 1})`);

        steps.push({
          stepIndex: steps.length,
          title:
            idx === i
              ? `Depth ${idx}: Keep '${arr[idx]}' at index ${idx}, descend to idx=${idx + 1}`
              : `Depth ${idx}: Swap index ${idx} & ${i} -> "${arr.join('')}", descend`,
          explanation:
            idx === i
              ? `Self-swap (${idx}, ${i}) fixes '${arr[idx]}' at position ${idx}. Recurse to idx = ${idx + 1}.`
              : `Swap s[${idx}] and s[${i}] to fix '${arr[idx]}' at position ${idx}, giving "${arr.join('')}". Recurse to idx = ${idx + 1}.`,
          activePseudocodeLines: [4, 5, 6],
          activeCodeLines: [12, 13, 14],
          state: {
            mode,
            chars: [...arr],
            used: Array(n).fill(false),
            curChars: arr.slice(0, idx + 1),
            idx,
            loopI: i,
            swapPair: [idx, i],
            actionType: 'choose',
            callStack: [...callStack],
            outputs: [...outputs],
            treeNodes: cloneTree(treeNodes),
            activeNodeId: childId,
          },
        });

        dfs(idx + 1, childId);

        // Undo swap (backtrack)
        callStack.pop();
        const childNode = treeNodes.find((t) => t.id === childId);
        if (childNode && childNode.status !== 'solution') {
          childNode.status = 'backtracked';
        }
        updateTreeStatus(parentNodeId, 'active');

        const undoTemp = arr[idx];
        arr[idx] = arr[i];
        arr[i] = undoTemp;

        steps.push({
          stepIndex: steps.length,
          title:
            idx === i
              ? `Backtrack to idx=${idx} (restore after i=${i})`
              : `Backtrack to idx=${idx}: Undo swap(${idx}, ${i}) -> "${arr.join('')}"`,
          explanation:
            idx === i
              ? `Returned to depth ${idx}; state remains "${arr.join('')}". Ready for next choice.`
              : `Swap s[${idx}] and s[${i}] back to restore "${arr.join('')}" before testing the next sibling branch.`,
          activePseudocodeLines: [7],
          activeCodeLines: [15],
          state: {
            mode,
            chars: [...arr],
            used: Array(n).fill(false),
            curChars: arr.slice(0, idx),
            idx,
            loopI: i,
            swapPair: idx === i ? null : [idx, i],
            actionType: 'backtrack',
            callStack: [...callStack],
            outputs: [...outputs],
            treeNodes: cloneTree(treeNodes),
            activeNodeId: parentNodeId,
          },
        });
      }
    };

    dfs(0, rootId);
    updateTreeStatus(rootId, 'backtracked');

    steps.push({
      stepIndex: steps.length,
      title: `Complete: Generated All ${outputs.length} Permutations`,
      explanation: `Finished all n! = ${outputs.length} permutations using Swap-in-Place backtracking and restored original array "${arr.join('')}".`,
      activePseudocodeLines: [1],
      activeCodeLines: [24, 25],
      state: {
        mode,
        chars: [...arr],
        used: Array(n).fill(false),
        curChars: [],
        idx: 0,
        loopI: null,
        swapPair: null,
        actionType: 'done',
        callStack: [],
        outputs: [...outputs],
        treeNodes: cloneTree(treeNodes),
        activeNodeId: null,
      },
    });
  } else {
    // Used-Boolean-Array Mode
    const used = Array(n).fill(false);
    const cur: string[] = [];
    const callStack: string[] = [`permuteUsed(cur="")`];
    const rootId = `n-${nodeSeq++}`;
    treeNodes.push({
      id: rootId,
      parentId: null,
      lines: ['cur = ""', 'depth = 0'],
      status: 'active',
    });

    steps.push({
      stepIndex: 0,
      title: `Start Used-Array Permutations for "${chars.join('')}"`,
      explanation: `Initialize used[0..${n - 1}] = false and cur = "". At each depth, pick the next unused character left-to-right.`,
      activePseudocodeLines: [1],
      activeCodeLines: [6, 27],
      state: {
        mode,
        chars: [...chars],
        used: [...used],
        curChars: [...cur],
        idx: 0,
        loopI: null,
        swapPair: null,
        actionType: 'init',
        callStack: [...callStack],
        outputs: [],
        treeNodes: cloneTree(treeNodes),
        activeNodeId: rootId,
      },
    });

    const dfsUsed = (depth: number, parentNodeId: string) => {
      if (cur.length === n) {
        const perm = cur.join('');
        outputs.push(perm);
        updateTreeStatus(parentNodeId, 'solution', `#${outputs.length}`);

        steps.push({
          stepIndex: steps.length,
          title: `Base Case Reached: Emit Permutation "${perm}" (#${outputs.length})`,
          explanation: `cur.size() == ${n}. Record "${perm}" into output and return to pop the last character.`,
          activePseudocodeLines: [2, 3],
          activeCodeLines: [7, 8, 9],
          state: {
            mode,
            chars: [...chars],
            used: [...used],
            curChars: [...cur],
            idx: depth,
            loopI: null,
            swapPair: null,
            actionType: 'solution',
            callStack: [...callStack],
            outputs: [...outputs],
            treeNodes: cloneTree(treeNodes),
            activeNodeId: parentNodeId,
          },
        });
        return;
      }

      for (let i = 0; i < n; i++) {
        if (used[i]) continue;

        used[i] = true;
        cur.push(chars[i]);
        updateTreeStatus(parentNodeId, 'explored');

        const childId = `n-${nodeSeq++}`;
        treeNodes.push({
          id: childId,
          parentId: parentNodeId,
          edgeLabel: `pick '${chars[i]}'`,
          lines: [`cur = "${cur.join('')}"`, `depth = ${depth + 1}`],
          status: 'active',
        });
        callStack.push(`permuteUsed(cur="${cur.join('')}")`);

        steps.push({
          stepIndex: steps.length,
          title: `Depth ${depth}: Pick '${chars[i]}' (used[${i}] = true) -> "${cur.join('')}"`,
          explanation: `used[${i}] was false. Mark used[${i}] = true, append '${chars[i]}' to cur ("${cur.join('')}"), and recurse.`,
          activePseudocodeLines: [4, 5, 6, 7],
          activeCodeLines: [11, 12, 13, 14, 15],
          state: {
            mode,
            chars: [...chars],
            used: [...used],
            curChars: [...cur],
            idx: depth,
            loopI: i,
            swapPair: null,
            actionType: 'choose',
            callStack: [...callStack],
            outputs: [...outputs],
            treeNodes: cloneTree(treeNodes),
            activeNodeId: childId,
          },
        });

        dfsUsed(depth + 1, childId);

        callStack.pop();
        const childNode = treeNodes.find((t) => t.id === childId);
        if (childNode && childNode.status !== 'solution') {
          childNode.status = 'backtracked';
        }
        updateTreeStatus(parentNodeId, 'active');

        const removed = cur.pop();
        used[i] = false;

        steps.push({
          stepIndex: steps.length,
          title: `Backtrack to depth ${depth}: Pop '${removed}' & Set used[${i}] = false`,
          explanation: `Undo choice '${removed}': cur.pop_back() -> "${cur.join('')}", used[${i}] = false so '${removed}' is available to other branches.`,
          activePseudocodeLines: [8],
          activeCodeLines: [16, 17],
          state: {
            mode,
            chars: [...chars],
            used: [...used],
            curChars: [...cur],
            idx: depth,
            loopI: i,
            swapPair: null,
            actionType: 'backtrack',
            callStack: [...callStack],
            outputs: [...outputs],
            treeNodes: cloneTree(treeNodes),
            activeNodeId: parentNodeId,
          },
        });
      }
    };

    dfsUsed(0, rootId);
    updateTreeStatus(rootId, 'backtracked');

    steps.push({
      stepIndex: steps.length,
      title: `Complete: Generated All ${outputs.length} Permutations`,
      explanation: `Finished all n! = ${outputs.length} permutations using Used-Boolean-Array backtracking.`,
      activePseudocodeLines: [1],
      activeCodeLines: [28, 29],
      state: {
        mode,
        chars: [...chars],
        used: [...used],
        curChars: [],
        idx: 0,
        loopI: null,
        swapPair: null,
        actionType: 'done',
        callStack: [],
        outputs: [...outputs],
        treeNodes: cloneTree(treeNodes),
        activeNodeId: null,
      },
    });
  }

  return steps;
}
