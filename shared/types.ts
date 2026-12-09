export type ExerciseType =
  | 'edit-and-run'
  | 'fill-in-the-blank'
  | 'fix-the-broken-test'
  | 'predict-then-run'
  | 'build-from-scratch';

export type PracticePageId =
  | 'home'
  | 'login'
  | 'todo'
  | 'shop'
  | 'register'
  | 'delayed'
  | 'frames-popups'
  | 'files'
  | 'api-list';

export type RunnerMode = 'spec' | 'config' | 'spec-with-grep';

export interface PracticePageMeta {
  id: PracticePageId;
  title: string;
  path: string;
  description: string;
}

export interface WorkedExampleLine {
  code: string;
  explanation: string;
}

export interface WorkedExample {
  filename: string;
  code: string;
  lineNotes: WorkedExampleLine[];
}

export interface PredictOption {
  id: string;
  label: string;
}

export interface PredictChallenge {
  question: string;
  options: PredictOption[];
  correctOptionId: string;
  explanation: string;
}

export interface PublicPredictChallenge {
  question: string;
  options: PredictOption[];
}

export interface CodePatternCheck {
  id: string;
  kind: 'must-match' | 'must-not-match';
  pattern: string;
  flags?: string;
  minMatches?: number;
  failureMessage: string;
}

export interface LessonCheckSpec {
  exactPassedTests?: number;
  minPassedTests?: number;
  repeatEach?: number;
  codeChecks?: CodePatternCheck[];
  /** Hidden spec executed when runnerMode === 'config' */
  configVerificationSpec?: string;
  expectedConfigBaseUrlPattern?: string;
  expectedConfigTestDir?: string;
  successMessage: string;
  playwrightFailureHint?: string;
}

export interface Lesson {
  id: string;
  level: number;
  order: number;
  title: string;
  exerciseType: ExerciseType;
  estimatedMinutes: number;
  practicePage: PracticePageId;
  runnerMode: RunnerMode;
  filename: string;
  /** Plain English concept — MUST be 150 words or fewer, one idea only */
  concept: string;
  /** Predictable beginner pitfall — feeds the level's 5-question check */
  commonMistake: {
    title: string;
    detail: string;
  };
  workedExample: WorkedExample;
  exercisePrompt: string;
  starterCode: string;
  /** Optional CLI input bar for lessons like 0.4 (--grep) */
  cliInput?: {
    label: string;
    placeholder: string;
    defaultValue: string;
    commandPrefix: string;
  };
  predict?: PredictChallenge;
  hint: string;
  solution: string;
  whySolutionWorks: string;
  /** 2-3 crisp bullet points naming exactly what was learned */
  recap: string[];
  /** Server-only hidden assertion spec */
  checkSpec: LessonCheckSpec;
}

export type PublicLesson = Omit<Lesson, 'checkSpec' | 'predict'> & {
  predict?: PublicPredictChallenge;
};

export interface LessonSummary {
  id: string;
  level: number;
  order: number;
  title: string;
  exerciseType: ExerciseType;
  estimatedMinutes: number;
  practicePage: PracticePageId;
  available: boolean;
}

export interface LevelMeta {
  level: number;
  title: string;
  goal: string;
  outcome: string;
  totalLessons: number;
  availableInMvp: boolean;
  plannedLessonTitles: { id: string; title: string }[];
}

export interface CapstoneMeta {
  id: string;
  title: string;
  recommendedAfterLevel: number;
  summary: string;
  checklist: string[];
  availableInMvp: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
  sourceLessonId: string;
}

export interface LevelQuiz {
  level: number;
  title: string;
  passingScore: number;
  questions: QuizQuestion[];
}

export interface PublicQuizQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: { id: string; label: string }[];
  sourceLessonId: string;
}

export interface PublicLevelQuiz {
  level: number;
  title: string;
  passingScore: number;
  questions: PublicQuizQuestion[];
}

export interface QuizSubmission {
  answers: Record<string, string>;
}

export interface QuizResult {
  level: number;
  score: number;
  total: number;
  passed: boolean;
  details: {
    questionId: string;
    correct: boolean;
    selectedOptionId: string;
    correctOptionId: string;
    explanation: string;
    sourceLessonId: string;
  }[];
}

export interface RunRequest {
  lessonId: string;
  code: string;
  cliArgs?: string;
  selectedPredictionId?: string;
}

export interface CheckDetail {
  name: string;
  passed: boolean;
  message: string;
}

export interface RunResponse {
  passed: boolean;
  status: 'passed' | 'failed' | 'validation-error' | 'timeout' | 'error';
  summaryMessage: string;
  checks: CheckDetail[];
  consoleOutput: string;
  durationMs: number;
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
  predictionFeedback?: {
    correct: boolean;
    explanation: string;
  };
}

export type ReferenceCategory =
  | 'Locators'
  | 'Actions'
  | 'Assertions'
  | 'Test Structure'
  | 'Config & CLI';

export interface ReferenceEntry {
  id: string;
  category: ReferenceCategory;
  method: string;
  signature: string;
  summary: string;
  example: string;
  level: number;
  lessonId: string;
}

export interface CurriculumOverview {
  levels: LevelMeta[];
  capstones: CapstoneMeta[];
  practicePages: PracticePageMeta[];
  availableLessonIds: string[];
  availableQuizLevels: number[];
  referenceEntries: ReferenceEntry[];
}
