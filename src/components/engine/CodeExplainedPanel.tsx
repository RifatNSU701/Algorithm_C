'use client';

import { AlertTriangle, BookOpenCheck } from 'lucide-react';
import { formatCppLine } from '@/lib/codeFormat';
import type { CodeBlockExplanation, CppCodeLine } from '@/types/simulation';

interface CodeExplainedPanelProps {
  blocks: CodeBlockExplanation[];
  sourceLines: ReadonlyArray<string | CppCodeLine>;
  activeLines?: ReadonlySet<number>;
  codeLabel?: string;
  compact?: boolean;
}

/**
 * Displays step-by-step block breakdowns with monospace lines on the left,
 * plain-English explanations on the right, and golden Common Exam Trap callouts.
 */
export function CodeExplainedPanel({
  blocks,
  sourceLines,
  activeLines,
  codeLabel = 'C++ Block',
  compact = false,
}: CodeExplainedPanelProps) {
  if (blocks.length === 0) {
    return (
      <div className="p-4 text-xs text-[#6B5B4E]">
        No block-by-block breakdown available for this view.
      </div>
    );
  }

  return (
    <div className={compact ? 'space-y-3 p-3' : 'space-y-3.5 p-4'}>
      {blocks.map((block, index) => {
        const [startLine, endLine] = block.lineRange;
        const clampedStart = Math.max(1, startLine);
        const clampedEnd = Math.min(sourceLines.length, endLine);
        const slice =
          clampedStart <= clampedEnd
            ? sourceLines.slice(clampedStart - 1, clampedEnd)
            : [];

        const isExecuting =
          activeLines !== undefined &&
          Array.from(activeLines).some(
            (lineNum) => lineNum >= clampedStart && lineNum <= clampedEnd
          );

        return (
          <article
            key={block.id}
            className={`overflow-hidden rounded-lg border transition-colors ${
              isExecuting
                ? 'border-[#EA580C] bg-[#FFFBF5] ring-1 ring-[#FB923C]'
                : 'border-[#E7DEC8] bg-[#FFFFFF]'
            }`}
          >
            {/* Block Title Header */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 ${
                isExecuting
                  ? 'border-[#FB923C]/50 bg-[#FFEDD5]'
                  : 'border-[#E7DEC8] bg-[#FFF7ED]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EA580C] font-mono text-[10px] font-bold text-[#FFFFFF]">
                  {index + 1}
                </span>
                <h4 className="text-xs font-bold text-[#29211B]">
                  {block.title}
                </h4>
              </div>
              <div className="flex items-center gap-1.5">
                {isExecuting ? (
                  <span className="rounded border border-[#D97706] bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                    Active Now
                  </span>
                ) : null}
                <span className="rounded border border-[#E7DEC8] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#6B5B4E]">
                  {codeLabel} L{clampedStart}
                  {clampedEnd > clampedStart ? `–${clampedEnd}` : ''}
                </span>
              </div>
            </div>

            {/* Split Grid: Monospace Lines Left | Plain-English Why Right */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="overflow-x-auto border-b border-[#E7DEC8] bg-[#FBF8F3] p-2.5 font-mono text-[11px] leading-5 md:col-span-6 md:border-b-0 md:border-r">
                {slice.map((entry, offset) => {
                  const lineNum = clampedStart + offset;
                  const text = formatCppLine(entry, false);
                  const lineHighlighted = activeLines?.has(lineNum) ?? false;

                  return (
                    <div
                      key={lineNum}
                      className={`flex rounded px-1.5 ${
                        lineHighlighted
                          ? 'bg-[#FEF3C7] text-[#29211B]'
                          : 'text-[#29211B]'
                      }`}
                    >
                      <span className="mr-2.5 w-5 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                        {lineNum}
                      </span>
                      <pre className="whitespace-pre font-mono">
                        {text.length > 0 ? text : ' '}
                      </pre>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5 p-3 md:col-span-6">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#9A3412]">
                    <BookOpenCheck className="h-3.5 w-3.5 text-[#EA580C]" />
                    <span>What it does &amp; why we need it</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#29211B]">
                    {block.explanation}
                  </p>
                </div>

                {block.examTrap ? (
                  <div className="rounded-md border border-[#F59E0B] bg-[#FEF3C7]/75 px-2.5 py-2 text-xs leading-relaxed text-[#78350F]">
                    <div className="flex items-center gap-1 font-bold text-[#92400E]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                      <span>Common Exam Trap</span>
                    </div>
                    <p className="mt-0.5">{block.examTrap}</p>
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
