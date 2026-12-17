'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenText,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Cpu,
  HelpCircle,
  Lightbulb,
  MessageSquareText,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  resolveTopicCodeGuide,
  resolveTopicTheory,
} from '@/data/topicStudyAdapter';
import { ALL_SYLLABUS_TOPICS } from '@/data/syllabus';
import { getModuleTheme } from '@/lib/moduleTheme';
import type { QuestionDifficulty, TopicStudyData } from '@/types/study';

export type TopicTabKey = 'theory' | 'simulation' | 'code' | 'exam';

export interface TopicTabsProps {
  simulationSlot: ReactNode;
  studyData: TopicStudyData;
  defaultTab?: TopicTabKey;
  theoryBannerSlot?: ReactNode;
  theoryFooterSlot?: ReactNode;
}

const DIFFICULTY_STYLES: Record<
  QuestionDifficulty,
  { label: string; bg: string; border: string; text: string }
> = {
  Easy: {
    label: 'Easy / Warmup',
    bg: '#FEF3C7',
    border: '#F59E0B',
    text: '#92400E',
  },
  Medium: {
    label: 'Medium / Standard Final',
    bg: '#FFEDD5',
    border: '#EA580C',
    text: '#9A3412',
  },
  Hard: {
    label: 'Hard / Tricky Trace',
    bg: '#F4E7D8',
    border: '#8B5A2B',
    text: '#5C3A1B',
  },
};

export function TopicTabs({
  simulationSlot,
  studyData,
  defaultTab = 'theory',
  theoryBannerSlot,
  theoryFooterSlot,
}: TopicTabsProps) {
  const pathname = usePathname();
  const tabsAnchorRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<TopicTabKey>(defaultTab);
  const [showComments, setShowComments] = useState<boolean>(true);
  const [copiedTarget, setCopiedTarget] = useState<'pseudo' | 'cpp' | null>(
    null
  );

  const [openQuestionIds, setOpenQuestionIds] = useState<Record<string, boolean>>(
    () => {
      const firstId = studyData.examQuestions[0]?.id;
      return firstId ? { [firstId]: true } : {};
    }
  );
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<
    Record<string, boolean>
  >({});

  const theory = useMemo(() => resolveTopicTheory(studyData), [studyData]);
  const codeGuide = useMemo(
    () => resolveTopicCodeGuide(pathname, studyData),
    [pathname, studyData]
  );

  const { prevTopic, nextTopic } = useMemo(() => {
    const idx = ALL_SYLLABUS_TOPICS.findIndex((t) => t.route === pathname);
    if (idx === -1) return { prevTopic: null, nextTopic: null };
    return {
      prevTopic: idx > 0 ? ALL_SYLLABUS_TOPICS[idx - 1] : null,
      nextTopic:
        idx < ALL_SYLLABUS_TOPICS.length - 1
          ? ALL_SYLLABUS_TOPICS[idx + 1]
          : null,
    };
  }, [pathname]);

  const jumpToTab = (tab: TopicTabKey) => {
    setActiveTab(tab);
    tabsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleQuestion = (id: string) => {
    setOpenQuestionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleHint = (id: string) => {
    setRevealedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSolution = (id: string) => {
    setRevealedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyText = async (target: 'pseudo' | 'cpp', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((cur) => (cur === target ? null : cur));
      }, 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const displayedCppLines = useMemo(() => {
    const raw =
      showComments && codeGuide.cppCodeWithComments
        ? codeGuide.cppCodeWithComments
        : (codeGuide.cppCode ?? '');
    return raw ? raw.split('\n') : [];
  }, [codeGuide.cppCode, codeGuide.cppCodeWithComments, showComments]);

  return (
    <div ref={tabsAnchorRef} className="space-y-5 scroll-mt-16">
      {/* 4 Numbered Color-Coded Classroom Learning Tabs */}
      <div
        role="tablist"
        aria-label="4-step topic learning flow"
        className="grid grid-cols-1 gap-2 rounded-xl border border-[#E6D9C3] bg-[#FFFFFF] p-2 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* Tab 1: Golden */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'theory'}
          onClick={() => setActiveTab('theory')}
          className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
            activeTab === 'theory'
              ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
              : 'border-transparent text-[#5C4938] hover:bg-[#FAF3EA] hover:text-[#261C14]'
          }`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDE68A] font-mono text-xs font-bold text-[#92400E] ring-1 ring-[#F59E0B]/60">
            1
          </span>
          <BookOpen className="h-4 w-4 shrink-0" />
          <span className="truncate">Easy Theory &amp; Demo</span>
        </button>

        {/* Tab 2: Warm Orange */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'simulation'}
          onClick={() => setActiveTab('simulation')}
          className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
            activeTab === 'simulation'
              ? 'border-[#FB923C] bg-[#FFEDD5] text-[#9A3412]'
              : 'border-transparent text-[#5C4938] hover:bg-[#FAF3EA] hover:text-[#261C14]'
          }`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EA580C] font-mono text-xs font-bold text-[#FFFFFF]">
            2
          </span>
          <Play className="h-4 w-4 shrink-0" />
          <span className="truncate">Watch Simulation</span>
        </button>

        {/* Tab 3: Light Brown */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'code'}
          onClick={() => setActiveTab('code')}
          className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
            activeTab === 'code'
              ? 'border-[#C49A6C] bg-[#F4E7D8] text-[#7C4A1D]'
              : 'border-transparent text-[#5C4938] hover:bg-[#FAF3EA] hover:text-[#261C14]'
          }`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8B5A2B] font-mono text-xs font-bold text-[#FFFFFF]">
            3
          </span>
          <Code2 className="h-4 w-4 shrink-0" />
          <span className="truncate">Pseudocode &amp; C++ (Explained)</span>
        </button>

        {/* Tab 4: Warm Terracotta */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'exam'}
          onClick={() => setActiveTab('exam')}
          className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
            activeTab === 'exam'
              ? 'border-[#D97742] bg-[#FDE8D7] text-[#B45309]'
              : 'border-transparent text-[#5C4938] hover:bg-[#FAF3EA] hover:text-[#261C14]'
          }`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#B45309] font-mono text-xs font-bold text-[#FFFFFF]">
            4
          </span>
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span className="truncate">
            Exam Dry Run &amp; Q&amp;As ({studyData.examQuestions.length})
          </span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* STEP 1: EASY THEORY & DEMO (GOLDEN / ORANGE / LIGHT BROWN)            */}
      {/* ===================================================================== */}
      {activeTab === 'theory' ? (
        <div role="tabpanel" className="space-y-5">
          {theoryBannerSlot}

          {/* Golden Card: What Is This? (Zero-Knowledge Intro) + Real-Life Analogy */}
          <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FFFFFF]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F59E0B]/40 bg-[#FEF3C7] px-5 py-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#C88A04]" />
                <h2 className="text-base font-bold text-[#92400E]">
                  What Is This? (Zero-Knowledge Intro)
                </h2>
              </div>
              <span className="rounded-full bg-[#FDE68A] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                Start Here
              </span>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-base leading-relaxed text-[#261C14]">
                {theory.whatIsIt}
              </p>

              <div className="rounded-lg border border-[#F59E0B]/60 bg-[#FEF3C7]/45 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#92400E]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C88A04]" />
                  <span>Real-Life Analogy</span>
                </div>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#261C14]">
                  {theory.realLifeAnalogy}
                </p>
              </div>
            </div>
          </section>

          {/* Soft Cream Card: Words You Need to Know */}
          <section className="rounded-xl border border-[#E6D9C3] bg-[#FBF7F0] p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C4938]">
              Words You Need to Know
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {theory.keyTerms.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] p-3"
                >
                  <div className="inline-block rounded bg-[#FEF3C7] px-2 py-0.5 font-mono text-xs font-bold text-[#92400E]">
                    {item.term}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#261C14]">
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Warm Orange-Bordered Card: How It Works (Step by Step) */}
          <section className="overflow-hidden rounded-xl border border-[#FB923C] bg-[#FFFFFF]">
            <div className="flex items-center gap-2 border-b border-[#FB923C]/40 bg-[#FFEDD5] px-5 py-3">
              <Play className="h-4 w-4 text-[#EA580C]" />
              <h2 className="text-base font-bold text-[#9A3412]">
                How It Works (Step by Step)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
              {theory.howItWorksSteps.map((stepObj, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-lg border border-[#E6D9C3] bg-[#FBF7F0] p-3.5"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EA580C] font-mono text-xs font-bold text-[#FFFFFF]">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#261C14]">
                      {stepObj.stepTitle}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C4938]">
                      {stepObj.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Highlighted Golden-Sand Card: Mini Demo Example */}
          <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FAF3EA]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F59E0B]/40 bg-[#FEF3C7]/85 px-5 py-3">
              <h2 className="text-base font-bold text-[#92400E]">
                Mini Demo Example — {theory.workedDemo.title}
              </h2>
              <span className="rounded-full bg-[#FDE68A] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                Worked Walkthrough
              </span>
            </div>

            <div className="space-y-3 p-5">
              <div className="rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#261C14]">
                <span className="font-bold text-[#92400E]">Sample Input: </span>
                <span className="font-mono">{theory.workedDemo.inputSummary}</span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#E6D9C3] bg-[#FFFFFF]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F59E0B]/40 bg-[#FEF3C7]/60">
                      <th className="px-3.5 py-2.5 font-mono font-bold text-[#92400E]">
                        Step
                      </th>
                      <th className="px-3.5 py-2.5 font-bold text-[#92400E]">
                        Action Taken
                      </th>
                      <th className="px-3.5 py-2.5 font-mono font-bold text-[#92400E]">
                        Result / State After
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6D9C3]">
                    {theory.workedDemo.steps.map((row, idx) => (
                      <tr
                        key={idx}
                        className={
                          idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FBF7F0]'
                        }
                      >
                        <td className="whitespace-nowrap px-3.5 py-2 font-mono font-semibold text-[#261C14]">
                          {row.step}
                        </td>
                        <td className="px-3.5 py-2 text-[#5C4938]">
                          {row.action}
                        </td>
                        <td className="px-3.5 py-2 font-mono font-semibold text-[#261C14]">
                          {row.stateAfter}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg border border-[#16A34A]/45 bg-[#DCFCE7]/80 px-4 py-2.5 text-xs font-semibold text-[#166534]">
                Final Demo Answer: {theory.workedDemo.finalAnswer}
              </div>
            </div>
          </section>

          {/* Light Brown Card: Complexity, When to Use, Watch Out For */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="overflow-hidden rounded-xl border border-[#C49A6C] bg-[#FFFFFF] lg:col-span-7">
              <div className="flex items-center gap-2 border-b border-[#C49A6C]/40 bg-[#F4E7D8] px-5 py-3">
                <Clock className="h-4 w-4 text-[#8B5A2B]" />
                <h2 className="text-base font-bold text-[#7C4A1D]">
                  Time &amp; Space Complexity (Explained Simply)
                </h2>
              </div>

              <div className="space-y-3 p-5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] p-3">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#8B5A2B]">
                      Time Complexity
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-[#261C14]">
                      {theory.whenToUseAndLimits.timeComplexity}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[#E6D9C3] bg-[#FAF3EA] p-3">
                    <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#8B5A2B]">
                      <Cpu className="h-3.5 w-3.5" />
                      <span>Space Complexity</span>
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-[#261C14]">
                      {theory.whenToUseAndLimits.spaceComplexity}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] p-3 text-xs leading-relaxed text-[#261C14]">
                  <span className="font-bold text-[#8B5A2B]">
                    What that means in plain English:{' '}
                  </span>
                  {theory.whenToUseAndLimits.complexityInWords}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#16A34A]/35 bg-[#DCFCE7]/50 p-3 text-xs text-[#166534]">
                    <div className="font-bold uppercase tracking-wide">
                      When to Use
                    </div>
                    <p className="mt-1 leading-relaxed">
                      {theory.whenToUseAndLimits.bestFor}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#DC2626]/35 bg-[#FEE2E2]/45 p-3 text-xs text-[#991B1B]">
                    <div className="font-bold uppercase tracking-wide">
                      Watch Out / Limits
                    </div>
                    <p className="mt-1 leading-relaxed">
                      {theory.whenToUseAndLimits.avoidWhen}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Golden Exam Rules Card */}
            <section className="overflow-hidden rounded-xl border border-[#F59E0B] bg-[#FEF3C7]/45 lg:col-span-5">
              <div className="flex items-center gap-2 border-b border-[#F59E0B]/40 bg-[#FEF3C7] px-5 py-3">
                <AlertTriangle className="h-4 w-4 text-[#C88A04]" />
                <h2 className="text-base font-bold text-[#92400E]">
                  Golden Rules to Remember
                </h2>
              </div>
              <ul className="space-y-2 p-4">
                {theory.whyItWorksAndRules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-lg border border-[#F59E0B]/40 bg-[#FFFFFF] px-3 py-2.5 text-xs leading-relaxed text-[#261C14]"
                  >
                    <span className="font-mono font-bold text-[#C88A04]">!</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {theoryFooterSlot}

          {/* Prominent Step 1 -> Step 2 CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FB923C] bg-[#FFEDD5]/70 px-5 py-4">
            <div>
              <div className="text-sm font-bold text-[#9A3412]">
                Ready to see every step move visually?
              </div>
              <p className="text-xs text-[#5C4938]">
                Click Next to watch the live interactive animation synced line by line.
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToTab('simulation')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#EA580C] bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#C2410C]"
            >
              <span>Got the idea? Go to Step 2: Watch the Animation</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* ===================================================================== */}
      {/* STEP 2: WATCH SIMULATION (WARM ORANGE)                                */}
      {/* ===================================================================== */}
      {activeTab === 'simulation' ? (
        <div role="tabpanel" className="space-y-5">
          {simulationSlot}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C49A6C] bg-[#F4E7D8]/70 px-5 py-4">
            <div>
              <div className="text-sm font-bold text-[#7C4A1D]">
                Seen how the algorithm moves? Now learn to write it!
              </div>
              <p className="text-xs text-[#5C4938]">
                Step 3 breaks down the short exam pseudocode and full C++ line by line.
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToTab('code')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#8B5A2B] bg-[#8B5A2B] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#70461E]"
            >
              <span>Go to Step 3: Pseudocode &amp; C++ Explained</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* ===================================================================== */}
      {/* STEP 3: PSEUDOCODE & C++ EXPLAINED (LIGHT BROWN / CARAMEL)            */}
      {/* ===================================================================== */}
      {activeTab === 'code' ? (
        <div role="tabpanel" className="space-y-6">
          {/* Section A: Short Exam Pseudocode + Line-by-Line Explanation */}
          <section className="overflow-hidden rounded-xl border border-[#C49A6C] bg-[#FFFFFF]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C49A6C]/40 bg-[#FEF3C7]/75 px-5 py-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#8B5A2B]" />
                <h2 className="text-base font-bold text-[#7C4A1D]">
                  Part A: Short Exam Pseudocode &amp; Line-by-Line Breakdown
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyText('pseudo', codeGuide.shortPseudocode.join('\n'))
                }
                className="inline-flex items-center gap-1 rounded border border-[#C49A6C] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#7C4A1D] hover:bg-[#FAF3EA]"
              >
                {copiedTarget === 'pseudo' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Pseudocode</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Short Pseudocode */}
              <div className="border-b border-[#E6D9C3] bg-[#FFFFFF] p-4 font-mono text-xs leading-6 lg:col-span-5 lg:border-b-0 lg:border-r">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#8B5A2B]">
                  Exam Pseudocode (Memorize This Flow)
                </div>
                <div className="overflow-x-auto rounded-lg border border-[#E6D9C3] bg-[#FBF7F0] py-2.5">
                  {codeGuide.shortPseudocode.map((line, idx) => (
                    <div key={idx} className="flex px-3 text-[#261C14]">
                      <span className="mr-3 w-5 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                        {idx + 1}
                      </span>
                      <pre className="whitespace-pre font-mono">
                        {line.length > 0 ? line : ' '}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Always-Visible Line-by-Line Explanation */}
              <div className="space-y-2.5 bg-[#FAF3EA] p-4 lg:col-span-7">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#8B5A2B]">
                  <BookOpenText className="h-3.5 w-3.5" />
                  <span>Line-by-Line Easy Explanation</span>
                </div>
                {codeGuide.pseudocodeExplained.map((blk, bIdx) => (
                  <div
                    key={bIdx}
                    className="rounded-lg border border-[#E6D9C3] bg-[#FFFFFF] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#261C14]">
                        {bIdx + 1}. {blk.title}
                      </span>
                    </div>
                    {blk.lines ? (
                      <pre className="mt-1.5 overflow-x-auto rounded border border-[#E6D9C3] bg-[#FBF7F0] px-2.5 py-1.5 font-mono text-[11px] text-[#7C4A1D]">
                        {blk.lines}
                      </pre>
                    ) : null}
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5C4938]">
                      {blk.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section B: Unified Easy C++ Code (or Theory Note if Theory Topic) */}
          {codeGuide.cppCode ? (
            <section className="overflow-hidden rounded-xl border border-[#C49A6C] bg-[#FFFFFF]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C49A6C]/40 bg-[#F4E7D8] px-5 py-3">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-[#8B5A2B]" />
                  <h2 className="text-base font-bold text-[#7C4A1D]">
                    Part B: Unified Easy C++ Code &amp; Explanation
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {codeGuide.cppCodeWithComments ? (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showComments}
                      onClick={() => setShowComments((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        showComments
                          ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                          : 'border-[#C49A6C] bg-[#FFFFFF] text-[#5C4938] hover:bg-[#FAF3EA]'
                      }`}
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      <span>
                        {showComments
                          ? 'Hide Beginner Comments'
                          : 'Show Beginner Comments'}
                      </span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText('cpp', displayedCppLines.join('\n'))
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#C49A6C] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#7C4A1D] hover:bg-[#FAF3EA]"
                  >
                    {copiedTarget === 'cpp' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy C++</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Clean C++ Listing */}
              <div className="border-b border-[#E6D9C3] bg-[#FFFFFF] p-4">
                <div className="overflow-x-auto rounded-lg border border-[#E6D9C3] bg-[#FBF7F0] py-3 font-mono text-xs leading-6">
                  {displayedCppLines.map((line, lIdx) => {
                    const commentIdx = line.indexOf('  // ');
                    const codePart =
                      commentIdx !== -1 ? line.slice(0, commentIdx) : line;
                    const commentPart =
                      commentIdx !== -1 ? line.slice(commentIdx) : '';

                    return (
                      <div key={lIdx} className="flex px-3 text-[#261C14]">
                        <span className="mr-3 w-6 shrink-0 select-none text-right tabular-nums text-[#8C7A6B]">
                          {lIdx + 1}
                        </span>
                        <pre className="whitespace-pre font-mono">
                          <span>{codePart.length > 0 ? codePart : ' '}</span>
                          {commentPart ? (
                            <span className="italic text-[#15803D]">
                              {commentPart}
                            </span>
                          ) : null}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Line-by-Line C++ Explanation Cards */}
              {codeGuide.cppExplained.length > 0 ? (
                <div className="space-y-3 bg-[#FAF3EA] p-5">
                  <div className="text-xs font-bold uppercase tracking-wide text-[#8B5A2B]">
                    Detailed Line-by-Line C++ Explanation
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {codeGuide.cppExplained.map((blk, bIdx) => (
                      <article
                        key={bIdx}
                        className="overflow-hidden rounded-lg border border-[#E6D9C3] bg-[#FFFFFF]"
                      >
                        <div className="border-b border-[#E6D9C3] bg-[#F4E7D8]/60 px-4 py-2 text-xs font-bold text-[#7C4A1D]">
                          Block {bIdx + 1}: {blk.title}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-12">
                          <pre className="overflow-x-auto border-b border-[#E6D9C3] bg-[#FBF7F0] p-3 font-mono text-[11px] leading-5 text-[#261C14] md:col-span-6 md:border-b-0 md:border-r">
                            {blk.lines}
                          </pre>
                          <div className="space-y-2.5 p-3.5 md:col-span-6">
                            <p className="text-xs leading-relaxed text-[#261C14]">
                              {blk.explanation}
                            </p>
                            {blk.examTip ? (
                              <div className="rounded-md border border-[#F59E0B] bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E]">
                                <div className="flex items-center gap-1 font-bold">
                                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#C88A04]" />
                                  <span>Common Exam Mistake to Avoid</span>
                                </div>
                                <p className="mt-0.5 leading-relaxed">
                                  {blk.examTip}
                                </p>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          ) : (
            <div className="rounded-xl border border-[#C49A6C] bg-[#FAF3EA] p-4 text-sm text-[#5C4938]">
              <strong className="text-[#7C4A1D]">Theory &amp; Trace Focus:</strong>{' '}
              This topic is tested on the CSE246 final via short pseudocode,
              hand-trace tables, and conceptual questions rather than writing C++
              from scratch. Continue to Step 4 below!
            </div>
          )}

          {/* Step 3 -> Step 4 CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D97742] bg-[#FDE8D7]/70 px-5 py-4">
            <div>
              <div className="text-sm font-bold text-[#9A3412]">
                Now practice the paper trace &amp; final questions!
              </div>
              <p className="text-xs text-[#5C4938]">
                Step 4 shows how to draw the dry-run table and solve past-exam Q&amp;As.
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToTab('exam')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#B45309] bg-[#B45309] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
            >
              <span>Go to Step 4: Exam Dry Run &amp; Q&amp;As</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* ===================================================================== */}
      {/* STEP 4: EXAM DRY RUN & Q&As (WARM TERRACOTTA / AMBER-BROWN)           */}
      {/* ===================================================================== */}
      {activeTab === 'exam' ? (
        <div role="tabpanel" className="space-y-6">
          {/* Exam Hand-Trace Dry Run Card */}
          <section className="overflow-hidden rounded-xl border border-[#D97742]/70 bg-[#FFFFFF]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D97742]/40 bg-[#FDE8D7] px-5 py-3">
              <h2 className="text-base font-bold text-[#9A3412]">
                Exam Hand-Trace Dry Run — {studyData.dryRun.title}
              </h2>
              <span className="rounded border border-[#D97742]/50 bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#B45309]">
                Draw This on Paper
              </span>
            </div>

            <div className="p-5">
              <p className="text-sm text-[#5C4938]">
                {studyData.dryRun.inputDescription}
              </p>

              <div className="mt-4 overflow-x-auto rounded-lg border border-[#E6D9C3]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F59E0B]/40 bg-amber-50">
                      {studyData.dryRun.columns.map((col, idx) => (
                        <th
                          key={idx}
                          className="px-3 py-2.5 font-mono font-bold text-[#92400E]"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6D9C3]">
                    {studyData.dryRun.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={
                          rIdx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FBF7F0]'
                        }
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`whitespace-nowrap px-3 py-2 font-mono text-[#261C14] ${
                              cIdx === row.length - 1 ? 'font-semibold' : ''
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 rounded-lg border border-[#16A34A]/45 bg-[#DCFCE7]/80 px-3.5 py-2.5 text-xs text-[#166534]">
                <span className="font-bold">Final Dry-Run Answer: </span>
                <strong className="font-semibold">
                  {studyData.dryRun.conclusion}
                </strong>
              </div>
            </div>
          </section>

          {/* Sample Exam Questions & Answers */}
          <section className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-[#D97742]/50 bg-[#FDE8D7]/60 px-4 py-2.5">
              <h2 className="text-base font-bold text-[#9A3412]">
                Sample Final Exam Questions &amp; Answers
              </h2>
              <span className="font-mono text-xs font-semibold text-[#B45309]">
                {studyData.examQuestions.length} Questions
              </span>
            </div>

            {studyData.examQuestions.map((q, index) => {
              const isOpen = Boolean(openQuestionIds[q.id]);
              const showHint = Boolean(revealedHints[q.id]);
              const showSolution = Boolean(revealedSolutions[q.id]);
              const diffStyle = DIFFICULTY_STYLES[q.difficulty];

              return (
                <article
                  key={q.id}
                  className="overflow-hidden rounded-xl border border-[#E6D9C3] bg-[#FFFFFF]"
                >
                  <button
                    type="button"
                    onClick={() => toggleQuestion(q.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left hover:bg-[#FBF7F0]"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-[#D97742]/50 bg-[#FDE8D7] px-2 py-0.5 font-mono text-xs font-bold text-[#B45309]">
                          Q{index + 1}
                        </span>
                        <span
                          className="rounded border px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: diffStyle.bg,
                            borderColor: diffStyle.border,
                            color: diffStyle.text,
                          }}
                        >
                          {diffStyle.label}
                        </span>
                        {q.marks ? (
                          <span className="rounded border border-[#E6D9C3] bg-[#FAF3EA] px-2 py-0.5 font-mono text-[11px] font-medium text-[#5C4938]">
                            {q.marks}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-sm font-semibold leading-relaxed text-[#261C14]">
                        {q.question}
                      </h3>
                    </div>

                    <span className="mt-1 shrink-0 text-[#5C4938]">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {isOpen ? (
                    <div className="border-t border-[#E6D9C3] bg-[#FAF3EA] px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => toggleHint(q.id)}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            showHint
                              ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
                              : 'border-[#F59E0B]/60 bg-[#FFFFFF] text-[#92400E] hover:bg-[#FEF3C7]/45'
                          }`}
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleSolution(q.id)}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            showSolution
                              ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                              : 'border-[#B45309] bg-[#B45309] text-[#FFFFFF] hover:bg-[#92400E]'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            {showSolution
                              ? 'Hide Full Answer'
                              : 'Show Full Answer'}
                          </span>
                        </button>
                      </div>

                      {showHint ? (
                        <div className="mt-3 rounded-md border border-[#F59E0B]/60 bg-[#FEF3C7] px-3.5 py-2.5 text-xs leading-relaxed text-[#92400E]">
                          <span className="font-bold">Hint: </span>
                          {q.hint}
                        </div>
                      ) : null}

                      {showSolution ? (
                        <div className="mt-3 space-y-3 rounded-md border border-[#E6D9C3] bg-[#FFFFFF] p-4">
                          <div className="font-mono text-[11px] font-bold uppercase tracking-wide text-[#8B5A2B]">
                            Full Step-by-Step Solution
                          </div>
                          <ol className="space-y-2">
                            {q.solutionSteps.map((step, sIdx) => (
                              <li
                                key={sIdx}
                                className="flex items-start gap-2.5 text-xs leading-relaxed text-[#261C14]"
                              >
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#C49A6C] bg-[#F4E7D8] font-mono text-[10px] font-bold text-[#7C4A1D]">
                                  {sIdx + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                          <div className="rounded border border-[#16A34A]/40 bg-[#DCFCE7]/80 px-3 py-2 font-mono text-xs font-semibold text-[#166534]">
                            Final Answer: {q.finalAnswer}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </section>
        </div>
      ) : null}

      {/* Sequential Previous / Next Topic Footer Navigation */}
      {prevTopic || nextTopic ? (
        <nav
          aria-label="Sequential topic navigation"
          className="grid grid-cols-1 gap-3 border-t border-[#E6D9C3] pt-5 sm:grid-cols-2"
        >
          <div>
            {prevTopic ? (
              <Link
                href={prevTopic.route}
                className="group flex items-center gap-3 rounded-xl border border-[#E6D9C3] bg-[#FFFFFF] p-4 transition-colors hover:border-[#C49A6C] hover:bg-[#FAF3EA]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#5C4938] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#261C14]" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#5C4938]">
                    Previous Topic
                  </div>
                  <div className="truncate text-sm font-semibold text-[#261C14]">
                    {prevTopic.title}
                  </div>
                </div>
              </Link>
            ) : null}
          </div>

          <div>
            {nextTopic ? (
              <Link
                href={nextTopic.route}
                className="group flex items-center justify-end gap-3 rounded-xl border border-[#E6D9C3] bg-[#FFFFFF] p-4 text-right transition-colors hover:border-[#FB923C] hover:bg-[#FFEDD5]/45"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-[#5C4938]">
                    <span>Next Topic</span>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: getModuleTheme(nextTopic.moduleId)
                          .dotColor,
                      }}
                    />
                  </div>
                  <div className="truncate text-sm font-semibold text-[#261C14]">
                    {nextTopic.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#EA580C] transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
