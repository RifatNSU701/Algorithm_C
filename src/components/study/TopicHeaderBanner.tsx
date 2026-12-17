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
      className="overflow-hidden rounded-xl border border-[#E6D9C3] border-t-4 bg-[#FFFFFF]"
      style={{ borderTopColor: theme.accent }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6D9C3] px-5 py-2.5"
        style={{ backgroundColor: theme.headerTint }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold"
            style={{
              backgroundColor: '#FFFFFF',
              borderColor: theme.border,
              color: theme.badgeText,
            }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: theme.dotColor }}
            />
            <span>
              {mod?.shortTitle ?? 'CSE246'} · {topic?.lectureTag ?? ''}
            </span>
          </span>

          {topic?.isCodeTopic ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FB923C] bg-[#FFEDD5] px-2.5 py-0.5 text-xs font-bold text-[#EA580C]">
              <Code2 className="h-3.5 w-3.5" />
              <span>MUST CODE FOR EXAM</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C49A6C] bg-[#F4E7D8] px-2.5 py-0.5 text-xs font-bold text-[#7C4A1D]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>THEORY &amp; DRY RUN</span>
            </span>
          )}

          {displayComplexity ? (
            <span className="rounded border border-[#E6D9C3] bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs font-medium text-[#5C4938]">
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
                : 'border-[#E6D9C3] bg-[#FFFFFF] text-[#261C14] hover:bg-[#FAF3EA]'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{studied ? 'Topic Completed' : 'Mark as Studied'}</span>
          </button>
        ) : null}
      </div>

      <div className="p-5">
        <h1 className="text-2xl font-bold tracking-tight text-[#261C14]">
          {displayTitle}
        </h1>
        {displaySummary ? (
          <p className="mt-2 rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] px-3.5 py-2.5 text-sm leading-relaxed text-[#261C14]">
            {displaySummary}
          </p>
        ) : null}
      </div>
    </header>
  );
}
