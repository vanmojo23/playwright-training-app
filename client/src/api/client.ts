import type {
  CurriculumOverview,
  PublicLesson,
  PublicLevelQuiz,
  QuizResult,
  QuizSubmission,
  RunRequest,
  RunResponse,
} from '../../../shared/types.ts';

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!response.ok) {
        throw new Error(`Request failed (${response.status}): ${text.slice(0, 180)}`);
      }
      throw new Error('Unexpected non-JSON response from server.');
    }
  }

  if (!response.ok) {
    const errObj = data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
    const msg =
      (typeof errObj?.error === 'string' && errObj.error) ||
      (typeof errObj?.message === 'string' && errObj.message) ||
      `Request failed with status ${response.status}`;
    throw new Error(msg);
  }

  return data as T;
}

export async function fetchCurriculum(): Promise<CurriculumOverview> {
  const res = await fetch('/api/curriculum', {
    headers: { Accept: 'application/json' },
  });
  return parseJsonOrThrow<CurriculumOverview>(res);
}

export async function fetchLesson(lessonId: string): Promise<PublicLesson> {
  const res = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}`, {
    headers: { Accept: 'application/json' },
  });
  return parseJsonOrThrow<PublicLesson>(res);
}

export async function fetchQuiz(level: number): Promise<PublicLevelQuiz> {
  const res = await fetch(`/api/quizzes/${encodeURIComponent(String(level))}`, {
    headers: { Accept: 'application/json' },
  });
  return parseJsonOrThrow<PublicLevelQuiz>(res);
}

export async function submitQuiz(level: number, submission: QuizSubmission): Promise<QuizResult> {
  const res = await fetch(`/api/quizzes/${encodeURIComponent(String(level))}/submit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(submission),
  });
  return parseJsonOrThrow<QuizResult>(res);
}

export async function runExercise(request: RunRequest): Promise<RunResponse> {
  const res = await fetch('/api/run', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(request),
  });
  return parseJsonOrThrow<RunResponse>(res);
}

export async function resetPracticeState(): Promise<{ ok: boolean }> {
  const res = await fetch('/practice/api/reset', {
    method: 'POST',
    headers: { Accept: 'application/json' },
  });
  return parseJsonOrThrow<{ ok: boolean }>(res);
}
