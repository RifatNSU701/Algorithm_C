import type { CodeBlockExplanation, CppCodeLine } from '@/types/simulation';
import type {
  CppBlockExplanation,
  PseudocodeBlockExplanation,
} from '@/types/study';

/**
 * Format a single C++ line as plain text, optionally appending its beginner comment.
 */
export function formatCppLine(
  entry: string | CppCodeLine,
  showComments: boolean
): string {
  if (typeof entry === 'string') return entry;
  if (!showComments || !entry.comment) return entry.code;
  if (entry.code.trim().length === 0) {
    return `// ${entry.comment}`;
  }
  return `${entry.code}  // ${entry.comment}`;
}

/**
 * Convert a list of structured or string lines to plain text lines for copying or slicing.
 */
export function toPlainCodeLines(
  lines: ReadonlyArray<string | CppCodeLine>,
  showComments = false
): string[] {
  return lines.map((line) => formatCppLine(line, showComments));
}

/**
 * Check whether an array of C++ lines contains any beginner comments.
 */
export function hasBeginnerComments(
  lines?: ReadonlyArray<string | CppCodeLine>
): boolean {
  if (!lines) return false;
  return lines.some((line) => typeof line !== 'string' && Boolean(line.comment));
}

export function formatLineRange([start, end]: [number, number]): string {
  return start === end ? String(start) : `${start} - ${end}`;
}

export function toPseudocodeExplained(
  blocks: ReadonlyArray<CodeBlockExplanation>
): PseudocodeBlockExplanation[] {
  return blocks.map((block) => ({
    lines: formatLineRange(block.lineRange),
    title: block.title,
    explanation: block.explanation,
  }));
}

export function toCppExplained(
  blocks: ReadonlyArray<CodeBlockExplanation>
): CppBlockExplanation[] {
  return blocks.map((block) => ({
    lines: formatLineRange(block.lineRange),
    title: block.title,
    explanation: block.explanation,
    ...(block.examTrap ? { examTip: block.examTrap } : {}),
  }));
}
