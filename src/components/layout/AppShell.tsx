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
  LayoutGrid,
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
    <div className="flex h-full flex-col bg-[#F3F2EE] text-[#18181B]">
      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E2E0D8] px-4">
        <Link
          href="/"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 text-[#18181B] hover:opacity-80"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded border border-[#E2E0D8] bg-[#FFFFFF]">
            <GraduationCap className="h-4 w-4 text-[#18181B]" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight">
              CSE246 AlgoStudio
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              Final Exam Workbench
            </div>
          </div>
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded p-1 text-[#57534E] hover:bg-[#E2E0D8]/60 hover:text-[#18181B]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Study Progress Summary */}
      <div className="border-b border-[#E2E0D8] p-3">
        <div className="rounded-md border border-[#E2E0D8] bg-[#FFFFFF] p-2.5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-[#18181B]">Syllabus Progress</span>
            <span className="font-mono text-[11px] font-medium tabular-nums text-[#57534E]">
              {hasHydrated ? studiedCount : 0} / {totalCount}
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E0D8]"
            role="progressbar"
            aria-valuenow={hasHydrated ? progressPercent : 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Syllabus completion progress"
          >
            <div
              className="h-full bg-[#16A34A] transition-all duration-200"
              style={{ width: `${hasHydrated ? progressPercent : 0}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#57534E]">
            <span>Must-Code C++</span>
            <span className="font-mono tabular-nums font-medium text-[#18181B]">
              {hasHydrated ? codeStudiedCount : 0} / {codeTotalCount}
            </span>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#57534E]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter syllabus topics..."
            aria-label="Filter syllabus topics"
            className="w-full rounded-md border border-[#E2E0D8] bg-[#FFFFFF] py-1.5 pl-8 pr-7 text-xs text-[#18181B] placeholder:text-[#78716C] focus:border-[#475569] focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#57534E] hover:text-[#18181B]"
            >
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Dashboard Home Link */}
      <div className="px-2.5 pt-2.5">
        <Link
          href="/"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            pathname === '/'
              ? 'border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B]'
              : 'border-transparent text-[#57534E] hover:bg-[#E2E0D8]/50 hover:text-[#18181B]'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
          <span>Course Dashboard</span>
        </Link>
      </div>

      {/* Module Tree */}
      <nav
        aria-label="CSE246 Syllabus Navigation"
        className="flex-1 overflow-y-auto px-2.5 py-2"
      >
        {filteredModules.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#E2E0D8] bg-[#FFFFFF] p-4 text-center text-xs text-[#57534E]">
            No topics match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredModules.map((mod) => {
              const isCollapsed =
                !normalizedQuery && collapsedModules[mod.id] === true;
              const modDoneCount = mod.topics.filter((t) =>
                hasHydrated ? isStudied(t.id) : false
              ).length;

              return (
                <div key={mod.id}>
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    aria-expanded={!isCollapsed}
                    className="flex w-full items-center justify-between rounded px-1.5 py-1 text-left hover:bg-[#E2E0D8]/40"
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#44403C]">
                      {isCollapsed ? (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#57534E]" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#57534E]" />
                      )}
                      <span className="truncate">{mod.shortTitle}</span>
                    </span>
                    <span className="ml-1 shrink-0 font-mono text-[10px] tabular-nums text-[#57534E]">
                      {modDoneCount}/{mod.topics.length}
                    </span>
                  </button>

                  {!isCollapsed ? (
                    <ul className="mt-1 space-y-1">
                      {mod.topics.map((topic) => {
                        const isActive = pathname === topic.route;
                        const checked = hasHydrated ? isStudied(topic.id) : false;

                        return (
                          <li
                            key={topic.id}
                            className={`group flex items-start gap-2 rounded-md border px-2 py-1.5 transition-colors ${
                              isActive
                                ? 'border-[#D6D3C9] bg-[#FFFFFF] text-[#18181B]'
                                : 'border-transparent text-[#44403C] hover:bg-[#EAE8E1]/80'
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
                                  : 'border-[#CBD5E1] bg-[#FFFFFF] text-transparent hover:border-[#475569]'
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
                                  className={`text-xs leading-snug ${
                                    isActive ? 'font-semibold' : 'font-medium'
                                  } ${checked ? 'text-[#166534]' : 'text-[#18181B]'}`}
                                >
                                  {topic.title}
                                </span>
                                {topic.isCodeTopic ? (
                                  <span className="mt-0.5 shrink-0 rounded border border-[#D97706]/40 bg-[#FEF3C7] px-1 py-0.2 font-mono text-[9px] font-semibold tracking-wide text-[#92400E]">
                                    CODE
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-[#78716C]">
                                <span>{topic.lectureTag}</span>
                                <span>·</span>
                                <span className="truncate">
                                  {topic.examBadge}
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
      <div className="border-t border-[#E2E0D8] px-3 py-2 text-[11px] text-[#57534E]">
        <div className="flex items-center justify-between font-mono">
          <span>{ALL_SYLLABUS_TOPICS.length} syllabus units</span>
          <span>C++ STL</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#FAF9F6] text-[#18181B]">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E2E0D8] transition-all duration-200 lg:block ${
          sidebarCollapsed ? 'w-0 overflow-hidden border-r-0' : 'w-72'
        }`}
      >
        <div className="sticky top-0 h-screen w-72">
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#18181B]/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#E2E0D8]">
            {renderSidebarContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Academic Header Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-[#E2E0D8] bg-[#FAF9F6] px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open syllabus menu"
              className="rounded-md border border-[#E2E0D8] bg-[#FFFFFF] p-1.5 text-[#57534E] hover:text-[#18181B] lg:hidden"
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
              className="hidden rounded-md border border-[#E2E0D8] bg-[#FFFFFF] p-1.5 text-[#57534E] hover:text-[#18181B] lg:inline-flex"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            {/* Breadcrumbs */}
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-[#57534E]">
              <Link
                href="/"
                className="font-medium text-[#18181B] hover:underline"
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
                  <span className="truncate font-medium text-[#18181B]">
                    {activeTopic.title}
                  </span>
                </>
              ) : (
                <>
                  <span>/</span>
                  <span className="font-medium text-[#18181B]">Dashboard</span>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeTopic ? (
              <button
                type="button"
                onClick={() => toggleStudied(activeTopic.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  hasHydrated && isStudied(activeTopic.id)
                    ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                    : 'border-[#E2E0D8] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F3F2EE]'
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
              className="hidden items-center gap-1.5 rounded-md border border-[#E2E0D8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-[#F3F2EE] md:inline-flex"
            >
              <Code2 className="h-3.5 w-3.5 text-[#D97706]" />
              <span>8 C++ Drills</span>
            </Link>
            <Link
              href="/exam/cheat-sheet"
              className="hidden items-center gap-1.5 rounded-md border border-[#E2E0D8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-[#F3F2EE] sm:inline-flex"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Cheat Sheet</span>
            </Link>
            <Link
              href="/"
              aria-label="Course Syllabus"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E0D8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-[#F3F2EE] md:hidden"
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
