import type { TreeNodeDatum } from '@/components/visualizers/StateSpaceTree';
import type {
  CodeBlockExplanation,
  CppCodeLine,
  SimulationStep,
} from '@/types/simulation';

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
  'Algorithm generatePermutations(s, idx):',
  '  If idx == length of s:',
  '    Print complete permutation s and return',
  '  For i from idx to length(s) - 1:',
  '    Swap s[idx] with s[i] (choose s[i] for slot idx)',
  '    Recurse: generatePermutations(s, idx + 1)',
  '    Swap s[idx] with s[i] again (undo swap / backtrack)',
];

export const PERMUTATION_SWAP_CPP: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <string>' },
  { code: '#include <algorithm>', comment: 'Gives us std::swap' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'void generatePermutations(string& s, int idx) {', comment: 'Pass s by reference (&) so swaps happen in place' },
  { code: '    if (idx == (int)s.size()) {', comment: 'Base case: positions 0..n-1 are all filled' },
  { code: '        cout << s << "\\n";', comment: 'Print one complete permutation' },
  { code: '        return;' },
  { code: '    }' },
  { code: '    for (int i = idx; i < (int)s.size(); i++) {', comment: 'Try every remaining character from idx to n-1' },
  { code: '        swap(s[idx], s[i]);', comment: 'Place chosen character s[i] at position idx' },
  { code: '        generatePermutations(s, idx + 1);', comment: 'Fix remaining positions idx+1 .. n-1' },
  { code: '        swap(s[idx], s[i]);', comment: 'Backtrack: restore s before next loop turn' },
  { code: '    }' },
  { code: '}' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    string s;' },
  { code: '    cin >> s;' },
  { code: '    generatePermutations(s, 0);', comment: 'Start fixing characters from index 0' },
  { code: '    return 0;' },
  { code: '}' },
];

export const PERMUTATION_SWAP_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'perm-swap-base',
    title: 'Base Case: Full Permutation Ready',
    lineRange: [6, 10],
    explanation:
      'Passing `string& s` by reference edits one shared string in memory (O(1) extra copies). When `idx == s.size()`, every index 0..n-1 holds a chosen character, so print `s` and return.',
  },
  {
    id: 'perm-swap-choose',
    title: 'Choose, Recurse, and Undo Swap (Backtrack)',
    lineRange: [11, 15],
    explanation:
      'Loop `i` from `idx` (NOT `0`) up to `n - 1`. Swapping `s[idx]` with `s[i]` locks that character into slot `idx`, recursion fills `idx + 1`, and the SECOND identical swap restores `s` cleanly for the next iteration.',
    examTrap:
      'Two classic exam traps: (1) Starting the loop at `i = 0` corrupts already-fixed positions `0..idx-1`; (2) Forgetting the second `swap(s[idx], s[i])` leaves the string scrambled for sibling branches!',
  },
  {
    id: 'perm-swap-main',
    title: 'Entry Point in main()',
    lineRange: [18, 23],
    explanation:
      'Read input string `s` and call `generatePermutations(s, 0)` to generate all `n!` permutations in O(n * n!) time and O(n) stack space.',
  },
];

export const PERMUTATION_USED_PSEUDOCODE: string[] = [
  'Algorithm permuteUsed(s, used, cur):',
  '  If length of cur == length of s:',
  '    Print complete permutation cur and return',
  '  For i from 0 to length(s) - 1:',
  '    If used[i] is true: skip s[i]',
  '    Mark used[i] = true and append s[i] to cur',
  '    Recurse: permuteUsed(s, used, cur)',
  '    Remove last char from cur and reset used[i] = false',
];

export const PERMUTATION_USED_CPP: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <string>' },
  { code: '#include <vector>', comment: 'For used[] boolean array' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'void permuteUsed(const string& s, vector<bool>& used, string& cur) {' },
  { code: '    if (cur.size() == s.size()) {', comment: 'Base case: cur has all n characters' },
  { code: '        cout << cur << "\\n";', comment: 'Print complete permutation' },
  { code: '        return;' },
  { code: '    }' },
  { code: '    for (int i = 0; i < (int)s.size(); i++) {' },
  { code: '        if (used[i]) continue;', comment: 'Skip characters already in cur' },
  { code: '        used[i] = true;', comment: 'Mark s[i] as currently in use' },
  { code: '        cur.push_back(s[i]);', comment: 'Append s[i] to partial permutation' },
  { code: '        permuteUsed(s, used, cur);', comment: 'Build the next position recursively' },
  { code: '        cur.pop_back();', comment: 'Backtrack: remove s[i] from cur' },
  { code: '        used[i] = false;', comment: 'Make s[i] available for other branches' },
  { code: '    }' },
  { code: '}' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    string s;' },
  { code: '    cin >> s;' },
  { code: '    vector<bool> used(s.size(), false);', comment: 'Initially no characters are used' },
  { code: '    string cur;', comment: 'Holds partial permutation being built' },
  { code: '    permuteUsed(s, used, cur);' },
  { code: '    return 0;' },
  { code: '}' },
];

export const PERMUTATION_USED_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'perm-used-base',
    title: 'Base Case: Target Length Reached',
    lineRange: [6, 10],
    explanation:
      'When `cur` grows to match `s.size()`, every character has been chosen once, so print `cur` and return.',
  },
  {
    id: 'perm-used-choose',
    title: 'Pick Unused Character, Recurse, Undo Both',
    lineRange: [11, 18],
    explanation:
      'Scan `i = 0..n-1`. If `!used[i]`, mark `used[i] = true` and push `s[i]` onto `cur`, recurse, then pop from `cur` and reset `used[i] = false`. On sorted input like "ABC", this outputs strictly alphabetical permutations!',
    examTrap:
      'Both `cur.pop_back()` AND `used[i] = false` are required after returning—forgetting either locks characters forever or produces oversized strings.',
  },
  {
    id: 'perm-used-main',
    title: 'Allocate used[] & Start DFS',
    lineRange: [21, 28],
    explanation:
      'Initialize `vector<bool> used(s.size(), false)` and empty `cur`, then run `permuteUsed(s, used, cur)`.',
  },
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
      activeCodeLines: [6, 21],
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
          activeCodeLines: [7, 8, 9],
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
          activeCodeLines: [11, 12, 13],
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
          activeCodeLines: [14],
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
      activeCodeLines: [21, 22],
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
      activeCodeLines: [6, 26],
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
      activeCodeLines: [26, 27],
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
