'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  Check,
  Copy,
  FileCode2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import {
  PLAYBACK_SPEEDS,
  SEMANTIC_PALETTE,
  type PlaybackSpeed,
  type SimulationStep,
} from '@/types/simulation';

export interface SimulationShellProps<TState> {
  steps: SimulationStep<TState>[];
  pseudocode: string[];
  cppCode?: string[];
  pseudocodeTitle?: string;
  cppTitle?: string;
  defaultCodeTab?: 'pseudocode' | 'cpp';
  inputControls?: ReactNode;
  renderCanvas: (step: SimulationStep<TState>, stepIndex: number) => ReactNode;
  renderInspector?: (
    step: SimulationStep<TState>,
    stepIndex: number
  ) => ReactNode;
  showLegend?: boolean;
}

interface PlaybackState<TState> {
  stepsRef: SimulationStep<TState>[];
  stepIndex: number;
  isPlaying: boolean;
}

export function SimulationShell<TState>({
  steps,
  pseudocode,
  cppCode,
  pseudocodeTitle = 'Pseudocode',
  cppTitle = 'C++ (STL)',
  defaultCodeTab = 'pseudocode',
  inputControls,
  renderCanvas,
  renderInspector,
  showLegend = true,
}: SimulationShellProps<TState>) {
  const [playback, setPlayback] = useState<PlaybackState<TState>>({
    stepsRef: steps,
    stepIndex: 0,
    isPlaying: false,
  });
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [codeTab, setCodeTab] = useState<'pseudocode' | 'cpp'>(
    defaultCodeTab === 'cpp' && cppCode && cppCode.length > 0
      ? 'cpp'
      : 'pseudocode'
  );
  const [copied, setCopied] = useState(false);

  const totalSteps = steps.length;
  const isCurrentStepsRef = playback.stepsRef === steps;
  const safeIndex =
    isCurrentStepsRef && totalSteps > 0
      ? Math.min(Math.max(0, playback.stepIndex), totalSteps - 1)
      : 0;
  const isPlaying =
    isCurrentStepsRef &&
    playback.isPlaying &&
    totalSteps > 1 &&
    safeIndex < totalSteps - 1;

  const currentStep = steps[safeIndex];

  // Deterministic timer playback over the precomputed snapshot array
  useEffect(() => {
    if (!isPlaying) return;

    const intervalMs = Math.round(1000 / speed);
    const timer = window.setInterval(() => {
      setPlayback((prev) => {
        if (prev.stepsRef !== steps) {
          return { stepsRef: steps, stepIndex: 0, isPlaying: false };
        }
        const nextIndex = prev.stepIndex + 1;
        if (nextIndex >= steps.length - 1) {
          return {
            stepsRef: steps,
            stepIndex: Math.max(0, steps.length - 1),
            isPlaying: false,
          };
        }
        return { stepsRef: steps, stepIndex: nextIndex, isPlaying: true };
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, speed, steps]);

  const handleReset = () => {
    setPlayback({ stepsRef: steps, stepIndex: 0, isPlaying: false });
  };

  const handleStepBack = () => {
    setPlayback({
      stepsRef: steps,
      stepIndex: Math.max(0, safeIndex - 1),
      isPlaying: false,
    });
  };

  const handleStepForward = () => {
    setPlayback({
      stepsRef: steps,
      stepIndex: Math.min(Math.max(0, totalSteps - 1), safeIndex + 1),
      isPlaying: false,
    });
  };

  const handleTogglePlay = () => {
    if (totalSteps <= 1) return;
    if (isPlaying) {
      setPlayback({ stepsRef: steps, stepIndex: safeIndex, isPlaying: false });
      return;
    }
    const startIndex = safeIndex >= totalSteps - 1 ? 0 : safeIndex;
    setPlayback({ stepsRef: steps, stepIndex: startIndex, isPlaying: true });
  };

  const handleScrub = (nextIndex: number) => {
    setPlayback({
      stepsRef: steps,
      stepIndex: Math.min(Math.max(0, nextIndex), Math.max(0, totalSteps - 1)),
      isPlaying: false,
    });
  };

  const hasCpp = Boolean(cppCode && cppCode.length > 0);
  const activeTab = codeTab === 'cpp' && hasCpp ? 'cpp' : 'pseudocode';
  const codeLines = activeTab === 'cpp' && cppCode ? cppCode : pseudocode;
  const activeLineNumbers = new Set(
    activeTab === 'cpp'
      ? (currentStep?.activeCodeLines ?? [])
      : (currentStep?.activePseudocodeLines ?? [])
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeLines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (!currentStep) {
    return (
      <div className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-6 text-sm text-[#57534E]">
        No simulation steps generated for the current input.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Optional Input Controls Toolbar */}
      {inputControls ? (
        <section
          aria-label="Simulation input parameters"
          className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-3.5"
        >
          {inputControls}
        </section>
      ) : null}

      {/* Playback Controls & Timeline Scrubber */}
      <section
        aria-label="Simulation playback controls"
        className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Transport Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset simulation"
              title="Reset to Step 1"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 text-xs font-medium text-[#18181B] hover:bg-[#F3F2EE]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={handleStepBack}
              disabled={safeIndex === 0}
              aria-label="Step backward"
              title="Step Backward"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F3F2EE] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={totalSteps <= 1}
              aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
              className="inline-flex h-8 min-w-[82px] items-center justify-center gap-1.5 rounded-md border border-[#18181B] bg-[#18181B] px-3 text-xs font-medium text-[#FFFFFF] hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStepForward}
              disabled={safeIndex >= totalSteps - 1}
              aria-label="Step forward"
              title="Step Forward"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F3F2EE] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Interactive Timeline Range Slider */}
          <div className="flex min-w-[200px] flex-1 items-center gap-3 px-1">
            <input
              type="range"
              min={0}
              max={Math.max(0, totalSteps - 1)}
              value={safeIndex}
              onChange={(e) => handleScrub(Number(e.target.value))}
              aria-label="Simulation step timeline"
              className="studio-scrubber w-full cursor-pointer"
            />
            <span className="shrink-0 rounded border border-[#E2E0D8] bg-[#F3F2EE] px-2 py-1 font-mono text-xs font-medium tabular-nums text-[#18181B]">
              Step {safeIndex + 1} / {totalSteps}
            </span>
          </div>

          {/* Speed Selector */}
          <div
            className="flex items-center rounded-md border border-[#E2E0D8] bg-[#F3F2EE] p-0.5"
            role="group"
            aria-label="Playback speed"
          >
            {PLAYBACK_SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`rounded px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                  speed === s
                    ? 'bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E2E0D8]'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Step Narration Banner */}
      <section
        aria-live="polite"
        className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] px-4 py-3"
      >
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="rounded border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E]">
            STEP {safeIndex + 1}
          </span>
          <h3 className="text-sm font-semibold text-[#18181B]">
            {currentStep.title}
          </h3>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[#44403C]">
          {currentStep.explanation}
        </p>
      </section>

      {/* Main Studio Split: Canvas + State Inspector (Left) & Synchronized Code (Right) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7 xl:col-span-8">
          {/* Main SVG/DOM Visualizer Canvas */}
          <div className="overflow-hidden rounded-lg border border-[#E2E0D8] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E2E0D8] bg-[#F3F2EE] px-4 py-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wide text-[#44403C]">
                Visual State Canvas
              </span>
              {showLegend ? (
                <div className="hidden flex-wrap items-center gap-3 sm:flex">
                  {(
                    Object.keys(SEMANTIC_PALETTE) as Array<
                      keyof typeof SEMANTIC_PALETTE
                    >
                  ).map((key) => {
                    const token = SEMANTIC_PALETTE[key];
                    return (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1.5 text-[11px] text-[#44403C]"
                      >
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-sm border"
                          style={{
                            backgroundColor: token.fill,
                            borderColor: token.stroke,
                          }}
                        />
                        <span>{token.label}</span>
                      </span>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className="p-4">{renderCanvas(currentStep, safeIndex)}</div>

            {showLegend ? (
              <div className="flex flex-wrap items-center gap-3 border-t border-[#E2E0D8] bg-[#FAF9F6] px-4 py-2 sm:hidden">
                {(
                  Object.keys(SEMANTIC_PALETTE) as Array<
                    keyof typeof SEMANTIC_PALETTE
                  >
                ).map((key) => {
                  const token = SEMANTIC_PALETTE[key];
                  return (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1.5 text-[11px] text-[#44403C]"
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-sm border"
                        style={{
                          backgroundColor: token.fill,
                          borderColor: token.stroke,
                        }}
                      />
                      <span>{token.label}</span>
                    </span>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Live State Inspector Slot */}
          {renderInspector ? (
            <div className="rounded-lg border border-[#E2E0D8] bg-[#FFFFFF]">
              <div className="border-b border-[#E2E0D8] bg-[#F3F2EE] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wide text-[#44403C]">
                Live State Inspector
              </div>
              <div className="p-4">
                {renderInspector(currentStep, safeIndex)}
              </div>
            </div>
          ) : null}
        </div>

        {/* Synchronized Pseudocode / C++ Code Panel */}
        <aside className="flex flex-col overflow-hidden rounded-lg border border-[#E2E0D8] bg-[#FFFFFF] lg:col-span-5 xl:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E2E0D8] bg-[#F3F2EE] px-3 py-2">
            <div className="flex items-center gap-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'pseudocode'}
                onClick={() => setCodeTab('pseudocode')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTab === 'pseudocode'
                    ? 'border border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B]'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>{pseudocodeTitle}</span>
              </button>

              {hasCpp ? (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'cpp'}
                  onClick={() => setCodeTab('cpp')}
                  className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'cpp'
                      ? 'border border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B]'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  <span>{cppTitle}</span>
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              aria-label="Copy code"
              className="inline-flex items-center gap-1 rounded border border-[#E2E0D8] bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#44403C] hover:bg-[#FAF9F6]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#16A34A]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-x-auto py-2 font-mono text-xs leading-6">
            {codeLines.map((line, idx) => {
              const lineNumber = idx + 1;
              const isHighlighted = activeLineNumbers.has(lineNumber);

              return (
                <div
                  key={`${activeTab}-${lineNumber}`}
                  className={`flex border-l-2 px-3 transition-colors ${
                    isHighlighted
                      ? 'border-[#D97706] bg-[#FEF3C7] text-[#18181B]'
                      : 'border-transparent text-[#334155]'
                  }`}
                >
                  <span className="mr-3 w-6 shrink-0 select-none text-right tabular-nums text-[#94A3B8]">
                    {lineNumber}
                  </span>
                  <pre className="whitespace-pre font-mono">
                    {line.length > 0 ? line : ' '}
                  </pre>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E0D8] bg-[#FAF9F6] px-3 py-1.5 font-mono text-[11px] text-[#57534E]">
            <span>
              {activeLineNumbers.size > 0
                ? `Active line${activeLineNumbers.size > 1 ? 's' : ''}: ${Array.from(activeLineNumbers).join(', ')}`
                : 'No active line'}
            </span>
            <span>{codeLines.length} lines</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
