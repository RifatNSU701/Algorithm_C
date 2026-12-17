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

export interface KeyTermEntry {
  term: string;
  meaning: string;
}

export interface TheoryStepEntry {
  stepTitle: string;
  detail: string;
}

export interface WorkedDemoStep {
  step: string;
  action: string;
  stateAfter: string;
}

export interface WorkedDemoSection {
  title: string;
  inputSummary: string;
  steps: WorkedDemoStep[];
  finalAnswer: string;
}

export interface ZeroKnowledgeTheory {
  whatIsIt: string;
  realLifeAnalogy: string;
  keyTerms: KeyTermEntry[];
  howItWorksSteps: TheoryStepEntry[];
  workedDemo: WorkedDemoSection;
  whyItWorksAndRules: string[];
  whenToUseAndLimits: {
    bestFor: string;
    avoidWhen: string;
    timeComplexity: string;
    spaceComplexity: string;
    complexityInWords: string;
  };
}

export interface PseudocodeBlockExplanation {
  lines: string;
  title: string;
  explanation: string;
}

export interface CppBlockExplanation {
  lines: string;
  title: string;
  explanation: string;
  examTip?: string;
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

  theory?: ZeroKnowledgeTheory;
  shortPseudocode?: string[];
  pseudocodeExplained?: PseudocodeBlockExplanation[];
  cppCode?: string;
  cppCodeWithComments?: string;
  cppExplained?: CppBlockExplanation[];
}
