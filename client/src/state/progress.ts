import type {
  CurriculumOverview,
  LevelMeta,
  QuizResult,
  ReferenceEntry,
} from '../../../shared/types.ts';

export const PROGRESS_STORAGE_KEY = 'pw_training_progress_v1';

export interface LessonProgressEntry {
  completed: boolean;
  completedWithSolution: boolean;
  codeDraft?: string;
  cliArgsDraft?: string;
}

export interface QuizScoreEntry {
  bestScore: number;
  total: number;
  passed: boolean;
}

export interface TrainingProgress {
  lastLessonId: string | null;
  maxVisitedLessonOrder: number;
  lessons: Record<string, LessonProgressEntry>;
  quizScores: Record<number, QuizScoreEntry>;
}

export function createEmptyProgress(): TrainingProgress {
  return {
    lastLessonId: null,
    maxVisitedLessonOrder: -1,
    lessons: {},
    quizScores: {},
  };
}

export function loadProgress(): TrainingProgress {
  if (typeof window === 'undefined') {
    return createEmptyProgress();
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<TrainingProgress>;
    return {
      lastLessonId: typeof parsed.lastLessonId === 'string' ? parsed.lastLessonId : null,
      maxVisitedLessonOrder:
        typeof parsed.maxVisitedLessonOrder === 'number' && Number.isFinite(parsed.maxVisitedLessonOrder)
          ? parsed.maxVisitedLessonOrder
          : -1,
      lessons: parsed.lessons && typeof parsed.lessons === 'object' ? parsed.lessons : {},
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: TrainingProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function buildLessonOrderMap(levels: LevelMeta[]): Map<string, number> {
  const map = new Map<string, number>();
  let idx = 0;
  for (const level of levels) {
    for (const lesson of level.plannedLessonTitles) {
      map.set(lesson.id, idx);
      idx += 1;
    }
  }
  return map;
}

export function recordLessonVisit(
  progress: TrainingProgress,
  lessonId: string,
  lessonOrderIndex: number
): TrainingProgress {
  const nextMaxOrder = Math.max(progress.maxVisitedLessonOrder, lessonOrderIndex);
  if (progress.lastLessonId === lessonId && progress.maxVisitedLessonOrder === nextMaxOrder) {
    return progress;
  }
  return {
    ...progress,
    lastLessonId: lessonId,
    maxVisitedLessonOrder: nextMaxOrder,
  };
}

export function saveCodeDraft(
  progress: TrainingProgress,
  lessonId: string,
  codeDraft: string,
  cliArgsDraft?: string
): TrainingProgress {
  const existing = progress.lessons[lessonId] ?? {
    completed: false,
    completedWithSolution: false,
  };
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        ...existing,
        codeDraft,
        ...(cliArgsDraft !== undefined ? { cliArgsDraft } : {}),
      },
    },
  };
}

export function clearCodeDraft(progress: TrainingProgress, lessonId: string): TrainingProgress {
  const existing = progress.lessons[lessonId];
  if (!existing) return progress;
  const updated: LessonProgressEntry = {
    completed: existing.completed,
    completedWithSolution: existing.completedWithSolution,
  };
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: updated,
    },
  };
}

/**
 * Marks a lesson passed after an automatic check succeeds.
 * Preserves completedWithSolution if the learner had already opened the solution earlier
 * so solution-assisted completion stays transparently flagged.
 */
export function markLessonPassed(progress: TrainingProgress, lessonId: string): TrainingProgress {
  const existing = progress.lessons[lessonId];
  const hadUsedSolution = existing?.completedWithSolution ?? false;
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        ...existing,
        completed: true,
        completedWithSolution: hadUsedSolution,
      },
    },
  };
}

/**
 * Per the lesson plan: viewing a solution still marks the lesson complete,
 * flagged as "completed with solution". If the learner already passed independently,
 * keep their independent completion intact.
 */
export function markSolutionViewed(progress: TrainingProgress, lessonId: string): TrainingProgress {
  const existing = progress.lessons[lessonId];
  if (existing?.completed && !existing.completedWithSolution) {
    return progress;
  }
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        ...existing,
        completed: true,
        completedWithSolution: true,
      },
    },
  };
}

export function recordQuizResult(progress: TrainingProgress, result: QuizResult): TrainingProgress {
  const existing = progress.quizScores[result.level];
  const bestScore = existing ? Math.max(existing.bestScore, result.score) : result.score;
  const passed = Boolean(existing?.passed || result.passed);
  return {
    ...progress,
    quizScores: {
      ...progress.quizScores,
      [result.level]: {
        bestScore,
        total: result.total,
        passed,
      },
    },
  };
}

export function getMvpLessonIds(curriculum: CurriculumOverview): string[] {
  const ids: string[] = [];
  for (const level of curriculum.levels) {
    if (!level.availableInMvp) continue;
    for (const item of level.plannedLessonTitles) {
      ids.push(item.id);
    }
  }
  return ids;
}

export function getOrderedAvailableLessonIds(curriculum: CurriculumOverview): string[] {
  const availableSet = new Set(curriculum.availableLessonIds);
  const ordered: string[] = [];
  for (const level of curriculum.levels) {
    for (const item of level.plannedLessonTitles) {
      if (availableSet.has(item.id)) {
        ordered.push(item.id);
      }
    }
  }
  return ordered;
}

export function getCompletedMvpCount(
  progress: TrainingProgress,
  curriculum: CurriculumOverview
): { completed: number; total: number } {
  const mvpIds = getMvpLessonIds(curriculum);
  let completed = 0;
  for (const id of mvpIds) {
    if (progress.lessons[id]?.completed) {
      completed += 1;
    }
  }
  return { completed, total: mvpIds.length };
}

export function getLevelCompletionStats(
  progress: TrainingProgress,
  level: LevelMeta
): { completed: number; total: number; allLessonsComplete: boolean; quizPassed: boolean } {
  let completed = 0;
  for (const item of level.plannedLessonTitles) {
    if (progress.lessons[item.id]?.completed) {
      completed += 1;
    }
  }
  const total = level.plannedLessonTitles.length;
  const quizPassed = Boolean(progress.quizScores[level.level]?.passed);
  return {
    completed,
    total,
    allLessonsComplete: total > 0 && completed >= total,
    quizPassed,
  };
}

export function getResumeTargetLessonId(
  progress: TrainingProgress,
  curriculum: CurriculumOverview
): string | null {
  const orderedAvailable = getOrderedAvailableLessonIds(curriculum);
  if (orderedAvailable.length === 0) return null;

  const availableSet = new Set(orderedAvailable);
  if (
    progress.lastLessonId &&
    availableSet.has(progress.lastLessonId) &&
    !progress.lessons[progress.lastLessonId]?.completed
  ) {
    return progress.lastLessonId;
  }

  const nextIncomplete = orderedAvailable.find((id) => !progress.lessons[id]?.completed);
  if (nextIncomplete) return nextIncomplete;

  if (progress.lastLessonId && availableSet.has(progress.lastLessonId)) {
    return progress.lastLessonId;
  }

  return orderedAvailable[0];
}

export function isReferenceEntryUnlocked(
  entry: ReferenceEntry,
  progress: TrainingProgress,
  orderMap: Map<string, number>,
  currentLessonId: string | null
): boolean {
  if (progress.lessons[entry.lessonId]?.completed) {
    return true;
  }
  const entryOrder = orderMap.get(entry.lessonId);
  if (entryOrder === undefined) return false;
  const currentOrder = currentLessonId ? (orderMap.get(currentLessonId) ?? -1) : -1;
  const highestMetOrder = Math.max(progress.maxVisitedLessonOrder, currentOrder);
  return entryOrder <= highestMetOrder;
}
