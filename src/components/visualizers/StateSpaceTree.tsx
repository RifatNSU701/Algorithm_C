'use client';

import { useMemo, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';

export type TreeNodeStatus =
  | 'active'
  | 'explored'
  | 'queued'
  | 'solution'
  | 'pruned'
  | 'backtracked';

export interface TreeNodeDatum {
  id: string;
  parentId: string | null;
  edgeLabel?: string;
  lines: string[];
  status: TreeNodeStatus;
  badge?: string;
}

export interface StateSpaceTreeProps {
  nodes: TreeNodeDatum[];
  activeNodeId: string | null;
  nodeWidth?: number;
  horizontalGap?: number;
  verticalGap?: number;
  maxHeightClassName?: string;
  emptyMessage?: string;
  caption?: string;
}

const NODE_STYLES: Record<
  TreeNodeStatus,
  {
    fill: string;
    stroke: string;
    text: string;
    subText: string;
    dash?: string;
  }
> = {
  active: {
    fill: '#FEF3C7',
    stroke: '#D97706',
    text: '#18181B',
    subText: '#92400E',
  },
  explored: {
    fill: '#F1F5F9',
    stroke: '#475569',
    text: '#18181B',
    subText: '#475569',
  },
  queued: {
    fill: '#DBEAFE',
    stroke: '#2563EB',
    text: '#1E3A8A',
    subText: '#1E40AF',
  },
  solution: {
    fill: '#DCFCE7',
    stroke: '#16A34A',
    text: '#14532D',
    subText: '#166534',
  },
  pruned: {
    fill: '#FEE2E2',
    stroke: '#DC2626',
    text: '#7F1D1D',
    subText: '#991B1B',
  },
  backtracked: {
    fill: '#F8FAFC',
    stroke: '#94A3B8',
    text: '#64748B',
    subText: '#64748B',
    dash: '4 3',
  },
};

interface PositionedNode {
  datum: TreeNodeDatum;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function StateSpaceTree({
  nodes,
  activeNodeId,
  nodeWidth = 104,
  horizontalGap = 16,
  verticalGap = 60,
  maxHeightClassName = 'max-h-[410px]',
  emptyMessage = 'State-space tree will grow as steps advance.',
  caption,
}: StateSpaceTreeProps) {
  const [zoom, setZoom] = useState<number>(1);

  const layout = useMemo(() => {
    if (nodes.length === 0) {
      return {
        positioned: [] as PositionedNode[],
        nodeById: new Map<string, PositionedNode>(),
        svgWidth: 420,
        svgHeight: 220,
        activePathIds: new Set<string>(),
      };
    }

    const nodeMap = new Map<string, TreeNodeDatum>();
    const childrenMap = new Map<string, string[]>();
    const roots: string[] = [];

    for (const node of nodes) {
      nodeMap.set(node.id, node);
      if (!childrenMap.has(node.id)) childrenMap.set(node.id, []);
    }
    for (const node of nodes) {
      if (node.parentId && nodeMap.has(node.parentId)) {
        childrenMap.get(node.parentId)!.push(node.id);
      } else {
        roots.push(node.id);
      }
    }

    const maxLines = Math.max(1, ...nodes.map((n) => n.lines.length));
    const nodeHeight = Math.max(38, maxLines * 14 + 14);

    // Balanced subtree-width calculation (post-order) guaranteeing zero overlaps
    const subtreeWidth = new Map<string, number>();
    const calcSubtreeWidth = (id: string): number => {
      const children = childrenMap.get(id) ?? [];
      if (children.length === 0) {
        subtreeWidth.set(id, nodeWidth);
        return nodeWidth;
      }
      let total = 0;
      children.forEach((cid, idx) => {
        total += calcSubtreeWidth(cid);
        if (idx > 0) total += horizontalGap;
      });
      const width = Math.max(nodeWidth, total);
      subtreeWidth.set(id, width);
      return width;
    };

    for (const r of roots) calcSubtreeWidth(r);

    const padX = 28;
    const padY = 24;
    const positioned: PositionedNode[] = [];
    let maxDepth = 0;

    const assignCoords = (id: string, leftX: number, depth: number) => {
      maxDepth = Math.max(maxDepth, depth);
      const datum = nodeMap.get(id)!;
      const children = childrenMap.get(id) ?? [];
      const mySpan = subtreeWidth.get(id) ?? nodeWidth;
      const y = padY + depth * (nodeHeight + verticalGap);

      if (children.length === 0) {
        positioned.push({
          datum,
          x: leftX + mySpan / 2,
          y,
          width: nodeWidth,
          height: nodeHeight,
        });
        return leftX + mySpan / 2;
      }

      let childrenTotalWidth = 0;
      children.forEach((cid, idx) => {
        childrenTotalWidth += subtreeWidth.get(cid) ?? nodeWidth;
        if (idx > 0) childrenTotalWidth += horizontalGap;
      });

      let cursor = leftX + Math.max(0, (mySpan - childrenTotalWidth) / 2);
      const childCenters: number[] = [];

      for (const cid of children) {
        const cw = subtreeWidth.get(cid) ?? nodeWidth;
        const cx = assignCoords(cid, cursor, depth + 1);
        childCenters.push(cx);
        cursor += cw + horizontalGap;
      }

      const centerX =
        childCenters.length > 0
          ? (childCenters[0] + childCenters[childCenters.length - 1]) / 2
          : leftX + mySpan / 2;

      positioned.push({
        datum,
        x: centerX,
        y,
        width: nodeWidth,
        height: nodeHeight,
      });
      return centerX;
    };

    let rootCursor = padX;
    for (const r of roots) {
      const rw = subtreeWidth.get(r) ?? nodeWidth;
      assignCoords(r, rootCursor, 0);
      rootCursor += rw + horizontalGap * 2;
    }

    const positionedMap = new Map(positioned.map((p) => [p.datum.id, p]));
    const totalContentWidth = rootCursor - horizontalGap * 2 + padX;
    const svgWidth = Math.max(480, totalContentWidth);
    const svgHeight = Math.max(
      220,
      padY * 2 + (maxDepth + 1) * nodeHeight + maxDepth * verticalGap + 18
    );

    // Highlight root-to-current active path
    const activePathIds = new Set<string>();
    let curId = activeNodeId;
    const guard = new Set<string>();
    while (curId && nodeMap.has(curId) && !guard.has(curId)) {
      guard.add(curId);
      activePathIds.add(curId);
      curId = nodeMap.get(curId)!.parentId;
    }

    return {
      positioned,
      nodeById: positionedMap,
      svgWidth,
      svgHeight,
      activePathIds,
    };
  }, [activeNodeId, horizontalGap, nodeWidth, nodes, verticalGap]);

  if (nodes.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded border border-[#E2E0D8] bg-[#FAF9F6] text-xs text-[#57534E]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Tree Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1.5">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] text-[#44403C]">
          <span>Nodes: {nodes.length}</span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <span className="inline-block h-2 w-2 rounded-sm border border-[#D97706] bg-[#FEF3C7]" />
            Active
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <span className="inline-block h-2 w-2 rounded-sm border border-[#16A34A] bg-[#DCFCE7]" />
            Solution
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <span className="inline-block h-2 w-2 rounded-sm border border-[#DC2626] bg-[#FEE2E2]" />
            Pruned
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <span className="inline-block h-2 w-2 rounded-sm border border-[#94A3B8] bg-[#F8FAFC]" />
            Backtracked
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out state-space tree"
            className="rounded border border-[#E2E0D8] bg-[#FFFFFF] p-1 text-[#44403C] hover:bg-[#F3F2EE]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset tree zoom"
            className="rounded border border-[#E2E0D8] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#18181B] hover:bg-[#F3F2EE]"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in state-space tree"
            className="rounded border border-[#E2E0D8] bg-[#FFFFFF] p-1 text-[#44403C] hover:bg-[#F3F2EE]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(0.75)}
            aria-label="Compact tree zoom"
            title="Fit wider trees"
            className="rounded border border-[#E2E0D8] bg-[#FFFFFF] p-1 text-[#44403C] hover:bg-[#F3F2EE]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable SVG Viewport */}
      <div
        className={`w-full overflow-auto rounded border border-[#E2E0D8] bg-[#FAF9F6] ${maxHeightClassName}`}
      >
        <svg
          width={Math.round(layout.svgWidth * zoom)}
          height={Math.round(layout.svgHeight * zoom)}
          viewBox={`0 0 ${layout.svgWidth} ${layout.svgHeight}`}
          role="img"
          aria-label="Recursive state-space tree"
          className="block select-none"
        >
          {/* Edges Layer */}
          {layout.positioned.map((child) => {
            if (!child.datum.parentId) return null;
            const parent = layout.nodeById.get(child.datum.parentId);
            if (!parent) return null;

            const x1 = parent.x;
            const y1 = parent.y + parent.height;
            const x2 = child.x;
            const y2 = child.y;

            const onActivePath =
              layout.activePathIds.has(parent.datum.id) &&
              layout.activePathIds.has(child.datum.id);
            const isPruned = child.datum.status === 'pruned';
            const isSolution = child.datum.status === 'solution';
            const isBacktracked = child.datum.status === 'backtracked';

            let stroke = '#94A3B8';
            let strokeWidth = 1.6;
            let dash: string | undefined;

            if (onActivePath) {
              stroke = '#D97706';
              strokeWidth = 2.6;
            } else if (isPruned) {
              stroke = '#DC2626';
              strokeWidth = 1.8;
              dash = '5 3';
            } else if (isSolution) {
              stroke = '#16A34A';
              strokeWidth = 2.2;
            } else if (isBacktracked) {
              stroke = '#CBD5E1';
              strokeWidth = 1.5;
              dash = '3 3';
            }

            const midX = (x1 + x2) / 2;
            const midY = y1 + (y2 - y1) * 0.5;
            const label = child.datum.edgeLabel;
            const pillW = label ? Math.max(30, label.length * 6.2 + 12) : 0;

            return (
              <g key={`edge-${parent.datum.id}-${child.datum.id}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dash}
                  strokeLinecap="round"
                />
                {label ? (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x={-pillW / 2}
                      y={-9}
                      width={pillW}
                      height={18}
                      rx={4}
                      fill={
                        onActivePath
                          ? '#FEF3C7'
                          : isPruned
                            ? '#FEE2E2'
                            : '#FFFFFF'
                      }
                      stroke={
                        onActivePath
                          ? '#D97706'
                          : isPruned
                            ? '#DC2626'
                            : '#CBD5E1'
                      }
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="font-mono text-[10px] font-semibold"
                      fill={
                        onActivePath
                          ? '#92400E'
                          : isPruned
                            ? '#991B1B'
                            : '#334155'
                      }
                    >
                      {label}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* Nodes Layer */}
          {layout.positioned.map((node) => {
            const style = NODE_STYLES[node.datum.status];
            const isOnPath = layout.activePathIds.has(node.datum.id);
            const left = node.x - node.width / 2;
            const top = node.y;

            return (
              <g key={node.datum.id}>
                <rect
                  x={left}
                  y={top}
                  width={node.width}
                  height={node.height}
                  rx={6}
                  fill={style.fill}
                  stroke={
                    isOnPath && node.datum.status !== 'solution'
                      ? '#D97706'
                      : style.stroke
                  }
                  strokeWidth={
                    node.datum.id === activeNodeId
                      ? 2.6
                      : isOnPath
                        ? 2
                        : 1.5
                  }
                  strokeDasharray={style.dash}
                />

                {node.datum.lines.map((line, idx) => {
                  const lineY =
                    top +
                    (node.height / (node.datum.lines.length + 1)) * (idx + 1);
                  return (
                    <text
                      key={idx}
                      x={node.x}
                      y={lineY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`font-mono ${
                        idx === 0
                          ? 'text-[11px] font-bold'
                          : 'text-[10px] font-medium'
                      }`}
                      fill={idx === 0 ? style.text : style.subText}
                    >
                      {line}
                    </text>
                  );
                })}

                {node.datum.badge ? (
                  <g
                    transform={`translate(${node.x}, ${top + node.height + 9})`}
                  >
                    <rect
                      x={-(Math.max(34, node.datum.badge.length * 6 + 10) / 2)}
                      y={-7}
                      width={Math.max(34, node.datum.badge.length * 6 + 10)}
                      height={14}
                      rx={3}
                      fill="#FFFFFF"
                      stroke={style.stroke}
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="font-mono text-[9px] font-semibold"
                      fill={style.subText}
                    >
                      {node.datum.badge}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      {caption ? (
        <p className="font-mono text-[11px] text-[#57534E]">{caption}</p>
      ) : null}
    </div>
  );
}
