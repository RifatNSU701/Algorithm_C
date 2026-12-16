'use client';

import { Check, Code2, BookOpen } from 'lucide-react';
import { getModuleById, getTopicByRoute } from '@/data/syllabus';
import { getModuleTheme } from '@/lib/moduleTheme';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';

export interface TopicHeaderBannerProps {
  route: string;
  title?: string;
  plainSummary?: string;
  complexityLabel?: string;
}

export function TopicHeaderBanner({
  route,
  title,
  plainSummary,
  complexityLabel,
}: TopicHeaderBannerProps) {
  const topic = getTopicByRoute(route);
  const mod = topic ? getModuleById(topic.moduleId) : undefined;
  const theme = getModuleTheme(topic?.moduleId ?? 'module-1');
  const { hasHydrated, isStudied, toggleStudied } = useStudyProgress();

  const studied = topic && hasHydrated ? isStudied(topic.id) : false;
  const displayTitle = title ?? topic?.title ?? 'Algorithm Topic';
  const displaySummary = plainSummary ?? topic?.summary ?? '';
  const displayComplexity = complexityLabel ?? topic?.complexityHint ?? '';

  return (
    <header
      className="overflow-hidden rounded-lg border border-[#E7DEC8] border-t-4 bg-[#FFFFFF]"
      style={{ borderTopColor: theme.accent }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DEC8] px-5 py-2.5"
        style={{ backgroundColor: theme.headerTint }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
            style={{
              backgroundColor: '#FFFFFF',
              borderColor: theme.border,
              color: theme.badgeText,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: theme.dotColor }}
            />
            <span>
              {mod?.shortTitle ?? 'CSE246'} · {topic?.lectureTag ?? ''}
            </span>
          </span>

          {topic?.isCodeTopic ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FB923C] bg-[#FFEDD5] px-2.5 py-0.5 text-xs font-bold text-[#EA580C]">
              <Code2 className="h-3.5 w-3.5" />
              <span>Must-Code for Exam</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C89B6E] bg-[#F3E5D5] px-2.5 py-0.5 text-xs font-bold text-[#7C4A1D]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Dry Run &amp; Theory</span>
            </span>
          )}

          {displayComplexity ? (
            <span className="rounded border border-[#E7DEC8] bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs font-medium text-[#6B5B4E]">
              {displayComplexity}
            </span>
          ) : null}
        </div>

        {topic ? (
          <button
            type="button"
            onClick={() => toggleStudied(topic.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
              studied
                ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                : 'border-[#E7DEC8] bg-[#FFFFFF] text-[#29211B] hover:bg-[#F7F3EB]'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{studied ? 'Topic Completed' : 'Mark as Studied'}</span>
          </button>
        ) : null}
      </div>

      <div className="p-5">
        <h1 className="text-2xl font-bold tracking-tight text-[#29211B]">
          {displayTitle}
        </h1>
        {displaySummary ? (
          <div className="mt-2.5 rounded-md border border-[#E7DEC8] bg-[#F7F3EB] px-3.5 py-2.5 text-sm leading-relaxed text-[#29211B]">
            <span className="font-semibold text-[#7C4A1D]">
              What does this do?{' '}
            </span>
            {displaySummary}
          </div>
        ) : null}
      </div>
    </header>
  );
}
