'use client';

import { useId } from 'react';
import { SEMANTIC_PALETTE, type SemanticState } from '@/types/simulation';

export type EdgeVisualState =
  | 'idle'
  | 'active'
  | 'candidate'
  | 'selected'
  | 'mst'
  | 'rejected';

export interface GraphNodeDatum {
  id: number;
  label: string;
  x: number;
  y: number;
  state?: SemanticState;
  badge?: string;
  fillOverride?: string;
  strokeOverride?: string;
  badgeTextOverride?: string;
}

export interface GraphEdgeDatum {
  id: string;
  u: number;
  v: number;
  weight?: number;
  state?: EdgeVisualState;
}

export interface GraphCanvasProps {
  nodes: GraphNodeDatum[];
  edges: GraphEdgeDatum[];
  directed?: boolean;
  weighted?: boolean;
  heightClassName?: string;
  nodeRadius?: number;
  dimIdleEdgesWhenSelected?: boolean;
  caption?: string;
}

const EDGE_STYLES: Record<
  EdgeVisualState,
  { stroke: string; width: number; dash?: string; pillBg: string; pillBorder: string; pillText: string }
> = {
  idle: {
    stroke: '#94A3B8',
    width: 2,
    pillBg: '#FFFFFF',
    pillBorder: '#CBD5E1',
    pillText: '#334155',
  },
  active: {
    stroke: '#D97706',
    width: 3.5,
    pillBg: '#FEF3C7',
    pillBorder: '#D97706',
    pillText: '#92400E',
  },
  candidate: {
    stroke: '#2563EB',
    width: 3,
    pillBg: '#DBEAFE',
    pillBorder: '#2563EB',
    pillText: '#1E40AF',
  },
  selected: {
    stroke: '#16A34A',
    width: 3.5,
    pillBg: '#DCFCE7',
    pillBorder: '#16A34A',
    pillText: '#166534',
  },
  mst: {
    stroke: '#16A34A',
    width: 3.5,
    pillBg: '#DCFCE7',
    pillBorder: '#16A34A',
    pillText: '#166534',
  },
  rejected: {
    stroke: '#DC2626',
    width: 2.5,
    dash: '6 4',
    pillBg: '#FEE2E2',
    pillBorder: '#DC2626',
    pillText: '#991B1B',
  },
};

export function GraphCanvas({
  nodes,
  edges,
  directed = false,
  weighted = true,
  heightClassName = 'h-[320px]',
  nodeRadius = 22,
  dimIdleEdgesWhenSelected = false,
  caption,
}: GraphCanvasProps) {
  const uid = useId().replace(/:/g, '');
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const hasAnySelected =
    dimIdleEdgesWhenSelected &&
    edges.some((e) => e.state === 'selected' || e.state === 'mst');

  // Detect bidirectional directed edge pairs so curved paths never overlap
  const directedPairSet = new Set(
    directed ? edges.map((e) => `${e.u}->${e.v}`) : []
  );

  // Order edges so active/selected/rejected render on top of idle edges
  const zOrder: Record<EdgeVisualState, number> = {
    idle: 0,
    candidate: 1,
    rejected: 2,
    selected: 3,
    mst: 3,
    active: 4,
  };

  const sortedEdges = [...edges].sort(
    (a, b) => zOrder[a.state ?? 'idle'] - zOrder[b.state ?? 'idle']
  );

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 640 360"
        role="img"
        aria-label={caption ?? 'Graph visualization'}
        className={`w-full ${heightClassName} select-none rounded border border-[#E2E0D8] bg-[#FAF9F6]`}
      >
        <defs>
          {(Object.keys(EDGE_STYLES) as EdgeVisualState[]).map((stateKey) => (
            <marker
              key={stateKey}
              id={`${uid}-arrow-${stateKey}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path
                d="M 0 1.5 L 9 5 L 0 8.5 z"
                fill={EDGE_STYLES[stateKey].stroke}
              />
            </marker>
          ))}
        </defs>

        {/* Edges Layer */}
        {sortedEdges.map((edge) => {
          const from = nodeMap.get(edge.u);
          const to = nodeMap.get(edge.v);
          if (!from || !to) return null;

          const stateKey = edge.state ?? 'idle';
          const style = EDGE_STYLES[stateKey];
          const opacity = hasAnySelected && stateKey === 'idle' ? 0.35 : 1;

          // Self-loop support
          if (edge.u === edge.v) {
            const cx = from.x;
            const cy = from.y - nodeRadius;
            const d = `M ${cx - 10} ${cy} C ${cx - 28} ${cy - 44}, ${cx + 28} ${cy - 44}, ${cx + 10} ${cy - 3}`;
            return (
              <g key={edge.id} style={{ opacity }}>
                <path
                  d={d}
                  fill="none"
                  stroke={style.stroke}
                  strokeWidth={style.width}
                  strokeDasharray={style.dash}
                  markerEnd={
                    directed ? `url(#${uid}-arrow-${stateKey})` : undefined
                  }
                />
                {weighted && edge.weight !== undefined ? (
                  <g transform={`translate(${cx}, ${cy - 42})`}>
                    <rect
                      x={-13}
                      y={-10}
                      width={26}
                      height={20}
                      rx={5}
                      fill={style.pillBg}
                      stroke={style.pillBorder}
                      strokeWidth={1.25}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="font-mono text-[11px] font-semibold"
                      fill={style.pillText}
                    >
                      {edge.weight}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          }

          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len;
          const uy = dy / len;

          // Consistent perpendicular normal; keep label offset cleanly off the line
          let nx = -uy;
          let ny = ux;
          const hasReverse = directed && directedPairSet.has(`${edge.v}->${edge.u}`);

          if (hasReverse) {
            // Curve bidirectional edges in opposite arcs
            const curveOffset = 24;
            const startAngle = Math.atan2(dy, dx) + 0.22;
            const endAngle = Math.atan2(-dy, -dx) - 0.22;
            const sx = from.x + Math.cos(startAngle) * nodeRadius;
            const sy = from.y + Math.sin(startAngle) * nodeRadius;
            const ex =
              to.x + Math.cos(endAngle) * (nodeRadius + (directed ? 5 : 0));
            const ey =
              to.y + Math.sin(endAngle) * (nodeRadius + (directed ? 5 : 0));
            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2;
            const cx = mx + nx * curveOffset;
            const cy = my + ny * curveOffset;
            // Point on quadratic curve at t=0.5
            const lx = 0.25 * sx + 0.5 * cx + 0.25 * ex + nx * 12;
            const ly = 0.25 * sy + 0.5 * cy + 0.25 * ey + ny * 12;

            return (
              <g key={edge.id} style={{ opacity }} className="transition-opacity duration-200">
                <path
                  d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
                  fill="none"
                  stroke={style.stroke}
                  strokeWidth={style.width}
                  strokeDasharray={style.dash}
                  markerEnd={
                    directed ? `url(#${uid}-arrow-${stateKey})` : undefined
                  }
                />
                {weighted && edge.weight !== undefined ? (
                  <g transform={`translate(${lx}, ${ly})`}>
                    <rect
                      x={-13}
                      y={-10}
                      width={26}
                      height={20}
                      rx={5}
                      fill={style.pillBg}
                      stroke={style.pillBorder}
                      strokeWidth={1.25}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="font-mono text-[11px] font-semibold"
                      fill={style.pillText}
                    >
                      {edge.weight}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          }

          // For straight lines, orient normal slightly upward/outward when near horizontal
          if (ny > 0.25 || (Math.abs(ny) <= 0.25 && nx < 0)) {
            nx = -nx;
            ny = -ny;
          }

          const sx = from.x + ux * nodeRadius;
          const sy = from.y + uy * nodeRadius;
          const ex = to.x - ux * (nodeRadius + (directed ? 4 : 0));
          const ey = to.y - uy * (nodeRadius + (directed ? 4 : 0));

          const mx = (from.x + to.x) / 2;
          const my = (from.y + to.y) / 2;
          const pillX = mx + nx * 15;
          const pillY = my + ny * 15;

          const labelStr = edge.weight !== undefined ? String(edge.weight) : '';
          const pillWidth = Math.max(24, labelStr.length * 8 + 12);

          return (
            <g
              key={edge.id}
              style={{ opacity }}
              className="transition-opacity duration-200"
            >
              <line
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke={style.stroke}
                strokeWidth={style.width}
                strokeDasharray={style.dash}
                strokeLinecap="round"
                markerEnd={
                  directed ? `url(#${uid}-arrow-${stateKey})` : undefined
                }
              />
              {weighted && edge.weight !== undefined ? (
                <g transform={`translate(${pillX}, ${pillY})`}>
                  <rect
                    x={-pillWidth / 2}
                    y={-10}
                    width={pillWidth}
                    height={20}
                    rx={5}
                    fill={style.pillBg}
                    stroke={style.pillBorder}
                    strokeWidth={1.25}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-mono text-[11px] font-semibold"
                    fill={style.pillText}
                  >
                    {labelStr}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {/* Nodes Layer */}
        {nodes.map((node) => {
          const state = node.state ?? 'idle';
          const palette = SEMANTIC_PALETTE[state];
          const fill = node.fillOverride ?? palette.fill;
          const stroke =
            state === 'conflict'
              ? '#DC2626'
              : (node.strokeOverride ?? palette.stroke);
          const badgeTextColor =
            state === 'conflict'
              ? '#991B1B'
              : (node.badgeTextOverride ?? palette.text);
          const badgeWidth = node.badge
            ? Math.max(36, node.badge.length * 6.5 + 12)
            : 0;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              className="transition-transform duration-200"
            >
              {state === 'conflict' ? (
                <circle
                  r={nodeRadius + 5}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                />
              ) : null}
              <circle
                r={nodeRadius}
                fill={fill}
                stroke={stroke}
                strokeWidth={state === 'active' || state === 'conflict' ? 3 : 2}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                className="font-mono text-sm font-bold"
                fill="#18181B"
              >
                {node.label}
              </text>

              {node.badge ? (
                <g transform={`translate(0, ${nodeRadius + 13})`}>
                  <rect
                    x={-badgeWidth / 2}
                    y={-9}
                    width={badgeWidth}
                    height={18}
                    rx={4}
                    fill="#FFFFFF"
                    stroke={stroke}
                    strokeWidth={1}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-mono text-[10px] font-semibold"
                    fill={badgeTextColor}
                  >
                    {node.badge}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>

      {caption ? (
        <p className="mt-1.5 font-mono text-[11px] text-[#57534E]">{caption}</p>
      ) : null}
    </div>
  );
}
