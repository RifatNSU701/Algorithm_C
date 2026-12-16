export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface ExamQuestion {
  id: string;
  difficulty: QuestionDifficulty;
  marks?: string;
  question: string;
  hint: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export interface ComplexitySummary {
  best?: string;
  average: string;
  worst: string;
  space: string;
  keyConstraint?: string;
  examRelevance?: string;
  notes: string;
}

export interface DryRunTable {
  title: string;
  inputDescription: string;
  columns: string[];
  rows: Array<Array<string | number>>;
  conclusion: string;
}

export interface TopicStudyData {
  intuition: {
    summary: string;
    keyIdea: string;
    stepsOverview: string[];
    pitfalls: string[];
  };
  complexity: ComplexitySummary;
  dryRun: DryRunTable;
  examQuestions: ExamQuestion[];
}
