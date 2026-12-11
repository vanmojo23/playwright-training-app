import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Lesson } from '../../shared/types';
import { deleteSandboxSession, resetSandboxSession } from '../state/sandbox-store';
import type { ConfigMeta, PlaywrightExecSummary } from './checker';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const PLAYWRIGHT_CLI = path.join(PROJECT_ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
const NODE_MODULES_DIR = path.join(PROJECT_ROOT, 'node_modules');

const MAX_CONCURRENT_RUNS = 2;
const HARD_TIMEOUT_MS = 30_000;
const MAX_OUTPUT_BYTES = 64 * 1024;

const DEFAULT_CONFIG_VERIFICATION_SPEC = `import { test, expect } from '@playwright/test';

test('config baseURL opens sandbox home', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle(/Practice Sandbox/);
});
`;

let activeRuns = 0;
const waitQueue: Array<() => void> = [];

async function acquireSlot(): Promise<void> {
  if (activeRuns < MAX_CONCURRENT_RUNS) {
    activeRuns++;
    return;
  }
  await new Promise<void>((resolve) => {
    waitQueue.push(() => {
      activeRuns++;
      resolve();
    });
  });
}

function releaseSlot(): void {
  activeRuns = Math.max(0, activeRuns - 1);
  const next = waitQueue.shift();
  if (next) {
    next();
  }
}

function stripAnsi(input: string): string {
  // eslint-disable-next-line no-control-regex
  return input.replace(/\x1B\[[0-?]*[ -/]*[@-~]/g, '').replace(/\x1B\][^\x07]*\x07/g, '');
}

function sanitizeOutput(raw: string, tmpDir: string): string {
  const cleaned = stripAnsi(raw)
    .replaceAll(`${tmpDir}${path.sep}`, '')
    .replaceAll(tmpDir, '<sandbox>');
  return cleaned.trim();
}

function summarizeError(rawError: string, tmpDir: string): string {
  const cleaned = sanitizeOutput(rawError, tmpDir);
  const lines = cleaned
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('at ') && !l.startsWith('Call log:'));

  const picked = lines.slice(0, 3).join(' | ');
  if (picked.length <= 260) return picked;
  return `${picked.slice(0, 257)}...`;
}

function sanitizeSpecFilename(filename: string): string {
  const base = path.basename(filename || 'exercise.spec.ts').replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!base || base === '.' || base === '..') {
    return 'exercise.spec.ts';
  }
  if (!/\.(spec|test)\.(ts|js|mts|mjs)$/.test(base)) {
    return `${base.replace(/\.(ts|js)$/, '')}.spec.ts`;
  }
  return base;
}

function buildStandardPlaywrightConfig(serverBaseUrl: string, runId: string): string {
  return `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  workers: 1,
  retries: 0,
  fullyParallel: false,
  reporter: [
    ['json', { outputFile: 'results.json' }],
    ['line'],
  ],
  use: {
    baseURL: ${JSON.stringify(serverBaseUrl)},
    headless: true,
    extraHTTPHeaders: {
      'x-sandbox-session': ${JSON.stringify(runId)},
    },
    launchOptions: {
      args: [
        '--no-sandbox',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost',
      ],
    },
  },
});
`;
}

function buildConfigModeWrapper(serverBaseUrl: string, runId: string): string {
  return `import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from '@playwright/test';
import * as userConfigMod from './user.config';

const configDir = __dirname;
const rawDefault = (userConfigMod as { default?: unknown }).default ?? userConfigMod;
const unwrapped =
  rawDefault &&
  typeof rawDefault === 'object' &&
  'default' in rawDefault &&
  (rawDefault as { default?: unknown }).default &&
  typeof (rawDefault as { default?: unknown }).default === 'object'
    ? ((rawDefault as { default: Record<string, unknown> }).default)
    : ((rawDefault ?? {}) as Record<string, unknown>);

const userUse =
  unwrapped.use && typeof unwrapped.use === 'object'
    ? (unwrapped.use as Record<string, unknown>)
    : {};

const rawTestDir = typeof unwrapped.testDir === 'string' ? unwrapped.testDir : undefined;
const rawBaseURL = typeof userUse.baseURL === 'string' ? userUse.baseURL : undefined;

const meta = {
  hasDefineConfig: Boolean(unwrapped && typeof unwrapped === 'object'),
  testDir: rawTestDir,
  baseURL: rawBaseURL,
};
fs.writeFileSync(path.join(configDir, 'config-meta.json'), JSON.stringify(meta, null, 2), 'utf8');

// Resolve a safe testDir inside configDir
let resolvedTestDir = path.join(configDir, 'tests');
if (rawTestDir && rawTestDir.trim().length > 0) {
  const candidate = path.resolve(configDir, rawTestDir.trim());
  if (candidate.startsWith(configDir + path.sep)) {
    resolvedTestDir = candidate;
  }
}

fs.mkdirSync(resolvedTestDir, { recursive: true });
fs.copyFileSync(
  path.join(configDir, '_verification.template.txt'),
  path.join(resolvedTestDir, 'config-check.spec.ts')
);

// Validate learner baseURL is strictly local (localhost / 127.0.0.1)
let safeBaseURL: string | undefined;
if (rawBaseURL && rawBaseURL.trim().length > 0) {
  try {
    const parsed = new URL(rawBaseURL.trim());
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      const serverUrl = new URL(${JSON.stringify(serverBaseUrl)});
      // If server runs on an alternate test port while lesson expects default 3001, route cleanly to the active server port
      if (parsed.port === '3001' && serverUrl.port && serverUrl.port !== '3001') {
        parsed.port = serverUrl.port;
      }
      safeBaseURL = parsed.toString();
    }
  } catch {
    safeBaseURL = undefined;
  }
}

// Allowlist safe cosmetic/test use options from learner config while enforcing sandbox safety overrides
const safeExtraUse: Record<string, unknown> = {};
if (typeof userUse.testIdAttribute === 'string') {
  safeExtraUse.testIdAttribute = userUse.testIdAttribute;
}
if (typeof userUse.locale === 'string') {
  safeExtraUse.locale = userUse.locale;
}
if (typeof userUse.timezoneId === 'string') {
  safeExtraUse.timezoneId = userUse.timezoneId;
}
if (
  userUse.viewport &&
  typeof userUse.viewport === 'object' &&
  typeof (userUse.viewport as { width?: unknown }).width === 'number' &&
  typeof (userUse.viewport as { height?: unknown }).height === 'number'
) {
  safeExtraUse.viewport = userUse.viewport;
}

export default defineConfig({
  testDir: resolvedTestDir,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  workers: 1,
  retries: 0,
  fullyParallel: false,
  reporter: [
    ['json', { outputFile: 'results.json' }],
    ['line'],
  ],
  use: {
    ...safeExtraUse,
    ...(safeBaseURL ? { baseURL: safeBaseURL } : {}),
    headless: true,
    extraHTTPHeaders: {
      'x-sandbox-session': ${JSON.stringify(runId)},
    },
    launchOptions: {
      args: [
        '--no-sandbox',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost',
      ],
    },
  },
});
`;
}

interface PwJsonError {
  message?: string;
  stack?: string;
}

interface PwJsonResult {
  status?: string;
  error?: PwJsonError;
  errors?: PwJsonError[];
}

interface PwJsonTest {
  status?: string;
  results?: PwJsonResult[];
}

interface PwJsonSpec {
  title?: string;
  ok?: boolean;
  tests?: PwJsonTest[];
}

interface PwJsonSuite {
  title?: string;
  suites?: PwJsonSuite[];
  specs?: PwJsonSpec[];
}

interface PwJsonReport {
  suites?: PwJsonSuite[];
  errors?: PwJsonError[];
}

interface ParsedResults {
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
  testsSkipped: number;
  firstError?: string;
}

function collectFromSuites(suites: PwJsonSuite[] | undefined, acc: ParsedResults): void {
  if (!Array.isArray(suites)) return;
  for (const suite of suites) {
    if (Array.isArray(suite.specs)) {
      for (const spec of suite.specs) {
        if (!Array.isArray(spec.tests)) continue;
        for (const testEntry of spec.tests) {
          const results = Array.isArray(testEntry.results) ? testEntry.results : [];
          const lastResult = results.length > 0 ? results[results.length - 1] : undefined;

          if (testEntry.status === 'skipped' || lastResult?.status === 'skipped') {
            acc.testsSkipped++;
            continue;
          }

          if (testEntry.status === 'expected' || lastResult?.status === 'passed') {
            acc.testsRun++;
            acc.testsPassed++;
            continue;
          }

          acc.testsRun++;
          acc.testsFailed++;
          const errMsg =
            lastResult?.error?.message ||
            lastResult?.errors?.[0]?.message ||
            lastResult?.error?.stack;
          if (errMsg && !acc.firstError) {
            acc.firstError = errMsg;
          }
        }
      }
    }
    if (Array.isArray(suite.suites)) {
      collectFromSuites(suite.suites, acc);
    }
  }
}

async function parseJsonReport(resultsPath: string): Promise<ParsedResults | null> {
  try {
    const raw = await fs.readFile(resultsPath, 'utf8');
    const report = JSON.parse(raw) as PwJsonReport;
    const acc: ParsedResults = {
      testsRun: 0,
      testsPassed: 0,
      testsFailed: 0,
      testsSkipped: 0,
    };

    collectFromSuites(report.suites, acc);

    if (!acc.firstError && Array.isArray(report.errors) && report.errors.length > 0) {
      acc.firstError = report.errors[0]?.message || report.errors[0]?.stack;
    }

    return acc;
  } catch {
    return null;
  }
}

async function readConfigMeta(metaPath: string): Promise<ConfigMeta | undefined> {
  try {
    const raw = await fs.readFile(metaPath, 'utf8');
    return JSON.parse(raw) as ConfigMeta;
  } catch {
    return undefined;
  }
}

function killProcessTree(pid: number | undefined, fallbackKill: () => void): void {
  if (typeof pid === 'number' && pid > 0) {
    try {
      process.kill(-pid, 'SIGKILL');
      return;
    } catch {
      // Fall back to direct child kill if process group no longer exists
    }
  }
  try {
    fallbackKill();
  } catch {
    // Ignore if already exited
  }
}

export interface ExecutePlaywrightParams {
  lesson: Lesson;
  code: string;
  cliArgs?: string[];
  serverBaseUrl: string;
}

export async function executePlaywrightRun(
  params: ExecutePlaywrightParams
): Promise<PlaywrightExecSummary> {
  const { lesson, code, cliArgs = [], serverBaseUrl } = params;

  await acquireSlot();
  const runId = randomUUID();
  const tmpDir = path.join('/tmp', `pw-training-run-${runId}`);
  const startedAt = Date.now();

  resetSandboxSession(runId);

  try {
    await fs.mkdir(tmpDir, { recursive: true });
    // On Windows, creating a 'dir' symlink requires Developer Mode or admin rights (EPERM otherwise).
    // A 'junction' links directories without special privileges and is ignored on other platforms.
    await fs.symlink(
      NODE_MODULES_DIR,
      path.join(tmpDir, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir'
    );

    if (lesson.runnerMode === 'config') {
      await fs.writeFile(path.join(tmpDir, 'user.config.ts'), code, 'utf8');
      await fs.writeFile(
        path.join(tmpDir, '_verification.template.txt'),
        lesson.checkSpec.configVerificationSpec || DEFAULT_CONFIG_VERIFICATION_SPEC,
        'utf8'
      );
      await fs.writeFile(
        path.join(tmpDir, 'playwright.config.ts'),
        buildConfigModeWrapper(serverBaseUrl, runId),
        'utf8'
      );
    } else {
      const testsDir = path.join(tmpDir, 'tests');
      await fs.mkdir(testsDir, { recursive: true });
      const safeFilename = sanitizeSpecFilename(lesson.filename);
      await fs.writeFile(path.join(testsDir, safeFilename), code, 'utf8');
      await fs.writeFile(
        path.join(tmpDir, 'playwright.config.ts'),
        buildStandardPlaywrightConfig(serverBaseUrl, runId),
        'utf8'
      );
    }

    const spawnArgs = [
      PLAYWRIGHT_CLI,
      'test',
      `--config=${path.join(tmpDir, 'playwright.config.ts')}`,
    ];

    if (lesson.checkSpec.repeatEach && lesson.checkSpec.repeatEach > 1) {
      spawnArgs.push(`--repeat-each=${lesson.checkSpec.repeatEach}`);
    }

    if (lesson.runnerMode === 'spec-with-grep' && cliArgs.length > 0) {
      spawnArgs.push(...cliArgs);
    }

    const childEnv: NodeJS.ProcessEnv = {
      PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/ms-playwright',
      PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
      HOME: process.env.HOME || '/home/antigravity',
      NODE_ENV: 'test',
    };

    const execResult = await new Promise<{
      exitCode: number | null;
      timedOut: boolean;
      stdout: string;
      stderr: string;
    }>((resolve) => {
      const child = spawn(process.execPath, spawnArgs, {
        cwd: tmpDir,
        env: childEnv,
        shell: false,
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let stdout = '';
      let stderr = '';
      let stdoutTruncated = false;
      let stderrTruncated = false;
      let timedOut = false;
      let settled = false;

      const finish = (exitCode: number | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({
          exitCode,
          timedOut,
          stdout: stdoutTruncated ? `${stdout}\n... (output truncated)` : stdout,
          stderr: stderrTruncated ? `${stderr}\n... (error output truncated)` : stderr,
        });
      };

      const timer = setTimeout(() => {
        timedOut = true;
        killProcessTree(child.pid, () => child.kill('SIGKILL'));
      }, HARD_TIMEOUT_MS);

      child.stdout?.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        if (stdout.length < MAX_OUTPUT_BYTES) {
          stdout += text.slice(0, MAX_OUTPUT_BYTES - stdout.length);
        } else {
          stdoutTruncated = true;
        }
      });

      child.stderr?.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        if (stderr.length < MAX_OUTPUT_BYTES) {
          stderr += text.slice(0, MAX_OUTPUT_BYTES - stderr.length);
        } else {
          stderrTruncated = true;
        }
      });

      child.on('error', (err) => {
        stderr += `\nFailed to spawn Playwright runner: ${err.message}`;
        finish(1);
      });

      child.on('close', (code) => {
        finish(code);
      });
    });

    const durationMs = Date.now() - startedAt;
    const parsed = await parseJsonReport(path.join(tmpDir, 'results.json'));
    let configMeta =
      lesson.runnerMode === 'config'
        ? await readConfigMeta(path.join(tmpDir, 'config-meta.json'))
        : undefined;

    const combinedRaw = [execResult.stdout, execResult.stderr].filter(Boolean).join('\n');
    const consoleOutput = sanitizeOutput(combinedRaw, tmpDir);

    const rawFirstError =
      parsed?.firstError ||
      (execResult.exitCode !== 0 && execResult.stderr ? execResult.stderr : undefined) ||
      (execResult.exitCode !== 0 && execResult.stdout ? execResult.stdout : undefined);

    const firstErrorSummary = rawFirstError ? summarizeError(rawFirstError, tmpDir) : undefined;

    // If config mode failed before writing config-meta.json, record load error cleanly
    if (lesson.runnerMode === 'config' && !configMeta && execResult.exitCode !== 0 && !execResult.timedOut) {
      configMeta = {
        hasDefineConfig: false,
        loadError: firstErrorSummary || 'Syntax or export error in playwright.config.ts.',
      };
    }

    return {
      exitCode: execResult.exitCode,
      timedOut: execResult.timedOut,
      testsRun: parsed?.testsRun ?? 0,
      testsPassed: parsed?.testsPassed ?? 0,
      testsFailed: parsed?.testsFailed ?? 0,
      testsSkipped: parsed?.testsSkipped ?? 0,
      durationMs,
      consoleOutput: execResult.timedOut
        ? `${consoleOutput}${consoleOutput ? '\n\n' : ''}[Runner] Process terminated after exceeding the 30-second timeout.`
        : consoleOutput,
      ...(firstErrorSummary ? { firstErrorSummary } : {}),
      ...(configMeta ? { configMeta } : {}),
    };
  } finally {
    deleteSandboxSession(runId);
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    releaseSlot();
  }
}
