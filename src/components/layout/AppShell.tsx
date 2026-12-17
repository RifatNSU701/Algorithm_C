'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  FileSpreadsheet,
  GraduationCap,
  Home,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from 'lucide-react';
import {
  ALL_SYLLABUS_TOPICS,
  SYLLABUS_MODULES,
  getModuleById,
  getTopicByRoute,
} from '@/data/syllabus';
import { getModuleTheme } from '@/lib/moduleTheme';
import { useStudyProgress } from '@/components/providers/StudyProgressProvider';
import type { ModuleCategoryId } from '@/types/syllabus';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    hasHydrated,
    isStudied,
    toggleStudied,
    studiedCount,
    totalCount,
    codeStudiedCount,
    codeTotalCount,
    progressPercent,
  } = useStudyProgress();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedModules, setCollapsedModules] = useState<
    Record<ModuleCategoryId, boolean>
  >({
    'module-1': false,
    'module-2': false,
    'module-3': false,
    'module-4': false,
    'exam-prep': false,
  });

  const activeTopic = useMemo(() => getTopicByRoute(pathname), [pathname]);
  const activeModule = useMemo(
    () => (activeTopic ? getModuleById(activeTopic.moduleId) : undefined),
    [activeTopic]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    if (!normalizedQuery) return SYLLABUS_MODULES;
    return SYLLABUS_MODULES.map((mod) => ({
      ...mod,
      topics: mod.topics.filter(
        (topic) =>
          topic.title.toLowerCase().includes(normalizedQuery) ||
          topic.lectureTag.toLowerCase().includes(normalizedQuery) ||
          topic.examBadge.toLowerCase().includes(normalizedQuery) ||
          topic.summary.toLowerCase().includes(normalizedQuery)
      ),
    })).filter((mod) => mod.topics.length > 0);
  }, [normalizedQuery]);

  const toggleModule = (moduleId: ModuleCategoryId) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-[#FAF3EA] text-[#261C14]">
      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E6D9C3] bg-[#FEF3C7]/75 px-4">
        <Link
          href="/"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 text-[#261C14] hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F59E0B] bg-[#FFFFFF]">
            <GraduationCap className="h-4 w-4 text-[#C88A04]" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-[#261C14]">
              CSE246 AlgoStudio
            </div>
            <div className="text-[11px] font-semibold text-[#92400E]">
              Dec 19 Final · Step-by-Step
            </div>
          </div>
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded p-1 text-[#6B5B4E] hover:bg-[#E7DEC8]/60 hover:text-[#29211B]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Study Progress Summary */}
      <div className="border-b border-[#E7DEC8] p-3">
        <div className="rounded-lg border border-[#E7DEC8] bg-[#FFFFFF] p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#29211B]">
              Topics Completed
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#9A5B25]">
              {hasHydrated ? studiedCount : 0} / {totalCount}
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[#EFE6D5]"
            role="progressbar"
            aria-valuenow={hasHydrated ? progressPercent : 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Topics completed progress"
          >
            <div
              className="h-full bg-[#EA580C] transition-all duration-200"
              style={{ width: `${hasHydrated ? progressPercent : 0}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-[#6B5B4E]">
            <span>Must-Code C++</span>
            <span className="font-mono font-semibold tabular-nums text-[#29211B]">
              {hasHydrated ? codeStudiedCount : 0} / {codeTotalCount}
            </span>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5B4E]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a topic (e.g. Dijkstra, KMP)..."
            aria-label="Filter syllabus topics"
            className="w-full rounded-md border border-[#E7DEC8] bg-[#FFFFFF] py-1.5 pl-8 pr-7 text-xs text-[#29211B] placeholder:text-[#8A7968] focus:border-[#D97706] focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6B5B4E] hover:text-[#29211B]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Dashboard Home Link */}
      <div className="px-2.5 pt-2.5">
        <Link
          href="/"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
            pathname === '/'
              ? 'border-[#E7DEC8] border-l-4 border-l-[#EA580C] bg-[#FFEDD5]/55 font-semibold text-[#29211B]'
              : 'border-transparent text-[#57483D] hover:bg-[#EFE6D5]/70 hover:text-[#29211B]'
          }`}
        >
          <Home className="h-4 w-4 shrink-0 text-[#EA580C]" />
          <span>Study Guide Home</span>
        </Link>
      </div>

      {/* Module Tree */}
      <nav
        aria-label="CSE246 Syllabus Navigation"
        className="flex-1 overflow-y-auto px-2.5 py-2.5"
      >
        {filteredModules.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#E7DEC8] bg-[#FFFFFF] p-4 text-center text-xs text-[#6B5B4E]">
            No topics match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredModules.map((mod) => {
              const theme = getModuleTheme(mod.id);
              const isCollapsed =
                !normalizedQuery && collapsedModules[mod.id] === true;
              const modDoneCount = mod.topics.filter((t) =>
                hasHydrated ? isStudied(t.id) : false
              ).length;

              return (
                <div key={mod.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    aria-expanded={!isCollapsed}
                    style={{
                      backgroundColor: theme.headerTint,
                      borderColor: theme.border,
                    }}
                    className="flex w-full items-center justify-between rounded-md border px-2.5 py-1.5 text-left transition-opacity hover:opacity-90"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[#29211B]">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: theme.dotColor }}
                      />
                      <span className="truncate">{mod.shortTitle}</span>
                    </span>
                    <span className="ml-1.5 flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold tabular-nums text-[#57483D]">
                      <span>
                        {modDoneCount}/{mod.topics.length}
                      </span>
                      {isCollapsed ? (
                        <ChevronRight className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>

                  {!isCollapsed ? (
                    <ul className="space-y-1.5 pl-1 pt-0.5">
                      {mod.topics.map((topic) => {
                        const isActive = pathname === topic.route;
                        const checked = hasHydrated ? isStudied(topic.id) : false;

                        return (
                          <li
                            key={topic.id}
                            style={
                              isActive
                                ? {
                                    borderLeftColor: theme.accent,
                                    borderColor: theme.border,
                                    backgroundColor: theme.headerTint,
                                  }
                                : undefined
                            }
                            className={`group flex items-start gap-2.5 rounded-md border px-2.5 py-2 transition-colors ${
                              isActive
                                ? 'border-l-4 text-[#261C14]'
                                : 'border-transparent text-[#5C4938] hover:bg-[#EFE4D4]/75'
                            }`}
                          >
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              aria-label={`Mark ${topic.title} as studied`}
                              onClick={() => toggleStudied(topic.id)}
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                checked
                                  ? 'border-[#16A34A] bg-[#16A34A] text-[#FFFFFF]'
                                  : 'border-[#C49A6C] bg-[#FFFFFF] text-transparent hover:border-[#5C4938]'
                              }`}
                            >
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            </button>

                            <Link
                              href={topic.route}
                              onClick={() => isMobile && setMobileMenuOpen(false)}
                              className="min-w-0 flex-1"
                            >
                              <div className="flex items-start justify-between gap-1.5">
                                <span
                                  className={`text-sm leading-snug ${
                                    isActive
                                      ? 'font-bold text-[#261C14]'
                                      : 'font-medium text-[#261C14]'
                                  } ${checked ? 'text-[#166534]' : ''}`}
                                >
                                  {topic.title}
                                </span>
                                {topic.isCodeTopic ? (
                                  <span className="mt-0.5 shrink-0 rounded border border-[#FB923C] bg-[#FFEDD5] px-1.5 py-0.5 text-[10px] font-bold text-[#EA580C]">
                                    CODE
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C4938]">
                                <span>{topic.lectureTag}</span>
                                <span>·</span>
                                <span className="truncate">
                                  {topic.isCodeTopic
                                    ? 'Must-Code'
                                    : topic.isExamPrep
                                      ? 'Exam Hub'
                                      : 'Theory & Trace'}
                                </span>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-[#E7DEC8] bg-[#F5EFE6] px-3.5 py-2.5 text-xs text-[#6B5B4E]">
        <div className="flex items-center justify-between font-medium">
          <span>{ALL_SYLLABUS_TOPICS.length} Study Units</span>
          <span>C++ STL</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#FBF7F0] text-[#261C14]">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E6D9C3] transition-all duration-200 lg:block ${
          sidebarCollapsed ? 'w-0 overflow-hidden border-r-0' : 'w-80'
        }`}
      >
        <div className="sticky top-0 h-screen w-80">
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#261C14]/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] border-r border-[#E6D9C3]">
            {renderSidebarContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Academic Header Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-[#E6D9C3] bg-[#FBF7F0] px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open syllabus menu"
              className="rounded-md border border-[#E7DEC8] bg-[#FFFFFF] p-1.5 text-[#6B5B4E] hover:text-[#29211B] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={
                sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
              }
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden rounded-md border border-[#E7DEC8] bg-[#FFFFFF] p-1.5 text-[#6B5B4E] hover:text-[#29211B] lg:inline-flex"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            {/* Breadcrumbs */}
            <div className="flex min-w-0 items-center gap-1.5 text-sm text-[#6B5B4E]">
              <Link
                href="/"
                className="font-semibold text-[#29211B] hover:underline"
              >
                CSE246
              </Link>
              {activeModule ? (
                <>
                  <span>/</span>
                  <span className="hidden truncate sm:inline">
                    {activeModule.shortTitle}
                  </span>
                </>
              ) : null}
              {activeTopic ? (
                <>
                  <span className="hidden sm:inline">/</span>
                  <span className="truncate font-semibold text-[#29211B]">
                    {activeTopic.title}
                  </span>
                </>
              ) : (
                <>
                  <span>/</span>
                  <span className="font-semibold text-[#29211B]">
                    Study Guide Home
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeTopic ? (
              <button
                type="button"
                onClick={() => toggleStudied(activeTopic.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  hasHydrated && isStudied(activeTopic.id)
                    ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                    : 'border-[#E7DEC8] bg-[#FFFFFF] text-[#29211B] hover:bg-[#F7F3EB]'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {hasHydrated && isStudied(activeTopic.id)
                    ? 'Studied'
                    : 'Mark Studied'}
                </span>
              </button>
            ) : null}

            <Link
              href="/exam/code-drills"
              className="hidden items-center gap-1.5 rounded-md border border-[#FB923C] bg-[#FFEDD5] px-2.5 py-1.5 text-xs font-semibold text-[#9A3412] hover:bg-[#FED7AA] md:inline-flex"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>8 C++ Drills</span>
            </Link>
            <Link
              href="/exam/cheat-sheet"
              className="hidden items-center gap-1.5 rounded-md border border-[#C89B6E] bg-[#F5E9DC] px-2.5 py-1.5 text-xs font-semibold text-[#7C4A1D] hover:bg-[#EAD6C0] sm:inline-flex"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Cheat Sheet</span>
            </Link>
            <Link
              href="/"
              aria-label="Study Guide Home"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E7DEC8] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#29211B] hover:bg-[#F7F3EB] md:hidden"
            >
              <BookOpen className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
