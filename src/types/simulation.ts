export type SemanticState =
  | 'idle'
  | 'active'
  | 'frontier'
  | 'settled'
  | 'conflict';

export interface SemanticToken {
  fill: string;
  stroke: string;
  text: string;
  badgeBg: string;
  label: string;
}

export const SEMANTIC_PALETTE: Record<SemanticState, SemanticToken> = {
  idle: {
    fill: '#F1F5F9',
    stroke: '#475569',
    text: '#334155',
    badgeBg: '#F1F5F9',
    label: 'Unvisited / Idle',
  },
  active: {
    fill: '#FEF3C7',
    stroke: '#D97706',
    text: '#92400E',
    badgeBg: '#FEF3C7',
    label: 'Active / Current',
  },
  frontier: {
    fill: '#DBEAFE',
    stroke: '#2563EB',
    text: '#1E40AF',
    badgeBg: '#DBEAFE',
    label: 'Frontier / Relaxed',
  },
  settled: {
    fill: '#DCFCE7',
    stroke: '#16A34A',
    text: '#166534',
    badgeBg: '#DCFCE7',
    label: 'Settled / Valid',
  },
  conflict: {
    fill: '#FEE2E2',
    stroke: '#DC2626',
    text: '#991B1B',
    badgeBg: '#FEE2E2',
    label: 'Conflict / Pruned',
  },
};

export interface SimulationStep<TState> {
  stepIndex: number;
  title: string;
  explanation: string;
  activePseudocodeLines: number[];
  activeCodeLines?: number[];
  state: TState;
}

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2.5;

export const PLAYBACK_SPEEDS: PlaybackSpeed[] = [0.5, 1, 1.5, 2.5];
