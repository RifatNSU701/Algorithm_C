'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { ALL_SYLLABUS_TOPICS, MUST_CODE_TOPICS } from '@/data/syllabus';

const STORAGE_KEY = 'cse246_studied_topics_v1';

interface StudyProgressContextValue {
  studiedIds: Set<string>;
  hasHydrated: boolean;
  isStudied: (topicId: string) => boolean;
  toggleStudied: (topicId: string) => void;
  setTopicStudied: (topicId: string, studied: boolean) => void;
  resetProgress: () => void;
  studiedCount: number;
  totalCount: number;
  codeStudiedCount: number;
  codeTotalCount: number;
  progressPercent: number;
}

const StudyProgressContext = createContext<StudyProgressContextValue | null>(
  null
);

const VALID_IDS = new Set(ALL_SYLLABUS_TOPICS.map((t) => t.id));
const CODE_IDS = new Set(MUST_CODE_TOPICS.map((t) => t.id));
const EMPTY_LIST: string[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedParsed: string[] = EMPTY_LIST;

function parseStoredIds(raw: string | null): string[] {
  if (!raw) return EMPTY_LIST;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_LIST;
    return Array.from(
      new Set(
        parsed.filter(
          (id): id is string => typeof id === 'string' && VALID_IDS.has(id)
        )
      )
    );
  } catch {
    return EMPTY_LIST;
  }
}

function getStudiedSnapshot(): string[] {
  if (typeof window === 'undefined') return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parseStoredIds(raw);
    }
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

function getServerStudiedSnapshot(): string[] {
  return EMPTY_LIST;
}

function subscribeToStudied(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function writeStudiedIds(nextIds: string[]) {
  const serialized = JSON.stringify(nextIds);
  cachedRaw = serialized;
  cachedParsed = nextIds;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage write errors in restricted environments
  }
  listeners.forEach((listener) => listener());
}

const subscribeNoop = () => () => {};

export function StudyProgressProvider({ children }: { children: ReactNode }) {
  const studiedList = useSyncExternalStore(
    subscribeToStudied,
    getStudiedSnapshot,
    getServerStudiedSnapshot
  );

  const hasHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const toggleStudied = useCallback((topicId: string) => {
    if (!VALID_IDS.has(topicId)) return;
    const current = getStudiedSnapshot();
    const exists = current.includes(topicId);
    const next = exists
      ? current.filter((id) => id !== topicId)
      : [...current, topicId];
    writeStudiedIds(next);
  }, []);

  const setTopicStudied = useCallback((topicId: string, studied: boolean) => {
    if (!VALID_IDS.has(topicId)) return;
    const current = getStudiedSnapshot();
    const exists = current.includes(topicId);
    if (studied && exists) return;
    if (!studied && !exists) return;
    const next = studied
      ? [...current, topicId]
      : current.filter((id) => id !== topicId);
    writeStudiedIds(next);
  }, []);

  const resetProgress = useCallback(() => {
    writeStudiedIds([]);
  }, []);

  const value = useMemo<StudyProgressContextValue>(() => {
    const studiedIds = new Set(studiedList);
    const totalCount = ALL_SYLLABUS_TOPICS.length;
    const studiedCount = studiedList.length;
    const codeTotalCount = MUST_CODE_TOPICS.length;
    const codeStudiedCount = studiedList.filter((id) =>
      CODE_IDS.has(id)
    ).length;
    const progressPercent =
      totalCount > 0 ? Math.round((studiedCount / totalCount) * 100) : 0;

    return {
      studiedIds,
      hasHydrated,
      isStudied: (topicId: string) => studiedIds.has(topicId),
      toggleStudied,
      setTopicStudied,
      resetProgress,
      studiedCount,
      totalCount,
      codeStudiedCount,
      codeTotalCount,
      progressPercent,
    };
  }, [hasHydrated, resetProgress, setTopicStudied, studiedList, toggleStudied]);

  return (
    <StudyProgressContext.Provider value={value}>
      {children}
    </StudyProgressContext.Provider>
  );
}

export function useStudyProgress(): StudyProgressContextValue {
  const ctx = useContext(StudyProgressContext);
  if (!ctx) {
    throw new Error(
      'useStudyProgress must be used within StudyProgressProvider'
    );
  }
  return ctx;
}
