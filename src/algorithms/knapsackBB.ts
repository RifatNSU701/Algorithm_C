import type { TreeNodeDatum } from '@/components/visualizers/StateSpaceTree';
import type { CodeBlockExplanation, SimulationStep } from '@/types/simulation';

export type KnapsackStrategy = 'best-first' | 'fifo' | 'lifo';

export interface KnapsackItemInput {
  id: string;
  label: string;
  weight: number;
  value: number;
}

export interface SortedKnapsackItem extends KnapsackItemInput {
  ratio: number;
  sortedIndex: number; // 0-based
}

export interface LiveFrontierNodeSummary {
  nodeId: string;
  level: number;
  profit: number;
  weight: number;
  ub: number;
  pathSummary: string;
}

export interface KnapsackBBState {
  strategy: KnapsackStrategy;
  capacity: number;
  sortedItems: SortedKnapsackItem[];
  bestProfit: number;
  bestWeight: number;
  bestTakenIds: string[];
  nodesExpanded: number;
  nodesPruned: number;
  infeasibleCount: number;
  activeFormula: string;
  frontier: LiveFrontierNodeSummary[];
  treeNodes: TreeNodeDatum[];
  activeNodeId: string | null;
}

export const KNAPSACK_BB_PRESETS: Array<{
  id: string;
  name: string;
  capacity: number;
  items: KnapsackItemInput[];
}> = [
  {
    id: 'kb-levitin',
    name: 'Textbook Exam Set (4 Items, Cap = 10)',
    capacity: 10,
    items: [
      { id: 'i1', label: 'I1', weight: 4, value: 40 },
      { id: 'i2', label: 'I2', weight: 7, value: 42 },
      { id: 'i3', label: 'I3', weight: 5, value: 25 },
      { id: 'i4', label: 'I4', weight: 3, value: 12 },
    ],
  },
  {
    id: 'kb-cap12',
    name: '4-Item Ratio Trap (4 Items, Cap = 12)',
    capacity: 12,
    items: [
      { id: 'j1', label: 'I1', weight: 2, value: 40 },
      { id: 'j2', label: 'I2', weight: 5, value: 60 },
      { id: 'j3', label: 'I3', weight: 7, value: 70 },
      { id: 'j4', label: 'I4', weight: 4, value: 32 },
    ],
  },
];

export const KNAPSACK_BB_PSEUDOCODE: string[] = [
  'KnapsackBB(items, W):',
  '  sort items descending by v[i] / w[i]',
  '  bestProfit = 0; root = (-1, wt=0, val=0)',
  '  root.ub = calcBound(root); push(root)',
  '  while frontier not empty:',
  '    u = popNext()',
  '    if u.ub <= bestProfit: continue  // prune',
  '    i = u.level + 1; if i >= n: continue',
  '    take = (i, u.wt + w[i], u.val + v[i])',
  '    if take.wt <= W:',
  '      bestProfit = max(bestProfit, take.val)',
  '      if calcBound(take) > bestProfit: push(take)',
  '    skip = (i, u.wt, u.val)',
  '    if calcBound(skip) > bestProfit: push(skip)',
  '  return bestProfit',
  'calcBound(u):',
  '  add whole items j > u.level while wt + w[j] <= W',
  '  if j < n: ub += (W - wt) * (v[j] / w[j]); return ub',
];

export const KNAPSACK_BB_PSEUDOCODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'kbb-sort',
    title: '1. Sort Items by Value/Weight Ratio & Seed Root',
    lineRange: [1, 4],
    explanation:
      'Sort all items from highest `v[i] / w[i]` down to lowest before branching. That lets `calcBound` compute the optimistic Fractional Knapsack ceiling in one greedy scan.',
    examTrap:
      'If you forget to sort descending by `v[i] / w[i]` FIRST, your upper bounds become wrong and can mistakenly prune the true optimal subset!',
  },
  {
    id: 'kbb-pop',
    title: '2. Pop Next Node & Prune Dead Bounds',
    lineRange: [5, 8],
    explanation:
      'Best-First pops the node with the highest `ub` (optimistic ceiling) first. If `bestProfit` grew since this node was pushed and `u.ub <= bestProfit`, kill it without expanding.',
  },
  {
    id: 'kbb-branch',
    title: '2b. Branch Left (Take Item i) & Right (Skip Item i)',
    lineRange: [9, 14],
    explanation:
      'Left child includes item `i`: if weight stays `<= W`, update `bestProfit` and push only if `calcBound(take) > bestProfit`. Right child skips item `i` (same weight & profit) and pushes only if `calcBound(skip) > bestProfit`.',
    examTrap:
      'Remember: 0/1 Knapsack cannot take fractions in real answers! Fractions are ONLY used inside `calcBound` to calculate the optimistic upper ceiling.',
  },
  {
    id: 'kbb-bound',
    title: '3. Return Best Profit & Fractional Upper Bound Formula',
    lineRange: [15, 18],
    explanation:
      '`calcBound(u)` starts with `u.val`, packs whole remaining items in ratio order while they fit, then multiplies any leftover bag space `(W - wt)` by the next item’s ratio `v[j] / w[j]`. Return `bestProfit` once the frontier empties.',
  },
];

function fmtNum(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(2);
}

function computeFractionalUpperBound(
  sortedItems: SortedKnapsackItem[],
  capacity: number,
  level: number,
  currentWeight: number,
  currentProfit: number
): { ub: number; formula: string } {
  if (currentWeight > capacity) {
    return {
      ub: -1,
      formula: `W = ${currentWeight} > Cap ${capacity} -> INFEASIBLE`,
    };
  }

  let totalWeight = currentWeight;
  let bound = currentProfit;
  let wholeSum = 0;
  let fracText = '0 (none)';
  const n = sortedItems.length;

  let j = level + 1;
  while (j < n && totalWeight + sortedItems[j].weight <= capacity) {
    totalWeight += sortedItems[j].weight;
    bound += sortedItems[j].value;
    wholeSum += sortedItems[j].value;
    j += 1;
  }

  if (j < n && totalWeight < capacity) {
    const remCap = capacity - totalWeight;
    const ratio = sortedItems[j].ratio;
    const frac = remCap * ratio;
    bound += frac;
    fracText = `${fmtNum(frac)} [${remCap} * ${fmtNum(ratio)} of ${sortedItems[j].label}]`;
  }

  return {
    ub: Number(bound.toFixed(4)),
    formula: `UB = Current Profit (${currentProfit}) + Remaining Whole Items (${wholeSum}) + Fractional Last Item (${fracText}) = ${fmtNum(bound)}`,
  };
}

interface InternalNode {
  nodeId: string;
  level: number;
  weight: number;
  profit: number;
  ub: number;
  takenIds: string[];
  seq: number;
}

export function generateKnapsackBBSteps(
  rawItems: KnapsackItemInput[],
  rawCapacity: number,
  strategy: KnapsackStrategy
): SimulationStep<KnapsackBBState>[] {
  const capacity = Math.max(1, Math.min(999, Math.round(rawCapacity) || 10));
  const cleaned = rawItems
    .slice(0, 5)
    .map((item, idx) => ({
      id: item.id || `item-${idx}`,
      label: item.label.trim() || `I${idx + 1}`,
      weight: Math.max(1, Math.round(item.weight) || 1),
      value: Math.max(1, Math.round(item.value) || 1),
    }));

  const sortedItems: SortedKnapsackItem[] = [...cleaned]
    .sort((a, b) => {
      const ra = a.value / a.weight;
      const rb = b.value / b.weight;
      if (Math.abs(rb - ra) > 1e-9) return rb - ra;
      if (b.value !== a.value) return b.value - a.value;
      return a.weight - b.weight;
    })
    .map((item, idx) => ({
      ...item,
      label: `I${idx + 1}`,
      ratio: item.value / item.weight,
      sortedIndex: idx,
    }));

  const n = sortedItems.length;
  const steps: SimulationStep<KnapsackBBState>[] = [];
  const treeNodes: TreeNodeDatum[] = [];
  const frontier: InternalNode[] = [];

  let nodeSeq = 0;
  let seqCounter = 0;
  let bestProfit = 0;
  let bestWeight = 0;
  let bestTakenIds: string[] = [];
  let bestNodeId: string | null = null;
  let nodesExpanded = 0;
  let nodesPruned = 0;
  let infeasibleCount = 0;

  const setTreeStatus = (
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

  const frontierSnapshot = (): LiveFrontierNodeSummary[] => {
    const copy = [...frontier];
    if (strategy === 'best-first') {
      copy.sort((a, b) => {
        if (Math.abs(b.ub - a.ub) > 1e-9) return b.ub - a.ub;
        if (b.profit !== a.profit) return b.profit - a.profit;
        return a.seq - b.seq;
      });
    } else if (strategy === 'lifo') {
      copy.reverse();
    }
    return copy.map((node) => ({
      nodeId: node.nodeId,
      level: node.level,
      profit: node.profit,
      weight: node.weight,
      ub: node.ub,
      pathSummary:
        node.takenIds.length > 0 ? node.takenIds.join(', ') : 'none yet',
    }));
  };

  const emitStep = (params: {
    title: string;
    explanation: string;
    pseudo: number[];
    formula: string;
    activeNodeId: string | null;
  }) => {
    steps.push({
      stepIndex: steps.length,
      title: params.title,
      explanation: params.explanation,
      activePseudocodeLines: params.pseudo,
      state: {
        strategy,
        capacity,
        sortedItems,
        bestProfit,
        bestWeight,
        bestTakenIds: [...bestTakenIds],
        nodesExpanded,
        nodesPruned,
        infeasibleCount,
        activeFormula: params.formula,
        frontier: frontierSnapshot(),
        treeNodes: treeNodes.map((t) => ({ ...t, lines: [...t.lines] })),
        activeNodeId: params.activeNodeId,
      },
    });
  };

  // Root initialization
  const rootId = `N${nodeSeq++}`;
  const rootBound = computeFractionalUpperBound(sortedItems, capacity, -1, 0, 0);

  treeNodes.push({
    id: rootId,
    parentId: null,
    lines: [`${rootId}: P=0, W=0`, `UB = ${fmtNum(rootBound.ub)}`],
    status: 'queued',
  });

  frontier.push({
    nodeId: rootId,
    level: -1,
    weight: 0,
    profit: 0,
    ub: rootBound.ub,
    takenIds: [],
    seq: seqCounter++,
  });

  emitStep({
    title: `Sort Items by v/w & Push Root ${rootId} (UB = ${fmtNum(rootBound.ub)})`,
    explanation: `Sorted ${n} items by descending v/w ratio for Capacity = ${capacity}. Computed root fractional upper bound: ${rootBound.formula}. Strategy: ${strategy.toUpperCase()}.`,
    pseudo: [1, 2, 3, 4, 16, 17, 18],
    formula: rootBound.formula,
    activeNodeId: rootId,
  });

  const popNext = (): InternalNode | undefined => {
    if (frontier.length === 0) return undefined;
    if (strategy === 'best-first') {
      frontier.sort((a, b) => {
        if (Math.abs(b.ub - a.ub) > 1e-9) return b.ub - a.ub;
        if (b.profit !== a.profit) return b.profit - a.profit;
        return a.seq - b.seq;
      });
      return frontier.shift();
    }
    if (strategy === 'fifo') {
      return frontier.shift();
    }
    return frontier.pop();
  };

  while (frontier.length > 0) {
    const u = popNext()!;

    // Bound check on pop
    if (u.ub <= bestProfit + 1e-9) {
      if (u.nodeId !== bestNodeId) {
        nodesPruned += 1;
        setTreeStatus(u.nodeId, 'pruned', `PRUNED (UB<=${bestProfit})`);
      }
      emitStep({
        title: `Prune Popped Node ${u.nodeId} (UB ${fmtNum(u.ub)} <= bestProfit ${bestProfit})`,
        explanation: `${u.nodeId} has upper bound ${fmtNum(u.ub)} <= current bestProfit ${bestProfit}. Discard subtree without branching.`,
        pseudo: [5, 6, 7],
        formula: `Pruned: UB (${fmtNum(u.ub)}) <= bestProfit (${bestProfit})`,
        activeNodeId: u.nodeId,
      });
      continue;
    }

    if (u.level >= n - 1) {
      if (u.nodeId === bestNodeId) {
        setTreeStatus(u.nodeId, 'solution', 'OPTIMAL BEST');
      } else {
        setTreeStatus(u.nodeId, 'explored');
      }
      continue;
    }

    nodesExpanded += 1;
    if (u.nodeId !== bestNodeId) {
      setTreeStatus(u.nodeId, 'active');
    }

    const nextIdx = u.level + 1;
    const item = sortedItems[nextIdx];

    emitStep({
      title: `Expand ${u.nodeId} (UB = ${fmtNum(u.ub)}) -> Branch on ${item.label} (W=${item.weight}, V=${item.value})`,
      explanation: `Popped ${u.nodeId} (P=${u.profit}, W=${u.weight}, UB=${fmtNum(u.ub)}) via ${strategy.toUpperCase()}. Branching left (Take ${item.label}) and right (Skip ${item.label}).`,
      pseudo: [5, 6, 8],
      formula: `Expanding ${u.nodeId}: P = ${u.profit}, W = ${u.weight}, UB = ${fmtNum(u.ub)}`,
      activeNodeId: u.nodeId,
    });

    // Left Child: Include Item i
    const leftId = `N${nodeSeq++}`;
    const leftW = u.weight + item.weight;
    const leftP = u.profit + item.value;
    const leftTaken = [...u.takenIds, item.label];

    if (leftW > capacity) {
      infeasibleCount += 1;
      nodesPruned += 1;
      treeNodes.push({
        id: leftId,
        parentId: u.nodeId,
        edgeLabel: `Take ${item.label}`,
        lines: [`${leftId}: P=${leftP}, W=${leftW}`, `W > ${capacity}`],
        status: 'pruned',
        badge: 'INFEASIBLE (W>Cap)',
      });

      emitStep({
        title: `${leftId} (Take ${item.label}): INFEASIBLE (W = ${leftW} > Cap ${capacity})`,
        explanation: `Taking ${item.label} raises weight to ${leftW} > capacity ${capacity}. Stamp ${leftId} INFEASIBLE and prune immediately.`,
        pseudo: [9, 10],
        formula: `W = ${u.weight} + ${item.weight} = ${leftW} > ${capacity} -> INFEASIBLE`,
        activeNodeId: leftId,
      });
    } else {
      const leftBound = computeFractionalUpperBound(
        sortedItems,
        capacity,
        nextIdx,
        leftW,
        leftP
      );
      let updatedBestMsg = '';
      let isNewBest = false;

      if (leftP > bestProfit) {
        if (bestNodeId && bestNodeId !== leftId) {
          setTreeStatus(bestNodeId, 'explored', undefined);
        }
        bestProfit = leftP;
        bestWeight = leftW;
        bestTakenIds = [...leftTaken];
        bestNodeId = leftId;
        isNewBest = true;
        updatedBestMsg = ` New bestProfit = ${bestProfit}!`;
      }

      const isLeaf = nextIdx === n - 1;
      const shouldPruneLeft = !isLeaf && leftBound.ub <= bestProfit + 1e-9;

      let leftStatus: TreeNodeDatum['status'] = 'queued';
      let leftBadge: string | undefined;
      if (isNewBest && isLeaf) {
        leftStatus = 'solution';
        leftBadge = 'OPTIMAL BEST';
      } else if (shouldPruneLeft) {
        leftStatus = 'pruned';
        leftBadge = `PRUNED (UB<=${bestProfit})`;
        nodesPruned += 1;
      } else if (isLeaf) {
        leftStatus = isNewBest ? 'solution' : 'explored';
        if (isNewBest) leftBadge = 'OPTIMAL BEST';
      } else if (isNewBest) {
        leftStatus = 'queued';
        leftBadge = `Best=${bestProfit}`;
      }

      treeNodes.push({
        id: leftId,
        parentId: u.nodeId,
        edgeLabel: `Take ${item.label}`,
        lines: [
          `${leftId}: P=${leftP}, W=${leftW}`,
          `UB = ${fmtNum(leftBound.ub)}`,
        ],
        status: leftStatus,
        badge: leftBadge,
      });

      if (!isLeaf && !shouldPruneLeft) {
        frontier.push({
          nodeId: leftId,
          level: nextIdx,
          weight: leftW,
          profit: leftP,
          ub: leftBound.ub,
          takenIds: leftTaken,
          seq: seqCounter++,
        });
      }

      emitStep({
        title: `${leftId} (Take ${item.label}): P=${leftP}, W=${leftW}, UB=${fmtNum(leftBound.ub)}`,
        explanation: `${leftBound.formula}.${updatedBestMsg}${shouldPruneLeft ? ` Since UB <= bestProfit (${bestProfit}), prune ${leftId}.` : isLeaf ? ' Leaf node reached.' : ` Enqueue ${leftId} into live frontier.`}`,
        pseudo: isNewBest ? [9, 10, 11, 12, 16, 17, 18] : [9, 10, 12, 16, 17, 18],
        formula: leftBound.formula,
        activeNodeId: leftId,
      });
    }

    // Right Child: Exclude Item i
    const rightId = `N${nodeSeq++}`;
    const rightBound = computeFractionalUpperBound(
      sortedItems,
      capacity,
      nextIdx,
      u.weight,
      u.profit
    );
    const isLeafRight = nextIdx === n - 1;
    const isRightPruned =
      rightBound.ub <= bestProfit + 1e-9 && rightId !== bestNodeId;

    let rightStatus: TreeNodeDatum['status'] = 'queued';
    let rightBadge: string | undefined;

    if (isLeafRight && u.nodeId === bestNodeId && u.profit === bestProfit) {
      // Best profit was already achieved at an ancestor and carried here cleanly
      if (bestNodeId) setTreeStatus(bestNodeId, 'explored', undefined);
      bestNodeId = rightId;
      rightStatus = 'solution';
      rightBadge = 'OPTIMAL BEST';
    } else if (isRightPruned) {
      rightStatus = 'pruned';
      rightBadge = `PRUNED (UB<=${bestProfit})`;
      nodesPruned += 1;
    } else if (isLeafRight) {
      rightStatus = 'explored';
    }

    treeNodes.push({
      id: rightId,
      parentId: u.nodeId,
      edgeLabel: `Skip ${item.label}`,
      lines: [
        `${rightId}: P=${u.profit}, W=${u.weight}`,
        `UB = ${fmtNum(rightBound.ub)}`,
      ],
      status: rightStatus,
      badge: rightBadge,
    });

    if (!isLeafRight && !isRightPruned) {
      frontier.push({
        nodeId: rightId,
        level: nextIdx,
        weight: u.weight,
        profit: u.profit,
        ub: rightBound.ub,
        takenIds: [...u.takenIds],
        seq: seqCounter++,
      });
    }

    emitStep({
      title: isRightPruned
        ? `${rightId} (Skip ${item.label}): PRUNED (UB ${fmtNum(rightBound.ub)} <= ${bestProfit})`
        : `${rightId} (Skip ${item.label}): P=${u.profit}, W=${u.weight}, UB=${fmtNum(rightBound.ub)}`,
      explanation: `${rightBound.formula}. ${
        isRightPruned
          ? `Pruned immediately since UB (${fmtNum(rightBound.ub)}) <= bestProfit (${bestProfit}).`
          : isLeafRight
            ? 'Leaf node evaluated.'
            : `Enqueue ${rightId} into live frontier.`
      }`,
      pseudo: [13, 14, 16, 17, 18],
      formula: rightBound.formula,
      activeNodeId: rightId,
    });

    if (u.nodeId === bestNodeId) {
      setTreeStatus(u.nodeId, 'explored', `Best=${bestProfit}`);
    } else {
      setTreeStatus(u.nodeId, 'explored');
    }
  }

  // Ensure bestNodeId is marked solution at the end
  if (bestNodeId) {
    setTreeStatus(bestNodeId, 'solution', 'OPTIMAL BEST');
  }

  emitStep({
    title: `Branch & Bound Complete — Optimal Profit = ${bestProfit}`,
    explanation: `Frontier empty. Expanded ${nodesExpanded} node(s), pruned ${nodesPruned} node(s) (${infeasibleCount} infeasible). Optimal subset: {${bestTakenIds.join(', ') || 'none'}} (Weight = ${bestWeight}/${capacity}, Profit = ${bestProfit}).`,
    pseudo: [15],
    formula: `Optimal Profit = ${bestProfit} (Items: ${bestTakenIds.join(', ') || 'none'}, W = ${bestWeight}/${capacity})`,
    activeNodeId: bestNodeId,
  });

  return steps;
}
