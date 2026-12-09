import type { Lesson, LevelQuiz, PublicLesson, PublicLevelQuiz } from '../types.ts';
import { LEVEL_0_LESSONS, LEVEL_0_QUIZ } from './level-0.ts';
import { LEVEL_1_LESSONS, LEVEL_1_QUIZ } from './level-1.ts';
import { LEVEL_2_LESSONS, LEVEL_2_QUIZ } from './level-2.ts';
import { LEVEL_3_LESSONS, LEVEL_3_QUIZ } from './level-3.ts';
import { LEVEL_4_LESSONS, LEVEL_4_QUIZ } from './level-4.ts';

export const ALL_LESSONS: Lesson[] = [
  ...LEVEL_0_LESSONS,
  ...LEVEL_1_LESSONS,
  ...LEVEL_2_LESSONS,
  ...LEVEL_3_LESSONS,
  ...LEVEL_4_LESSONS,
];

export const ALL_QUIZZES: LevelQuiz[] = [
  LEVEL_0_QUIZ,
  LEVEL_1_QUIZ,
  LEVEL_2_QUIZ,
  LEVEL_3_QUIZ,
  LEVEL_4_QUIZ,
];

export function getLessonById(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getQuizByLevel(level: number): LevelQuiz | undefined {
  return ALL_QUIZZES.find((q) => q.level === level);
}

export function toPublicLesson(lesson: Lesson): PublicLesson {
  const { checkSpec: _checkSpec, predict, ...rest } = lesson;
  return {
    ...rest,
    ...(predict
      ? {
          predict: {
            question: predict.question,
            options: predict.options,
          },
        }
      : {}),
  };
}

export function toPublicQuiz(quiz: LevelQuiz): PublicLevelQuiz {
  return {
    level: quiz.level,
    title: quiz.title,
    passingScore: quiz.passingScore,
    questions: quiz.questions.map(({ id, prompt, codeSnippet, options, sourceLessonId }) => ({
      id,
      prompt,
      codeSnippet,
      options,
      sourceLessonId,
    })),
  };
}
