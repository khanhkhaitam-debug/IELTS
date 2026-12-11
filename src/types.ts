export type SkillId = 'writing' | 'reading' | 'listening' | 'speaking';
export type WritingTaskType = 'task1' | 'task2';
export type ChartType = 'none' | 'bar' | 'line' | 'pie' | 'table';
export type SessionStatus = 'in_progress' | 'completed';
export type MasteryStatus = 'needs_review' | 'mastered';

export type ReadingBandTier = '5.0 - 5.5' | '6.0 - 6.5' | '7.0 - 7.5' | '8.0 - 9.0';

export interface ReadingQuestion {
  id: number;
  type: 'tfng' | 'mcq';
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  explanationEn?: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  topic: string;
  band: ReadingBandTier;
  wordCount: number;
  paragraphs: string[];
  questions: ReadingQuestion[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoUrl?: string;
  xp: number;
  level: number;
  completedCount: number;
  targetBand: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WritingSession {
  id: string;
  userId: string;
  taskType: WritingTaskType;
  topicCategory: string;
  promptTitle: string;
  promptText: string;
  chartType: ChartType;
  chartTitle?: string;
  chartUnit?: string;
  chartLabels?: string[];
  chartSeriesAName?: string;
  chartSeriesAValues?: number[];
  chartSeriesBName?: string;
  chartSeriesBValues?: number[];
  outline: string[];
  vietnameseDraft?: string;
  enhancedVietnamese?: string;
  enhancementExplanation?: string;
  estimatedBandBefore?: number;
  estimatedBandAfter?: number;
  sentencesVi?: string[];
  translationsEn?: string[];
  feedbackSummary?: string;
  currentStep: number;
  status: SessionStatus;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface StepEvaluation {
  index: number;
  vietnameseSource: string;
  userAttempt: string;
  isAccurate: boolean;
  correctedEnglish: string;
  feedbackVi: string;
  hasMistake: boolean;
  errorCategory: string;
  subTopic: string;
}

export interface EvaluateTranslationsResponse {
  sentenceEvaluations: StepEvaluation[];
  estimatedLexicalBand: number;
  estimatedGrammarBand: number;
  overallBand: number;
  overallSummaryVi: string;
}

export interface EnhanceVietnameseResponse {
  estimatedBandBefore: number;
  estimatedBandAfter: number;
  enhancedVietnamese: string;
  enhancementExplanation: string;
  sentencesVi: string[];
}

export interface GeneratePromptResponse {
  topicCategory: string;
  promptTitle: string;
  promptText: string;
  chartType: ChartType;
  chartTitle: string;
  chartUnit: string;
  chartLabels: string[];
  chartSeriesAName: string;
  chartSeriesAValues: number[];
  chartSeriesBName: string;
  chartSeriesBValues: number[];
  outline: string[];
}

export interface MistakeItem {
  id: string;
  userId: string;
  sessionId: string;
  taskType: WritingTaskType;
  category: string;
  subTopic: string;
  vietnameseSource: string;
  userAttempt: string;
  correctedEnglish: string;
  explanationVi: string;
  occurrenceCount: number;
  masteryStatus: MasteryStatus;
  updatedAtMs?: number;
}
