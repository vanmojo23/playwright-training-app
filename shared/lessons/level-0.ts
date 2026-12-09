import type { Lesson, LevelQuiz } from '../types.ts';

export const LEVEL_0_LESSONS: Lesson[] = [
  {
    id: '0.1',
    level: 0,
    order: 1,
    title: 'What Playwright is',
    exerciseType: 'predict-then-run',
    estimatedMinutes: 3,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'overview.spec.ts',
    concept:
      'Playwright is both a browser automation library and a dedicated test runner built for modern web apps. Using one TypeScript API, you can drive real Chromium, Firefox, and WebKit browser engines — the same engines behind Chrome, Edge, Firefox, and Safari — without rewriting tests per browser. Unlike older tools that rely on external drivers, Playwright speaks directly to each browser and isolates every test in a fresh browser context. By default, a Playwright project runs each spec across all three engines so cross-browser bugs surface early.',
    commonMistake: {
      title: 'Assuming Playwright only tests Chromium or requires separate APIs per browser',
      detail:
        'Teams coming from Chrome-only tools often assume they need separate test code or extra WebDriver binaries for Firefox and Safari. Playwright ships one unified TypeScript API and manages matched Chromium, Firefox, and WebKit builds through projects in `playwright.config.ts`.',
    },
    workedExample: {
      filename: 'playwright.config.ts',
      code: `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});`,
      lineNotes: [
        {
          code: "import { defineConfig, devices } from '@playwright/test';",
          explanation: 'Imports the config helper and built-in desktop/mobile browser profiles.',
        },
        {
          code: 'projects: [',
          explanation: 'Declares the browser targets Playwright runs your test files against.',
        },
        {
          code: "{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },",
          explanation: 'Runs the suite on Chromium (the engine behind Chrome and Edge).',
        },
        {
          code: "{ name: 'firefox', ... } / { name: 'webkit', ... }",
          explanation: 'Runs the exact same tests on Firefox and WebKit (Safari’s engine).',
        },
      ],
    },
    exercisePrompt:
      'Read the sample config comment and runnable test below. Before clicking Run, predict which browser engines a default Playwright multi-browser config runs your tests against, then click Run to execute the test against the Practice Sandbox Home page.',
    starterCode: `import { test, expect } from '@playwright/test';

// Default playwright.config.ts projects created by Playwright:
// projects: [
//   { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
//   { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
//   { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
// ]

test('one Playwright API drives real browser engines', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle('Practice Sandbox — Home');
  await expect(
    page.getByRole('heading', { name: 'Playwright Practice Sandbox' })
  ).toBeVisible();
});
`,
    predict: {
      question:
        'With the default Playwright project configuration shown in the comments above, which browser engines does Playwright run your tests against?',
      options: [
        {
          id: 'chromium-only',
          label: 'Chromium only — Firefox and Safari require separate testing libraries',
        },
        {
          id: 'all-three',
          label: 'Chromium, Firefox, and WebKit through the same TypeScript API',
        },
        {
          id: 'chrome-ie',
          label: 'Google Chrome and Internet Explorer via external WebDriver plugins',
        },
        {
          id: 'headless-node',
          label: 'Headless Node.js without launching any real browser engine',
        },
      ],
      correctOptionId: 'all-three',
      explanation:
        'Playwright drives Chromium, Firefox, and WebKit from a single TypeScript API. The default project configuration includes all three engines so the exact same test runs cross-browser.',
    },
    hint: 'Check the three project names listed in the comment block at the top of the editor: `chromium`, `firefox`, and `webkit`.',
    solution: `import { test, expect } from '@playwright/test';

// Default playwright.config.ts projects created by Playwright:
// projects: [
//   { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
//   { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
//   { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
// ]

test('one Playwright API drives real browser engines', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle('Practice Sandbox — Home');
  await expect(
    page.getByRole('heading', { name: 'Playwright Practice Sandbox' })
  ).toBeVisible();
});
`,
    whySolutionWorks:
      'One `test(...)` definition executes unchanged across every browser project configured in `playwright.config.ts`. Here the runner verifies the sandbox Home title and main heading cleanly.',
    recap: [
      'Playwright combines a test runner and real browser automation in `@playwright/test`.',
      'One TypeScript API drives Chromium, Firefox, and WebKit without separate drivers.',
      'Default `projects` in `playwright.config.ts` run your specs across all three engines.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'keeps-sample-navigation',
          kind: 'must-match',
          pattern: 'page\\.goto\\s*\\(',
          failureMessage: 'Keep the sample `page.goto(...)` test intact and select your prediction above.',
        },
      ],
      successMessage:
        'Spot on! One Playwright API runs your tests across Chromium, Firefox, and WebKit.',
      playwrightFailureHint:
        'Keep the sample test intact, choose your prediction above, and click Run.',
    },
  },
  {
    id: '0.2',
    level: 0,
    order: 2,
    title: 'Installing Playwright',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 4,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'example.spec.ts',
    concept:
      'Running `npm init playwright@latest` scaffolds a ready-to-run TypeScript project in seconds. The installer generates `playwright.config.ts`, a `tests/` folder with an example spec, and an optional CI workflow. Unlike ordinary npm packages, Playwright also needs matched browser binaries. Running `npx playwright install` downloads compatible Chromium, Firefox, and WebKit builds managed by Playwright itself, so your suite behaves identically on every developer machine and CI runner without depending on system-installed browsers.',
    commonMistake: {
      title: 'Forgetting to run npx playwright install after npm install',
      detail:
        'Running `npm install` only installs the `@playwright/test` JavaScript package — not the browser binaries. On a fresh laptop, in CI, or after upgrading Playwright, run `npx playwright install` (and `npx playwright install-deps` on Linux) or tests fail with "Executable doesn’t exist".',
    },
    workedExample: {
      filename: 'example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('sandbox home has the right title', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle(/Practice Sandbox/);
});`,
      lineNotes: [
        {
          code: "import { test, expect } from '@playwright/test';",
          explanation: 'Imports the test runner and web-first assertion library.',
        },
        {
          code: "test('sandbox home has the right title', async ({ page }) => {",
          explanation: 'Defines a test case and receives a fresh browser tab (`page`).',
        },
        {
          code: "await page.goto('/practice/');",
          explanation: 'Opens the Practice Sandbox Home page using the configured baseURL.',
        },
        {
          code: 'await expect(page).toHaveTitle(/Practice Sandbox/);',
          explanation: 'Checks that the loaded document’s `<title>` matches the expected text.',
        },
      ],
    },
    exercisePrompt:
      'The scaffolded example test below expects the wrong page title (`"Wrong Title"`). Update `toHaveTitle(...)` so it matches the Practice Sandbox Home page (`"Practice Sandbox — Home"`), then click Run.',
    starterCode: `import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/practice/');

  // TODO: Update the expected title to match the Practice Sandbox Home page
  await expect(page).toHaveTitle('Wrong Title');
});
`,
    hint: 'Update `toHaveTitle(...)` to `\'Practice Sandbox — Home\'` (note the em dash `—`), or use the regex `/Practice Sandbox — Home/`.',
    solution: `import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/practice/');

  await expect(page).toHaveTitle('Practice Sandbox — Home');
});
`,
    whySolutionWorks:
      'Playwright visits `/practice/` and asserts against the page’s `<title>` tag (`Practice Sandbox — Home`), retrying automatically until it matches.',
    recap: [
      '`npm init playwright@latest` scaffolds `playwright.config.ts`, `tests/`, and a starter spec.',
      '`npx playwright install` downloads matching Chromium, Firefox, and WebKit binaries.',
      '`await expect(page).toHaveTitle(...)` verifies the document’s `<title>`.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-goto',
          kind: 'must-match',
          pattern: 'page\\.goto\\s*\\(',
          failureMessage: 'Keep `await page.goto(\'/practice/\')` in your test.',
        },
        {
          id: 'uses-to-have-title',
          kind: 'must-match',
          pattern: 'toHaveTitle\\s*\\(',
          failureMessage: 'Keep the `toHaveTitle(...)` assertion to verify the page title.',
        },
      ],
      successMessage:
        'Great! Your updated example test navigated to the sandbox and verified its title.',
      playwrightFailureHint:
        'Read the Expected vs. Received title in the console output and update `toHaveTitle(...)`.',
    },
  },
  {
    id: '0.3',
    level: 0,
    order: 3,
    title: 'Anatomy of a project',
    exerciseType: 'fill-in-the-blank',
    estimatedMinutes: 5,
    practicePage: 'home',
    runnerMode: 'config',
    filename: 'playwright.config.ts',
    concept:
      'Every Playwright project follows three simple conventions. First, `playwright.config.ts` at the project root holds global settings like `testDir`, timeouts, browser projects, and shared `use` options. Second, test files live inside the directory named by `testDir` (typically `./tests`). Third, Playwright automatically discovers files ending in `.spec.ts` or `.test.ts` inside `testDir`. Setting `use.baseURL` in `playwright.config.ts` lets every spec call `page.goto(\'/practice/\')` with a short relative path instead of repeating the server host in every file.',
    commonMistake: {
      title: 'Omitting .spec.ts from test filenames or leaving baseURL unset',
      detail:
        'Playwright only auto-discovers files matching `*.spec.ts` (or `*.test.ts`) inside `testDir` — naming a file `login.ts` or placing it outside `tests/` produces "No tests found". Leaving `use.baseURL` empty also causes relative `page.goto(\'/practice/\')` calls to fail.',
    },
    workedExample: {
      filename: 'playwright.config.ts',
      code: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:3001',
  },
});`,
      lineNotes: [
        {
          code: "import { defineConfig } from '@playwright/test';",
          explanation: 'Provides TypeScript autocomplete and type checking for config options.',
        },
        {
          code: "testDir: './tests',",
          explanation: 'Tells Playwright which folder to scan for `*.spec.ts` files.',
        },
        {
          code: 'use: { ... }',
          explanation: 'Applies default browser and page settings to every test in the project.',
        },
        {
          code: "baseURL: 'http://localhost:3001',",
          explanation: 'Lets specs navigate with relative paths like `page.goto(\'/practice/\')`.',
        },
      ],
    },
    exercisePrompt:
      'Fill in the blank `baseURL` inside `playwright.config.ts` so Playwright resolves relative paths like `page.goto(\'/practice/\')` against the local sandbox server (`http://localhost:3001`), keeping `testDir: \'./tests\'`, then click Run.',
    starterCode: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    // TODO: Fill in the local sandbox baseURL ('http://localhost:3001')
    baseURL: '',
  },
});
`,
    hint: 'Set `baseURL: \'http://localhost:3001\'` (or `\'http://127.0.0.1:3001\'`) inside the `use` block.',
    solution: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:3001',
  },
});
`,
    whySolutionWorks:
      'With `testDir: \'./tests\'` and `use.baseURL: \'http://localhost:3001\'`, Playwright discovers the hidden verification spec in `./tests` and resolves `page.goto(\'/practice/\')` to `http://localhost:3001/practice/`.',
    recap: [
      '`playwright.config.ts` centralizes `testDir`, browser projects, and shared `use` options.',
      'Playwright auto-discovers `*.spec.ts` and `*.test.ts` files inside `testDir`.',
      'Setting `use.baseURL` lets every test navigate using clean relative paths.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      expectedConfigTestDir: 'tests',
      expectedConfigBaseUrlPattern: '^http://(localhost|127\\.0\\.0\\.1):3001/?$',
      configVerificationSpec: `import { test, expect } from '@playwright/test';

test('config baseURL resolves relative /practice/ path', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle(/Practice Sandbox/);
});
`,
      codeChecks: [
        {
          id: 'uses-define-config',
          kind: 'must-match',
          pattern: 'defineConfig\\s*\\(',
          failureMessage: 'Wrap your exported config object in `defineConfig({ ... })`.',
        },
      ],
      successMessage:
        'Config verified! Playwright discovered the test in `./tests` and resolved `/practice/` via `use.baseURL`.',
      playwrightFailureHint:
        'Set `use.baseURL` to `\'http://localhost:3001\'` so relative `page.goto(\'/practice/\')` navigation succeeds.',
    },
  },
  {
    id: '0.4',
    level: 0,
    order: 4,
    title: 'Running tests',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 4,
    practicePage: 'home',
    runnerMode: 'spec-with-grep',
    filename: 'suite.spec.ts',
    concept:
      'Execute your suite from the terminal with `npx playwright test`. By default, Playwright runs headless — browsers run invisibly in the background for speed — and you can pass `--headed` whenever you want to watch the browser live. As your suite grows, running every test after one small edit slows you down. Target a single file (`npx playwright test tests/login.spec.ts`) or filter by test title with `-g` (short for `--grep`), such as `npx playwright test -g "login"`, to run only matching tests.',
    commonMistake: {
      title: 'Passing a file path to -g or forgetting quotes around multi-word filters',
      detail:
        'The `-g` / `--grep` flag filters by test title, not filename — pass file paths directly without `-g`. When filtering on a multi-word title (such as `-g "login page"`), omitting quotes splits the second word into an unintended file filter that matches zero tests.',
    },
    workedExample: {
      filename: 'suite.spec.ts',
      code: `// Run everything headless:   npx playwright test
// Watch the browser live:    npx playwright test --headed
// Run one file only:         npx playwright test tests/suite.spec.ts
// Filter by test title:      npx playwright test -g "login"

import { test, expect } from '@playwright/test';

test('login page loads', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page).toHaveTitle('Practice Sandbox — Login');
});`,
      lineNotes: [
        {
          code: 'npx playwright test',
          explanation: 'Runs every `*.spec.ts` file inside `testDir` in headless mode.',
        },
        {
          code: 'npx playwright test --headed',
          explanation: 'Launches visible browser windows so you can watch actions happen.',
        },
        {
          code: 'npx playwright test tests/suite.spec.ts',
          explanation: 'Runs only the tests inside one specific file.',
        },
        {
          code: 'npx playwright test -g "login"',
          explanation: 'Runs only tests whose title matches `"login"` (short for `--grep`).',
        },
      ],
    },
    exercisePrompt:
      'The file `suite.spec.ts` below has three passing tests (`home page loads`, `login page loads`, and `todo page loads`). Keep all three tests in the file, enter a `-g` (or `--grep`) flag in the **Test filter flags** input so Playwright runs ONLY the login test (1 of 3), and click Run.',
    starterCode: `import { test, expect } from '@playwright/test';

test('home page loads', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle('Practice Sandbox — Home');
});

test('login page loads', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page).toHaveTitle('Practice Sandbox — Login');
});

test('todo page loads', async ({ page }) => {
  await page.goto('/practice/todo');
  await expect(page).toHaveTitle('Practice Sandbox — To-Do List');
});
`,
    cliInput: {
      label: 'Test filter flags',
      placeholder: '-g "login"',
      defaultValue: '',
      commandPrefix: 'npx playwright test',
    },
    hint: 'Enter `-g "login"` (or `--grep "login"`) in the Test filter flags input — leave out `npx playwright test` because the prefix is already included.',
    solution: `// CLI: -g "login"
import { test, expect } from '@playwright/test';

test('home page loads', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle('Practice Sandbox — Home');
});

test('login page loads', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page).toHaveTitle('Practice Sandbox — Login');
});

test('todo page loads', async ({ page }) => {
  await page.goto('/practice/todo');
  await expect(page).toHaveTitle('Practice Sandbox — To-Do List');
});
`,
    whySolutionWorks:
      'Passing `-g "login"` instructs Playwright to execute only the test whose title matches `login` (`login page loads`), leaving the other two tests untouched in the file.',
    recap: [
      '`npx playwright test` runs headless by default; add `--headed` to see the browser.',
      'Pass a file path to run one spec, or `-g "pattern"` / `--grep "pattern"` to filter by title.',
      'Always quote multi-word `-g` title patterns so the shell keeps them as one argument.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'keep-all-three-tests',
          kind: 'must-match',
          pattern: '\\btest\\s*\\(',
          minMatches: 3,
          failureMessage:
            'Keep all three tests in `suite.spec.ts` and use the `-g` filter input to run only one.',
        },
      ],
      successMessage:
        'Filtered cleanly! Only the 1 matching login test ran out of the 3 tests in the file.',
      playwrightFailureHint:
        'Keep all three tests in the editor and type `-g "login"` into the Test filter flags bar.',
    },
  },
  {
    id: '0.5',
    level: 0,
    order: 5,
    title: 'Reading results',
    exerciseType: 'fix-the-broken-test',
    estimatedMinutes: 4,
    practicePage: 'todo',
    runnerMode: 'spec',
    filename: 'results.spec.ts',
    concept:
      'When a Playwright test fails, resist guessing — read the failure output from top to bottom. Playwright prints the failing file and line number, the exact assertion that failed, and a clear diff of **Expected** (what your test asked for) versus **Received** (what the browser actually showed), followed by a retry call log. Locally, running `npx playwright show-report` opens an interactive HTML report with steps, timings, and error details so you can diagnose failures quickly and share results with your team.',
    commonMistake: {
      title: 'Skimming past Expected vs. Received and assuming the page timed out',
      detail:
        'Beginners often see "Timed out 5000ms waiting for expect(page).toHaveTitle" and assume the browser is slow. Look right below that line: `Expected string` vs. `Received string` almost always pinpoints a literal typo, wrong page title, or punctuation mismatch immediately.',
    },
    workedExample: {
      filename: 'reading-errors.spec.ts',
      code: `import { test, expect } from '@playwright/test';

// Sample Playwright failure diff:
// Expected string: "Wrong Login Title"
// Received string: "Practice Sandbox — Login"

test('login page shows the real title', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page).toHaveTitle('Practice Sandbox — Login');
});`,
      lineNotes: [
        {
          code: 'Expected string: "Wrong Login Title"',
          explanation: 'Shows the value your test passed into the assertion.',
        },
        {
          code: 'Received string: "Practice Sandbox — Login"',
          explanation: 'Shows what Playwright actually read from the live browser page.',
        },
        {
          code: "await expect(page).toHaveTitle('Practice Sandbox — Login');",
          explanation: 'Aligning the expectation with the real page title makes the test pass.',
        },
      ],
    },
    exercisePrompt:
      'Click Run first to watch this broken test fail on `/practice/todo`. Read the **Expected** vs. **Received** lines in the console output, then update `toHaveTitle(...)` to match the real To-Do page title.',
    starterCode: `import { test, expect } from '@playwright/test';

test('todo page has the expected title', async ({ page }) => {
  await page.goto('/practice/todo');

  // Run once, read Expected vs. Received in the console output, then fix this line
  await expect(page).toHaveTitle('My Todo App');
});
`,
    hint: 'Check the `Received string:` line in the failure output — the real title is `\'Practice Sandbox — To-Do List\'`.',
    solution: `import { test, expect } from '@playwright/test';

test('todo page has the expected title', async ({ page }) => {
  await page.goto('/practice/todo');

  await expect(page).toHaveTitle('Practice Sandbox — To-Do List');
});
`,
    whySolutionWorks:
      'Playwright’s failure diff revealed `Received string: "Practice Sandbox — To-Do List"`. Updating `toHaveTitle(...)` to that exact title fixes the mismatch immediately.',
    recap: [
      'Read failures for the file/line, the failing assertion, and **Expected** vs. **Received**.',
      'A `toHaveTitle` timeout usually means the expected value never matched, not a slow page.',
      'Run `npx playwright show-report` locally to open Playwright’s interactive HTML report.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'visits-todo-page',
          kind: 'must-match',
          pattern: "page\\.goto\\s*\\(\\s*['\"`]/practice/todo['\"`]",
          failureMessage: 'Keep navigating to `/practice/todo` in the test.',
        },
        {
          id: 'keeps-to-have-title',
          kind: 'must-match',
          pattern: 'toHaveTitle\\s*\\(',
          failureMessage: 'Fix the expected value inside `toHaveTitle(...)` instead of removing it.',
        },
      ],
      successMessage:
        'Clean diagnosis! Reading Expected vs. Received led straight to the exact fix.',
      playwrightFailureHint:
        'Look at the `Received string:` line in the console output and update `toHaveTitle(...)` to match.',
    },
  },
];

export const LEVEL_0_QUIZ: LevelQuiz = {
  level: 0,
  title: 'Level 0 Check — Getting set up',
  passingScore: 4,
  questions: [
    {
      id: 'q-0-1',
      prompt:
        'A teammate wants to test your web app in Chromium, Firefox, and WebKit using Playwright. What do they need to do?',
      options: [
        {
          id: 'a',
          label: 'Write three separate test suites using a different API for each browser',
        },
        {
          id: 'b',
          label: 'Configure Chromium, Firefox, and WebKit projects in playwright.config.ts using one TypeScript API',
        },
        {
          id: 'c',
          label: 'Install Selenium WebDriver alongside Playwright to enable Firefox and Safari',
        },
        {
          id: 'd',
          label: 'Run tests in Chromium only, because Playwright does not support WebKit',
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Playwright drives Chromium, Firefox, and WebKit through one unified TypeScript API configured via `projects` in `playwright.config.ts`.',
      sourceLessonId: '0.1',
    },
    {
      id: 'q-0-2',
      prompt:
        'You clone an existing Playwright repository on a fresh laptop, run `npm install`, and execute `npx playwright test`, which immediately fails with "Executable doesn’t exist". What was missed?',
      options: [
        {
          id: 'a',
          label: 'Installing Google Chrome manually from the browser vendor website',
        },
        {
          id: 'b',
          label: 'Running `npx playwright install` to download Playwright’s matched browser binaries',
        },
        {
          id: 'c',
          label: 'Passing `--headed` to download the browser on first launch',
        },
        {
          id: 'd',
          label: 'Renaming `playwright.config.ts` to `playwright.config.json`',
        },
      ],
      correctOptionId: 'b',
      explanation:
        '`npm install` only installs the `@playwright/test` package. You must run `npx playwright install` so Playwright downloads its matched browser builds.',
      sourceLessonId: '0.2',
    },
    {
      id: 'q-0-3',
      prompt:
        'Your config sets `testDir: \'./tests\'`, and you save a new test at `tests/checkout.ts`. Running `npx playwright test` prints "No tests found". Why?',
      codeSnippet: `// playwright.config.ts
export default defineConfig({
  testDir: './tests',
});
// File saved as: tests/checkout.ts`,
      options: [
        {
          id: 'a',
          label: 'Playwright only auto-discovers files ending in `.spec.ts` or `.test.ts` by default',
        },
        {
          id: 'b',
          label: 'TypeScript files must be compiled to `.js` manually before Playwright can find them',
        },
        {
          id: 'c',
          label: 'The `tests/` directory must be named `__tests__/`',
        },
        {
          id: 'd',
          label: 'Every spec file must be named `example.spec.ts`',
        },
      ],
      correctOptionId: 'a',
      explanation:
        'By default, Playwright discovers `*.spec.ts` and `*.test.ts` files inside `testDir`. Renaming `tests/checkout.ts` to `tests/checkout.spec.ts` fixes discovery.',
      sourceLessonId: '0.3',
    },
    {
      id: 'q-0-4',
      prompt:
        'You want to run only the test titled `"login page loads"`. Why does running `npx playwright test -g login page` match zero tests?',
      codeSnippet: `npx playwright test -g login page`,
      options: [
        {
          id: 'a',
          label: 'The `-g` flag only works when `--headed` is also passed',
        },
        {
          id: 'b',
          label: 'Without quotes, `-g` only takes `login` and the shell passes `page` as a separate filename filter',
        },
        {
          id: 'c',
          label: 'Playwright requires `-g` to match a filename rather than a test title',
        },
        {
          id: 'd',
          label: 'The `-g` flag is case-sensitive and rejects lowercase words',
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Wrap multi-word title filters in quotes — `npx playwright test -g "login page"` — so the shell passes the entire phrase as one title pattern to `-g`.',
      sourceLessonId: '0.4',
    },
    {
      id: 'q-0-5',
      prompt:
        'A test fails with the terminal output below. What should you do first?',
      codeSnippet: `Error: Timed out 5000ms waiting for expect(page).toHaveTitle(expected)

Expected string: "My Todo App"
Received string: "Practice Sandbox — To-Do List"`,
      options: [
        {
          id: 'a',
          label: 'Increase `expect.timeout` to 60 seconds because the page timed out',
        },
        {
          id: 'b',
          label: 'Add `await page.waitForTimeout(5000)` before the assertion',
        },
        {
          id: 'c',
          label: 'Compare Expected vs. Received — the page loaded, and the expected title string does not match the real title',
        },
        {
          id: 'd',
          label: 'Reinstall Playwright browsers because the assertion timed out',
        },
      ],
      correctOptionId: 'c',
      explanation:
        'The page already loaded `"Practice Sandbox — To-Do List"`. Playwright retried until timeout because the Expected string never matched Received — fix the mismatch instead of extending timeouts.',
      sourceLessonId: '0.5',
    },
  ],
};
