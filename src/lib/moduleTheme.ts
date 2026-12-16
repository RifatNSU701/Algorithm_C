import type { ModuleCategoryId } from '@/types/syllabus';

export interface ModuleColorTheme {
  id: ModuleCategoryId;
  name: string;
  accent: string;
  headerTint: string;
  border: string;
  badgeText: string;
  dotColor: string;
}

export const MODULE_THEMES: Record<ModuleCategoryId, ModuleColorTheme> = {
  'module-1': {
    id: 'module-1',
    name: 'Golden Amber',
    accent: '#D97706',
    headerTint: '#FEF3C7',
    border: '#F59E0B',
    badgeText: '#92400E',
    dotColor: '#D97706',
  },
  'module-2': {
    id: 'module-2',
    name: 'Warm Orange',
    accent: '#EA580C',
    headerTint: '#FFEDD5',
    border: '#FB923C',
    badgeText: '#9A3412',
    dotColor: '#EA580C',
  },
  'module-3': {
    id: 'module-3',
    name: 'Light Brown / Caramel',
    accent: '#9A5B25',
    headerTint: '#F5E9DC',
    border: '#C89B6E',
    badgeText: '#7C4A1D',
    dotColor: '#9A5B25',
  },
  'module-4': {
    id: 'module-4',
    name: 'Warm Terracotta / Ochre',
    accent: '#B45309',
    headerTint: '#FDE8D7',
    border: '#D97742',
    badgeText: '#92400E',
    dotColor: '#B45309',
  },
  'exam-prep': {
    id: 'exam-prep',
    name: 'Rich Espresso & Gold',
    accent: '#78350F',
    headerTint: '#FEF0C7',
    border: '#D97706',
    badgeText: '#78350F',
    dotColor: '#78350F',
  },
};

export function getModuleTheme(moduleId: ModuleCategoryId): ModuleColorTheme {
  return MODULE_THEMES[moduleId] ?? MODULE_THEMES['module-1'];
}
