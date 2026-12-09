import { Router } from 'express';
import { CAPSTONES, CURRICULUM_LEVELS, PRACTICE_PAGES } from '../../shared/curriculum-map';
import {
  ALL_LESSONS,
  ALL_QUIZZES,
  getLessonById,
  getQuizByLevel,
  toPublicLesson,
  toPublicQuiz,
} from '../../shared/lessons/index';
import { REFERENCE_ENTRIES } from '../../shared/reference-data';
import type { CurriculumOverview, QuizResult, QuizSubmission } from '../../shared/types';

export function createLessonsRouter(): Router {
  const router = Router();

  router.get('/curriculum', (_req, res) => {
    const overview: CurriculumOverview = {
      levels: CURRICULUM_LEVELS,
      capstones: CAPSTONES,
      practicePages: PRACTICE_PAGES,
      availableLessonIds: ALL_LESSONS.map((lesson) => lesson.id),
      availableQuizLevels: ALL_QUIZZES.map((quiz) => quiz.level),
      referenceEntries: REFERENCE_ENTRIES,
    };
    res.json(overview);
  });

  router.get('/lessons/:id', (req, res) => {
    const lesson = getLessonById(req.params.id);
    if (!lesson) {
      res.status(404).json({ error: `Lesson "${req.params.id}" not found.` });
      return;
    }
    res.json(toPublicLesson(lesson));
  });

  router.get('/quizzes/:level', (req, res) => {
    const level = Number(req.params.level);
    if (!Number.isInteger(level)) {
      res.status(404).json({ error: `Invalid quiz level "${req.params.level}".` });
      return;
    }
    const quiz = getQuizByLevel(level);
    if (!quiz) {
      res.status(404).json({ error: `Quiz for level ${level} not found.` });
      return;
    }
    res.json(toPublicQuiz(quiz));
  });

  router.post('/quizzes/:level/submit', (req, res) => {
    const level = Number(req.params.level);
    if (!Number.isInteger(level)) {
      res.status(404).json({ error: `Invalid quiz level "${req.params.level}".` });
      return;
    }
    const quiz = getQuizByLevel(level);
    if (!quiz) {
      res.status(404).json({ error: `Quiz for level ${level} not found.` });
      return;
    }

    const body = req.body as Partial<QuizSubmission> | undefined;
    if (!body || typeof body.answers !== 'object' || body.answers === null || Array.isArray(body.answers)) {
      res.status(400).json({ error: 'Request body must include an "answers" object.' });
      return;
    }

    const answers = body.answers;
    const details = quiz.questions.map((question) => {
      const rawSelected = answers[question.id];
      const selectedOptionId = typeof rawSelected === 'string' ? rawSelected : '';
      const correct = selectedOptionId === question.correctOptionId;
      return {
        questionId: question.id,
        correct,
        selectedOptionId,
        correctOptionId: question.correctOptionId,
        explanation: question.explanation,
        sourceLessonId: question.sourceLessonId,
      };
    });

    const score = details.filter((item) => item.correct).length;
    const total = quiz.questions.length;
    const passed = score >= quiz.passingScore;

    const result: QuizResult = {
      level: quiz.level,
      score,
      total,
      passed,
      details,
    };

    res.json(result);
  });

  return router;
}
