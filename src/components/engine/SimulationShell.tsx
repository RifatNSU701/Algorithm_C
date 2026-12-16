'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  BookOpenText,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileCode2,
  HelpCircle,
  MessageSquareText,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import { CodeExplainedPanel } from '@/components/engine/CodeExplainedPanel';
import { hasBeginnerComments, toPlainCodeLines } from '@/lib/codeFormat';
import {
  PLAYBACK_SPEEDS,
  SEMANTIC_PALETTE,
  type CodeBlockExplanation,
  type CppCodeLine,
  type PlaybackSpeed,
  type SimulationStep,
} from '@/types/simulation';

export type CodeViewTab = 'pseudocode' | 'cpp' | 'explained';

export interface SimulationShellProps<TState> {
  steps: SimulationStep<TState>[];
  pseudocode: string[];
  cppCode?: Array<string | CppCodeLine>;
  pseudocodeTitle?: string;
  cppTitle?: string;
  defaultCodeTab?: CodeViewTab;
  codeExplanations?: CodeBlockExplanation[];
  pseudocodeExplanations?: CodeBlockExplanation[];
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
  pseudocodeTitle = 'Simple Pseudocode',
  cppTitle = 'Easy C++ Code',
  defaultCodeTab = 'pseudocode',
  codeExplanations,
  pseudocodeExplanations,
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
  const hasCppInitial = Boolean(cppCode && cppCode.length > 0);
  const [codeTab, setCodeTab] = useState<CodeViewTab>(
    defaultCodeTab === 'cpp' && hasCppInitial
      ? 'cpp'
      : defaultCodeTab === 'explained'
        ? 'explained'
        : 'pseudocode'
  );
  const [showComments, setShowComments] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);
  const [showHowToUse, setShowHowToUse] = useState(true);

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
  const cppHasComments = hasBeginnerComments(cppCode);
  const activeBlocks = hasCpp
    ? (codeExplanations ?? [])
    : (pseudocodeExplanations ?? []);
  const hasExplainedTab = activeBlocks.length > 0 || hasCpp;

  const activeTab: CodeViewTab =
    codeTab === 'cpp' && hasCpp
      ? 'cpp'
      : codeTab === 'explained' && hasExplainedTab
        ? 'explained'
        : 'pseudocode';

  const activePseudoSet = new Set(currentStep?.activePseudocodeLines ?? []);
  const activeCppSet = new Set(currentStep?.activeCodeLines ?? []);
  const activeLineNumbers = activeTab === 'cpp' ? activeCppSet : activePseudoSet;

  const handleCopyCode = async () => {
    const textLines =
      activeTab === 'cpp' && cppCode
        ? toPlainCodeLines(cppCode, showComments)
        : activeTab === 'explained' && hasCpp && cppCode
          ? toPlainCodeLines(cppCode, showComments)
          : pseudocode;
    try {
      await navigator.clipboard.writeText(textLines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (!currentStep) {
    return (
      <div className="rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] p-6 text-sm text-[#6B5B4E]">
        No simulation steps generated for the current input.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Collapsible Helper Strip */}
      <div className="overflow-hidden rounded-lg border border-[#FB923C]/50 bg-[#FFEDD5]/45">
        <button
          type="button"
          onClick={() => setShowHowToUse((prev) => !prev)}
          aria-expanded={showHowToUse}
          className="flex w-full items-center justify-between px-4 py-2 text-left text-xs font-semibold text-[#9A3412] hover:bg-[#FFEDD5]/70"
        >
          <span className="inline-flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 text-[#EA580C]" />
            <span>How to use this visualizer</span>
          </span>
          {showHowToUse ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </button>
        {showHowToUse ? (
          <div className="border-t border-[#FB923C]/30 bg-[#FFFBF5] px-4 py-2 text-xs leading-relaxed text-[#4B3E35]">
            Press <strong>Next</strong> to move one step at a time, or{' '}
            <strong>Play</strong> to watch automatically. Watch the highlighted
            yellow line in the code panel move with the diagram.
          </div>
        ) : null}
      </div>

      {/* Optional Input Controls Toolbar */}
      {inputControls ? (
        <section
          aria-label="Simulation input parameters"
          className="rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] p-4"
        >
          {inputControls}
        </section>
      ) : null}

      {/* Beginner-Friendly Warm Orange Playback Controls & Timeline */}
      <section
        aria-label="Simulation playback controls"
        className="rounded-lg border border-[#FB923C]/60 bg-[#FFFFFF] p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Labeled Transport Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset simulation"
              title="Reset to Step 1"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E7DEC8] bg-[#F7F3EB] px-3 text-xs font-semibold text-[#29211B] hover:bg-[#EFE6D5]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleStepBack}
              disabled={safeIndex === 0}
              aria-label="Step backward"
              title="Previous Step"
              className="inline-flex h-9 items-center gap-1 rounded-md border border-[#E7DEC8] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#29211B] hover:bg-[#F7F3EB] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipBack className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={totalSteps <= 1}
              aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
              className="inline-flex h-9 min-w-[90px] items-center justify-center gap-1.5 rounded-md border border-[#EA580C] bg-[#EA580C] px-3.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-40"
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
              title="Next Step"
              className="inline-flex h-9 items-center gap-1 rounded-md border border-[#E7DEC8] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#29211B] hover:bg-[#F7F3EB] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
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
            <span className="shrink-0 rounded-md border border-[#FB923C]/50 bg-[#FFEDD5] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#9A3412]">
              Step {safeIndex + 1} / {totalSteps}
            </span>
          </div>

          {/* Speed Selector */}
          <div
            className="flex items-center rounded-md border border-[#E7DEC8] bg-[#F7F3EB] p-0.5"
            role="group"
            aria-label="Playback speed"
          >
            {PLAYBACK_SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`rounded px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                  speed === s
                    ? 'bg-[#FFFFFF] text-[#EA580C] ring-1 ring-[#FB923C]'
                    : 'text-[#6B5B4E] hover:text-[#29211B]'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Prominent Golden Step Explanation Box */}
      <section
        aria-live="polite"
        className="rounded-lg border border-[#F59E0B]/60 border-l-4 border-l-amber-500 bg-amber-50/70 px-4 py-3.5"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md border border-[#D97706]/50 bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#92400E]">
            Step {safeIndex + 1} of {totalSteps}
          </span>
          <h3 className="text-base font-semibold text-[#29211B]">
            {currentStep.title}
          </h3>
        </div>
        <p className="mt-1.5 text-base leading-relaxed text-[#29211B]">
          {currentStep.explanation}
        </p>
      </section>

      {/* Main Studio Split: Canvas + State Inspector (Left) & Synchronized Code (Right) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          className={`space-y-4 ${
            activeTab === 'explained'
              ? 'lg:col-span-6 xl:col-span-6'
              : 'lg:col-span-7 xl:col-span-7'
          }`}
        >
          {/* Main SVG/DOM Visualizer Canvas */}
          <div className="overflow-hidden rounded-lg border border-[#E7DEC8] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E7DEC8] bg-[#FFEDD5]/60 px-4 py-2.5">
              <span className="text-xs font-bold uppercase tracking-wide text-[#9A3412]">
                Interactive Visual Canvas
              </span>
              {showLegend ? (
                <span className="hidden text-[11px] font-medium text-[#9A3412]/80 sm:inline">
                  Live Color Guide Below
                </span>
              ) : null}
            </div>

            <div className="p-4">{renderCanvas(currentStep, safeIndex)}</div>

            {showLegend ? (
              <div
                aria-label="Visualizer color legend"
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E7DEC8] bg-[#FBF8F3] px-4 py-2.5"
              >
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#6B5B4E]">
                  Colors:
                </span>
                {(['active', 'frontier', 'settled', 'conflict', 'idle'] as const).map(
                  (key) => {
                    const token = SEMANTIC_PALETTE[key];
                    return (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#29211B]"
                      >
                        <span
                          className="inline-block h-3 w-3 shrink-0 rounded-sm border"
                          style={{
                            backgroundColor: token.fill,
                            borderColor: token.stroke,
                          }}
                        />
                        <span>{token.label}</span>
                      </span>
                    );
                  }
                )}
              </div>
            ) : null}
          </div>

          {/* Live State Inspector Slot */}
          {renderInspector ? (
            <div className="overflow-hidden rounded-lg border border-[#E7DEC8] bg-[#FFFFFF]">
              <div className="border-b border-[#E7DEC8] bg-[#F7F3EB] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#7C4A1D]">
                Live State &amp; Variables
              </div>
              <div className="p-4">
                {renderInspector(currentStep, safeIndex)}
              </div>
            </div>
          ) : null}
        </div>

        {/* Synchronized Pseudocode / Easy C++ Code / Code Explained Panel */}
        <aside
          className={`flex flex-col overflow-hidden rounded-lg bg-[#FFFFFF] ${
            activeTab === 'explained'
              ? 'border border-[#FB923C]/70 lg:col-span-6 xl:col-span-6'
              : activeTab === 'pseudocode'
                ? 'border border-[#F59E0B]/70 lg:col-span-5 xl:col-span-5'
                : 'border border-[#C89B6E]/70 lg:col-span-5 xl:col-span-5'
          }`}
        >
          {/* Color-Coded Tab Header */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 ${
              activeTab === 'pseudocode'
                ? 'border-[#F59E0B]/50 bg-[#FEF3C7]'
                : activeTab === 'cpp'
                  ? 'border-[#C89B6E]/50 bg-[#F5E9DC]'
                  : 'border-[#FB923C]/50 bg-[#FFEDD5]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'pseudocode'}
                onClick={() => setCodeTab('pseudocode')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeTab === 'pseudocode'
                    ? 'border border-[#D97706] bg-[#FFFFFF] text-[#92400E]'
                    : 'text-[#6B5B4E] hover:bg-[#FFFFFF]/60 hover:text-[#29211B]'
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
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    activeTab === 'cpp'
                      ? 'border border-[#9A5B25] bg-[#FFFFFF] text-[#7C4A1D]'
                      : 'text-[#6B5B4E] hover:bg-[#FFFFFF]/60 hover:text-[#29211B]'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  <span>{cppTitle}</span>
                </button>
              ) : null}

              {hasExplainedTab ? (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'explained'}
                  onClick={() => setCodeTab('explained')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    activeTab === 'explained'
                      ? 'border border-[#EA580C] bg-[#FFFFFF] text-[#9A3412]'
                      : 'text-[#6B5B4E] hover:bg-[#FFFFFF]/60 hover:text-[#29211B]'
                  }`}
                >
                  <BookOpenText className="h-3.5 w-3.5" />
                  <span>{hasCpp ? 'Code Explained' : 'Logic Explained'}</span>
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              aria-label="Copy code"
              className="inline-flex items-center gap-1 rounded border border-[#C89B6E]/60 bg-[#FFFFFF] px-2 py-1 text-[11px] font-semibold text-[#7C4A1D] hover:bg-[#FBF8F3]"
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

          {/* Beginner Comments Toggle Bar on Easy C++ Code Tab */}
          {activeTab === 'cpp' && cppHasComments ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DEC8] bg-[#FBF8F3] px-3 py-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={showComments}
                onClick={() => setShowComments((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  showComments
                    ? 'border-[#16A34A]/60 bg-[#DCFCE7] text-[#166534]'
                    : 'border-[#E7DEC8] bg-[#FFFFFF] text-[#6B5B4E] hover:bg-[#F7F3EB]'
                }`}
              >
                <MessageSquareText className="h-3 w-3" />
                <span>Show Beginner Comments: {showComments ? 'ON' : 'OFF'}</span>
              </button>
              <span className="text-[11px] text-[#6B5B4E]">
                {showComments
                  ? 'Toggle OFF for clean exam memorization'
                  : 'Clean pen-and-paper C++ view'}
              </span>
            </div>
          ) : null}

          {/* Tab Body */}
          {activeTab === 'explained' ? (
            <div className="max-h-[620px] flex-1 overflow-y-auto bg-[#FBF8F3]/60">
              <CodeExplainedPanel
                blocks={activeBlocks}
                sourceLines={hasCpp && cppCode ? cppCode : pseudocode}
                activeLines={hasCpp ? activeCppSet : activePseudoSet}
                codeLabel={hasCpp ? 'C++ L' : 'Step L'}
                compact
              />
            </div>
          ) : activeTab === 'cpp' && cppCode ? (
            <div className="flex-1 overflow-x-auto py-2 font-mono text-xs leading-6">
              {cppCode.map((entry, idx) => {
                const lineNumber = idx + 1;
                const isHighlighted = activeCppSet.has(lineNumber);
                const codeStr = typeof entry === 'string' ? entry : entry.code;
                const commentStr =
                  typeof entry === 'string' ? undefined : entry.comment;
                const displayLine =
                  codeStr.length > 0 ? codeStr : showComments && commentStr ? '' : ' ';

                return (
                  <div
                    key={`cpp-${lineNumber}`}
                    className={`flex border-l-4 px-3 transition-colors ${
                      isHighlighted
                        ? 'border-[#D97706] bg-[#FEF3C7] text-[#29211B]'
                        : 'border-transparent text-[#29211B]'
                    }`}
                  >
                    <span className="mr-3 w-6 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                      {lineNumber}
                    </span>
                    <pre className="whitespace-pre font-mono">
                      <span>{displayLine}</span>
                      {showComments && commentStr ? (
                        <span className="italic text-[#15803D]">
                          {codeStr.length > 0
                            ? `  // ${commentStr}`
                            : `// ${commentStr}`}
                        </span>
                      ) : null}
                    </pre>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto py-2 font-mono text-xs leading-6">
              {pseudocode.map((line, idx) => {
                const lineNumber = idx + 1;
                const isHighlighted = activePseudoSet.has(lineNumber);

                return (
                  <div
                    key={`pseudo-${lineNumber}`}
                    className={`flex border-l-4 px-3 transition-colors ${
                      isHighlighted
                        ? 'border-[#D97706] bg-[#FEF3C7] text-[#29211B]'
                        : 'border-transparent text-[#29211B]'
                    }`}
                  >
                    <span className="mr-3 w-6 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                      {lineNumber}
                    </span>
                    <pre className="whitespace-pre font-mono">
                      {line.length > 0 ? line : ' '}
                    </pre>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#E7DEC8] bg-[#F7F3EB] px-3 py-1.5 font-mono text-[11px] text-[#6B5B4E]">
            <span>
              {activeTab === 'explained'
                ? `${activeBlocks.length} explained blocks`
                : activeLineNumbers.size > 0
                  ? `Active line${activeLineNumbers.size > 1 ? 's' : ''}: ${Array.from(activeLineNumbers).join(', ')}`
                  : 'No active line'}
            </span>
            <span>
              {activeTab === 'cpp' && cppCode
                ? `${cppCode.length} lines`
                : `${pseudocode.length} lines`}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
