export type ExamBadgeType =
  | 'Code + Simulation'
  | 'Theory + Simulation'
  | 'Theory + Interactive'
  | 'Exam Prep';

export type ModuleCategoryId =
  | 'module-1'
  | 'module-2'
  | 'module-3'
  | 'module-4'
  | 'exam-prep';

export interface SyllabusTopic {
  id: string;
  title: string;
  route: string;
  moduleId: ModuleCategoryId;
  lectureTag: string;
  examBadge: ExamBadgeType;
  isCodeTopic: boolean;
  isExamPrep?: boolean;
  summary: string;
  complexityHint: string;
}

export interface SyllabusModule {
  id: ModuleCategoryId;
  title: string;
  shortTitle: string;
  lectureRange: string;
  description: string;
  topics: SyllabusTopic[];
}
