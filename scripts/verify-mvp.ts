import { ALL_LESSONS, ALL_QUIZZES } from '../shared/lessons/index.ts';
import { PRACTICE_PAGES } from '../shared/curriculum-map.ts';
import type { RunResponse, QuizResult } from '../shared/types.ts';

const BASE_URL = process.env.APP_URL || 'http://127.0.0.1:3001';
const ONLY_LESSON = process.env.ONLY_LESSON || '';

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

async function verifyPracticePages(): Promise<string[]> {
  const failures: string[] = [];
  console.log('\n=== Stage 2 Check: 9 Practice Pages & Resettable API ===');

  for (const page of PRACTICE_PAGES) {
    const res = await fetch(`${BASE_URL}${page.path}`);
    const html = await res.text();
    if (res.status !== 200) {
      failures.push(`Practice page ${page.id} (${page.path}) returned HTTP ${res.status}`);
      continue;
    }
    if (!html.includes('<h1') || !html.includes('<title>')) {
      failures.push(`Practice page ${page.id} (${page.path}) missing <title> or <h1>`);
      continue;
    }
    console.log(`  [OK] ${page.id.padEnd(14)} ${page.path} (${html.length} bytes)`);
  }

  // Test API state isolation & reset
  const session = `verify-${Date.now()}`;
  const headers = { 'x-sandbox-session': session, 'content-type': 'application/json' };

  const tasksRes1 = await fetch(`${BASE_URL}/practice/api/tasks`, { headers });
  if (tasksRes1.status !== 200) {
    failures.push(`GET /practice/api/tasks returned ${tasksRes1.status}`);
  } else {
    const tasks1 = (await tasksRes1.json()) as { tasks?: unknown[] } | unknown[];
    const initialCount = Array.isArray(tasks1) ? tasks1.length : (tasks1.tasks?.length ?? 0);

    await fetch(`${BASE_URL}/practice/api/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: 'Temp verify task' }),
    });
    const tasksRes2 = await fetch(`${BASE_URL}/practice/api/tasks`, { headers });
    const tasks2 = (await tasksRes2.json()) as { tasks?: unknown[] } | unknown[];
    const afterAddCount = Array.isArray(tasks2) ? tasks2.length : (tasks2.tasks?.length ?? 0);

    await fetch(`${BASE_URL}/practice/api/reset`, { method: 'POST', headers });
    const tasksRes3 = await fetch(`${BASE_URL}/practice/api/tasks`, { headers });
    const tasks3 = (await tasksRes3.json()) as { tasks?: unknown[] } | unknown[];
    const afterResetCount = Array.isArray(tasks3) ? tasks3.length : (tasks3.tasks?.length ?? 0);

    if (afterAddCount !== initialCount + 1 || afterResetCount !== initialCount) {
      failures.push(
        `API state reset mismatch: initial=${initialCount}, afterAdd=${afterAddCount}, afterReset=${afterResetCount}`
      );
    } else {
      console.log(`  [OK] API CRUD & reset verified (${initialCount} -> ${afterAddCount} -> ${afterResetCount})`);
    }
  }

  // Test download endpoint
  const dlRes = await fetch(`${BASE_URL}/practice/api/download/sample-report.txt`);
  if (dlRes.status !== 200) {
    failures.push(`GET /practice/api/download/sample-report.txt returned ${dlRes.status}`);
  } else {
    console.log(`  [OK] File download endpoint verified`);
  }

  return failures;
}

async function verifyLessons(): Promise<string[]> {
  const failures: string[] = [];
  const lessons = ONLY_LESSON
    ? ALL_LESSONS.filter((l) => l.id === ONLY_LESSON)
    : ALL_LESSONS;

  console.log(`\n=== Stage 3 Check: Verifying ${lessons.length} Lessons Against Real Playwright Runner ===`);

  for (const lesson of lessons) {
    const words = countWords(lesson.concept);
    if (words > 150) {
      failures.push(`Lesson ${lesson.id} concept is ${words} words (limit: 150)`);
    }
    if (lesson.recap.length < 2 || lesson.recap.length > 3) {
      failures.push(`Lesson ${lesson.id} recap has ${lesson.recap.length} bullets (expected 2-3)`);
    }

    // 1. Check starter behavior
    if (lesson.exerciseType === 'predict-then-run' && lesson.predict) {
      const wrongOption = lesson.predict.options.find(
        (o) => o.id !== lesson.predict!.correctOptionId
      );
      const wrongRes = await fetch(`${BASE_URL}/api/run`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          code: lesson.starterCode,
          cliArgs: lesson.cliInput?.defaultValue,
          selectedPredictionId: wrongOption?.id,
        }),
      });
      const wrongData = (await wrongRes.json()) as RunResponse;
      if (wrongData.passed) {
        failures.push(`Lesson ${lesson.id} starter passed even with WRONG prediction!`);
      }
      if (wrongData.testsFailed > 0) {
        failures.push(
          `Lesson ${lesson.id} predict-then-run starter test crashed/failed (${wrongData.summaryMessage})`
        );
      }
    } else {
      const starterRes = await fetch(`${BASE_URL}/api/run`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          code: lesson.starterCode,
          cliArgs: lesson.cliInput?.defaultValue,
        }),
      });
      const starterData = (await starterRes.json()) as RunResponse;
      if (starterData.passed) {
        failures.push(`Lesson ${lesson.id} starterCode unexpectedly PASSED before edits!`);
      }
    }

    // 2. Check solution PASSES 100%
    // Extract solution CLI args if lesson uses spec-with-grep (stored via solutionCliArgs comment or special marker)
    let solutionCliArgs = lesson.cliInput?.defaultValue;
    if (lesson.runnerMode === 'spec-with-grep') {
      const match = lesson.solution.match(/\/\/\s*CLI:\s*(.+)/);
      if (match) {
        solutionCliArgs = match[1].trim();
      }
    }

    const solRes = await fetch(`${BASE_URL}/api/run`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        lessonId: lesson.id,
        code: lesson.solution,
        cliArgs: solutionCliArgs,
        selectedPredictionId: lesson.predict?.correctOptionId,
      }),
    });
    const solData = (await solRes.json()) as RunResponse;
    if (!solData.passed) {
      failures.push(
        `Lesson ${lesson.id} (${lesson.title}) SOLUTION FAILED: ${solData.summaryMessage}\nChecks: ${JSON.stringify(solData.checks)}\nOutput: ${solData.consoleOutput.slice(0, 600)}`
      );
      console.log(`  [FAIL] ${lesson.id.padEnd(5)} ${lesson.title} — ${solData.summaryMessage}`);
    } else {
      console.log(
        `  [PASS] ${lesson.id.padEnd(5)} ${lesson.title.padEnd(38)} (${words}w, ${solData.testsPassed} tests, ${solData.durationMs}ms)`
      );
    }
  }

  return failures;
}

async function verifyQuizzes(): Promise<string[]> {
  const failures: string[] = [];
  if (ONLY_LESSON) return failures;
  console.log(`\n=== Checking ${ALL_QUIZZES.length} Level Quizzes ===`);

  for (const quiz of ALL_QUIZZES) {
    if (quiz.questions.length !== 5) {
      failures.push(`Level ${quiz.level} quiz has ${quiz.questions.length} questions (expected 5)`);
    }
    const allCorrect: Record<string, string> = {};
    for (const q of quiz.questions) {
      allCorrect[q.id] = q.correctOptionId;
    }
    const res = await fetch(`${BASE_URL}/api/quizzes/${quiz.level}/submit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ answers: allCorrect }),
    });
    const data = (await res.json()) as QuizResult;
    if (!data.passed || data.score !== 5) {
      failures.push(`Level ${quiz.level} quiz failed full-score check: ${JSON.stringify(data)}`);
    } else {
      console.log(`  [PASS] Level ${quiz.level} quiz (${data.score}/${data.total})`);
    }
  }
  return failures;
}

async function main() {
  const health = await fetch(`${BASE_URL}/api/health`).catch(() => null);
  if (!health || !health.ok) {
    console.error(`Server is not reachable at ${BASE_URL}. Start it before running verify-mvp.`);
    process.exit(1);
  }

  const allFailures: string[] = [];
  if (!ONLY_LESSON) {
    allFailures.push(...(await verifyPracticePages()));
  }
  allFailures.push(...(await verifyLessons()));
  allFailures.push(...(await verifyQuizzes()));

  console.log('\n=== Verification Summary ===');
  if (allFailures.length === 0) {
    console.log('ALL CHECKS PASSED!');
    process.exit(0);
  } else {
    console.error(`${allFailures.length} FAILURE(S):`);
    for (const f of allFailures) {
      console.error(` - ${f}`);
    }
    process.exit(1);
  }
}

main();
