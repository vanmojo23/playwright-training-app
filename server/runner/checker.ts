import type { CheckDetail, CodePatternCheck, Lesson, RunResponse } from '../../shared/types';
import { stripJsComments } from './validator';

export interface ConfigMeta {
  hasDefineConfig: boolean;
  testDir?: string;
  baseURL?: string;
  loadError?: string;
}

export interface PlaywrightExecSummary {
  exitCode: number | null;
  timedOut: boolean;
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
  testsSkipped: number;
  durationMs: number;
  consoleOutput: string;
  firstErrorSummary?: string;
  configMeta?: ConfigMeta;
}

export interface EvaluateChecksParams {
  lesson: Lesson;
  code: string;
  selectedPredictionId?: string;
  playwrightResult: PlaywrightExecSummary;
}

function humanizeCheckId(id: string): string {
  const words = id.replace(/[-_]+/g, ' ').trim();
  if (!words) return 'Code check';
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function normalizeTestDir(dir: string): string {
  return dir.trim().replace(/^\.\//, '').replace(/\/+$/, '');
}

function extractFallbackErrorLine(consoleOutput: string): string | undefined {
  const lines = consoleOutput
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    if (
      /^(Error:|SyntaxError:|TypeError:|ReferenceError:|Expected:|Received:|Timed out|Locator:|strict mode violation)/i.test(
        line
      )
    ) {
      return line.slice(0, 220);
    }
  }

  const errorLine = lines.find((line) => /\berror\b|failed|timed out/i.test(line));
  return errorLine ? errorLine.slice(0, 220) : undefined;
}

function evaluateCodeCheck(check: CodePatternCheck, strippedCode: string): CheckDetail {
  const name = humanizeCheckId(check.id);
  const rawFlags = check.flags ?? '';
  const globalFlags = rawFlags.includes('g') ? rawFlags : `${rawFlags}g`;

  let regex: RegExp;
  try {
    regex = new RegExp(check.pattern, globalFlags);
  } catch {
    return {
      name,
      passed: false,
      message: `Internal pattern configuration error for check "${check.id}".`,
    };
  }

  let matchCount = 0;
  for (const _ of strippedCode.matchAll(regex)) {
    matchCount++;
  }

  if (check.kind === 'must-match') {
    const minMatches = check.minMatches ?? 1;
    const passed = matchCount >= minMatches;
    return {
      name,
      passed,
      message: passed
        ? 'Required Playwright pattern detected.'
        : check.failureMessage,
    };
  }

  const passed = matchCount === 0;
  return {
    name,
    passed,
    message: passed
      ? 'No disallowed pattern used.'
      : check.failureMessage,
  };
}

export function evaluateChecks(params: EvaluateChecksParams): RunResponse {
  const { lesson, code, selectedPredictionId, playwrightResult } = params;
  const checks: CheckDetail[] = [];

  let predictionFeedback: RunResponse['predictionFeedback'];
  let predictionMissing = false;

  // 1. Predict-then-run check
  if (lesson.predict) {
    const trimmedSelection = selectedPredictionId?.trim();
    if (!trimmedSelection) {
      predictionMissing = true;
      checks.push({
        name: 'Prediction',
        passed: false,
        message: 'Choose a prediction above before clicking Run.',
      });
    } else {
      const correct = trimmedSelection === lesson.predict.correctOptionId;
      predictionFeedback = {
        correct,
        explanation: lesson.predict.explanation,
      };
      checks.push({
        name: 'Prediction',
        passed: correct,
        message: correct
          ? 'Your prediction matched the real Playwright run.'
          : 'Your prediction did not match the outcome — review the explanation and test output below.',
      });
    }
  }

  // 2. Config metadata checks (when runnerMode === 'config')
  if (lesson.runnerMode === 'config') {
    const meta = playwrightResult.configMeta;
    if (meta?.loadError) {
      checks.push({
        name: 'Config syntax',
        passed: false,
        message: `Could not load playwright.config.ts: ${meta.loadError}`,
      });
    } else {
      if (lesson.checkSpec.expectedConfigTestDir) {
        const expectedNorm = normalizeTestDir(lesson.checkSpec.expectedConfigTestDir);
        const actualRaw = meta?.testDir ?? '';
        const actualNorm = normalizeTestDir(actualRaw);
        const passed = actualNorm.length > 0 && actualNorm === expectedNorm;
        checks.push({
          name: 'Config testDir',
          passed,
          message: passed
            ? `testDir is set to "${actualRaw}".`
            : `Expected testDir to be "${lesson.checkSpec.expectedConfigTestDir}" (found ${
                actualRaw ? `"${actualRaw}"` : 'none'
              }).`,
        });
      }

      if (lesson.checkSpec.expectedConfigBaseUrlPattern) {
        const actualBaseUrl = meta?.baseURL ?? '';
        let passed = false;
        try {
          passed = new RegExp(lesson.checkSpec.expectedConfigBaseUrlPattern).test(actualBaseUrl);
        } catch {
          passed = false;
        }
        checks.push({
          name: 'Config baseURL',
          passed,
          message: passed
            ? `use.baseURL is configured as "${actualBaseUrl}".`
            : `Expected use.baseURL to point to the local sandbox server (found ${
                actualBaseUrl ? `"${actualBaseUrl}"` : 'none'
              }).`,
        });
      }
    }
  }

  // 3. Playwright execution check
  const repeatEach = lesson.checkSpec.repeatEach ?? 1;
  const minPassed = Math.max(lesson.checkSpec.minPassedTests ?? 1, repeatEach > 1 ? repeatEach : 1);
  const exactPassed = lesson.checkSpec.exactPassedTests;

  if (playwrightResult.timedOut) {
    checks.push({
      name: 'Playwright test run',
      passed: false,
      message:
        'Test run timed out after 30 seconds. Check for a locator that never appears, an unhandled dialog, or a hung wait.',
    });
  } else if (
    playwrightResult.testsFailed > 0 ||
    (playwrightResult.exitCode !== 0 && playwrightResult.testsPassed === 0)
  ) {
    const errorDetail =
      playwrightResult.firstErrorSummary ||
      extractFallbackErrorLine(playwrightResult.consoleOutput);
    const hint = lesson.checkSpec.playwrightFailureHint;

    let message: string;
    if (hint && errorDetail) {
      message = `${hint} (Playwright: ${errorDetail})`;
    } else if (hint) {
      message = hint;
    } else if (errorDetail) {
      message = `Playwright test failed: ${errorDetail}`;
    } else {
      message = 'Playwright test failed. Inspect the console output below for the exact assertion error.';
    }

    checks.push({
      name: 'Playwright test run',
      passed: false,
      message,
    });
  } else if (playwrightResult.testsRun === 0) {
    const message =
      lesson.runnerMode === 'spec-with-grep'
        ? '0 tests matched your filter. Check the test titles and adjust your -g / --grep pattern.'
        : 'No tests were executed. Make sure your file defines at least one test(...) block.';
    checks.push({
      name: 'Playwright test run',
      passed: false,
      message,
    });
  } else if (exactPassed !== undefined && playwrightResult.testsPassed !== exactPassed) {
    const message =
      lesson.runnerMode === 'spec-with-grep'
        ? `Expected exactly ${exactPassed} matching test${exactPassed === 1 ? '' : 's'} to run, but ${playwrightResult.testsPassed} ran. Narrow your -g title filter.`
        : `Expected exactly ${exactPassed} passing test${exactPassed === 1 ? '' : 's'}, but ${playwrightResult.testsPassed} passed.`;
    checks.push({
      name: 'Playwright test run',
      passed: false,
      message,
    });
  } else if (playwrightResult.testsPassed < minPassed) {
    checks.push({
      name: 'Playwright test run',
      passed: false,
      message: `Expected at least ${minPassed} passing test${minPassed === 1 ? '' : 's'}, but ${playwrightResult.testsPassed} passed.`,
    });
  } else {
    const message =
      repeatEach > 1
        ? `All ${playwrightResult.testsPassed} repeated runs passed (${repeatEach} consecutive runs, 0 failures).`
        : `${playwrightResult.testsPassed} Playwright test${playwrightResult.testsPassed === 1 ? '' : 's'} passed.`;
    checks.push({
      name: 'Playwright test run',
      passed: true,
      message,
    });
  }

  // 4. Hidden codeChecks (evaluated on comment-stripped code)
  const strippedCode = stripJsComments(code);
  for (const codeCheck of lesson.checkSpec.codeChecks ?? []) {
    checks.push(evaluateCodeCheck(codeCheck, strippedCode));
  }

  // 5. Final verdict
  const allPassed = !playwrightResult.timedOut && checks.every((check) => check.passed);
  const status: RunResponse['status'] = playwrightResult.timedOut
    ? 'timeout'
    : allPassed
      ? 'passed'
      : 'failed';

  let summaryMessage: string;
  if (allPassed) {
    summaryMessage = lesson.checkSpec.successMessage;
  } else if (playwrightResult.timedOut) {
    summaryMessage = 'Test run timed out after 30 seconds.';
  } else if (predictionMissing) {
    summaryMessage = 'Choose a prediction above before clicking Run.';
  } else {
    // Prioritize config failure or Playwright failure before secondary code checks
    const configCheck = checks.find((c) => c.name.startsWith('Config') && !c.passed);
    const pwCheck = checks.find((c) => c.name === 'Playwright test run' && !c.passed);
    const firstFailure = configCheck || pwCheck || checks.find((c) => !c.passed);
    summaryMessage = firstFailure?.message || 'One or more checks did not pass.';
  }

  return {
    passed: allPassed,
    status,
    summaryMessage,
    checks,
    consoleOutput: playwrightResult.consoleOutput,
    durationMs: playwrightResult.durationMs,
    testsRun: playwrightResult.testsRun,
    testsPassed: playwrightResult.testsPassed,
    testsFailed: playwrightResult.testsFailed,
    ...(predictionFeedback ? { predictionFeedback } : {}),
  };
}
