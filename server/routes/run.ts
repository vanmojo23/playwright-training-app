import { Router } from 'express';
import { getLessonById } from '../../shared/lessons/index';
import type { RunRequest, RunResponse } from '../../shared/types';
import { evaluateChecks } from '../runner/checker';
import { executePlaywrightRun } from '../runner/executor';
import { validateCliArgs, validateLearnerCode } from '../runner/validator';

function buildValidationErrorResponse(checkName: string, reason: string): RunResponse {
  return {
    passed: false,
    status: 'validation-error',
    summaryMessage: reason,
    checks: [
      {
        name: checkName,
        passed: false,
        message: reason,
      },
    ],
    consoleOutput: '',
    durationMs: 0,
    testsRun: 0,
    testsPassed: 0,
    testsFailed: 0,
  };
}

export function createRunRouter(
  getServerBaseUrl: () => string = () => `http://127.0.0.1:${Number(process.env.PORT || 3001)}`
): Router {
  const router = Router();

  router.post('/run', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Partial<RunRequest>;
      const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim() : '';
      const code = body.code;
      const cliArgs = typeof body.cliArgs === 'string' ? body.cliArgs : '';
      const selectedPredictionId =
        typeof body.selectedPredictionId === 'string' ? body.selectedPredictionId : undefined;

      if (!lessonId) {
        res
          .status(400)
          .json(buildValidationErrorResponse('Request validation', 'Missing required "lessonId".'));
        return;
      }

      const lesson = getLessonById(lessonId);
      if (!lesson) {
        res.status(404).json({
          passed: false,
          status: 'error',
          summaryMessage: `Lesson "${lessonId}" was not found.`,
          checks: [
            {
              name: 'Lesson lookup',
              passed: false,
              message: `Lesson "${lessonId}" was not found.`,
            },
          ],
          consoleOutput: '',
          durationMs: 0,
          testsRun: 0,
          testsPassed: 0,
          testsFailed: 0,
        } satisfies RunResponse);
        return;
      }

      if (typeof code !== 'string') {
        res
          .status(400)
          .json(buildValidationErrorResponse('Request validation', 'Missing required "code" string.'));
        return;
      }

      // 1. Validate learner code against sandbox safety rules
      const codeValidation = validateLearnerCode(code, lesson.runnerMode);
      if (!codeValidation.ok) {
        res.json(buildValidationErrorResponse('Code safety check', codeValidation.reason));
        return;
      }

      // 2. Validate CLI filter args for spec-with-grep exercises
      let validatedCliArgs: string[] = [];
      if (lesson.runnerMode === 'spec-with-grep') {
        const cliValidation = validateCliArgs(cliArgs);
        if (!cliValidation.ok) {
          res.json(buildValidationErrorResponse('CLI filter arguments', cliValidation.reason));
          return;
        }
        validatedCliArgs = cliValidation.args;
      }

      // 3. Require a prediction choice before running predict-then-run exercises
      if (lesson.predict && (!selectedPredictionId || !selectedPredictionId.trim())) {
        res.json(
          buildValidationErrorResponse(
            'Prediction',
            'Choose a prediction above before clicking Run.'
          )
        );
        return;
      }

      // 4. Execute Playwright in an isolated temporary directory & sandbox session
      const playwrightResult = await executePlaywrightRun({
        lesson,
        code,
        cliArgs: validatedCliArgs,
        serverBaseUrl: getServerBaseUrl(),
      });

      // 5. Evaluate hidden checks, prediction feedback, and Playwright outcomes
      const response = evaluateChecks({
        lesson,
        code,
        selectedPredictionId,
        playwrightResult,
      });

      res.json(response);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected server error while running Playwright.';
      res.status(500).json({
        passed: false,
        status: 'error',
        summaryMessage: `Runner error: ${message}`,
        checks: [
          {
            name: 'Runner execution',
            passed: false,
            message,
          },
        ],
        consoleOutput: '',
        durationMs: 0,
        testsRun: 0,
        testsPassed: 0,
        testsFailed: 0,
      } satisfies RunResponse);
    }
  });

  return router;
}
