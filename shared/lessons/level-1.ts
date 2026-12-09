import type { Lesson, LevelQuiz } from '../types.ts';

export const LEVEL_1_LESSONS: Lesson[] = [
  {
    id: '1.1',
    level: 1,
    order: 1,
    title: 'The shape of a test',
    exerciseType: 'fill-in-the-blank',
    estimatedMinutes: 5,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'shape.spec.ts',
    concept:
      'Every Playwright spec follows the same three-part skeleton. First, import `test` and `expect` from `@playwright/test`. Second, register a test case with `test(\'descriptive title\', async ({ page }) => { ... })`, where `{ page }` destructures a fresh browser tab provided automatically by Playwright. Third, write your actions and assertions inside the callback, putting `await` in front of every Playwright call. Because Playwright drives a real browser outside Node.js, navigation, clicks, and web-first assertions all return Promises that must finish before the next line runs.',
    commonMistake: {
      title: 'Forgetting curly braces around { page } in the test callback',
      detail:
        'Writing `async (page) =>` instead of `async ({ page }) =>` binds the entire Playwright fixtures object to `page`, throwing `TypeError: page.goto is not a function`. Always destructure `{ page }` with curly braces.',
    },
    workedExample: {
      filename: 'first-test.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('opens sandbox login page', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page).toHaveTitle('Practice Sandbox — Login');
});`,
      lineNotes: [
        {
          code: "import { test, expect } from '@playwright/test';",
          explanation: 'Imports the test definition function and web-first assertions.',
        },
        {
          code: "test('opens sandbox login page', async ({ page }) => {",
          explanation: 'Registers a named test and destructures the fresh `{ page }` fixture.',
        },
        {
          code: "await page.goto('/practice/login');",
          explanation: 'Navigates to the page and waits for navigation to complete.',
        },
        {
          code: "await expect(page).toHaveTitle('Practice Sandbox — Login');",
          explanation: 'Asserts the document title, retrying automatically until it matches.',
        },
      ],
    },
    exercisePrompt:
      'Fill in the blanks below to assemble a complete Playwright test: (1) destructure `{ page }` in the `async` callback, (2) navigate to `\'/practice/\'` with `await page.goto(...)`, and (3) assert the title is `\'Practice Sandbox — Home\'` with `await expect(page).toHaveTitle(...)`.',
    starterCode: `import { test, expect } from '@playwright/test';

// Complete the three blanks below:
// 1. Destructure \`{ page }\` inside \`async (___) =>\`
// 2. Navigate to '/practice/' with \`await page.goto(...)\`
// 3. Assert the title is 'Practice Sandbox — Home' with \`await expect(page).toHaveTitle(...)\`
test('opens the practice sandbox home page', async () => {
  throw new Error('Fill in { page }, await page.goto("/practice/"), and await expect(page).toHaveTitle(...)');
});
`,
    hint: 'Change `async () =>` to `async ({ page }) =>`, remove the `throw` line, and add `await page.goto(\'/practice/\');` followed by `await expect(page).toHaveTitle(\'Practice Sandbox — Home\');`.',
    solution: `import { test, expect } from '@playwright/test';

test('opens the practice sandbox home page', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle('Practice Sandbox — Home');
});
`,
    whySolutionWorks:
      'Destructuring `{ page }` supplies a fresh browser tab, `await page.goto(\'/practice/\')` waits for the Home page to load, and `await expect(page).toHaveTitle(...)` confirms the loaded title.',
    recap: [
      'Import `test` and `expect` from `@playwright/test` at the top of each spec.',
      'Destructure `{ page }` in `test(\'title\', async ({ page }) => { ... })` to get a clean tab.',
      'Always `await` Playwright actions and web-first assertions.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'imports-test-and-expect',
          kind: 'must-match',
          pattern: "import\\s*\\{[^}]*\\btest\\b[^}]*\\}\\s*from\\s*['\"]@playwright/test['\"]",
          failureMessage: "Keep `import { test, expect } from '@playwright/test';` at the top of the file.",
        },
        {
          id: 'destructures-page-fixture',
          kind: 'must-match',
          pattern: 'async\\s*\\(\\s*\\{\\s*page\\b[^}]*\\}\\s*\\)',
          failureMessage: 'Destructure `{ page }` with curly braces inside `async ({ page }) =>`.',
        },
        {
          id: 'awaits-page-goto',
          kind: 'must-match',
          pattern: 'await\\s+page\\.goto\\s*\\(',
          failureMessage: 'Call `await page.goto(\'/practice/\')` inside your test.',
        },
        {
          id: 'awaits-title-assertion',
          kind: 'must-match',
          pattern: 'await\\s+expect\\s*\\(\\s*page\\s*\\)\\s*\\.toHaveTitle\\s*\\(',
          failureMessage: 'Assert the page title with `await expect(page).toHaveTitle(...)`.',
        },
      ],
      successMessage:
        'Clean test skeleton! You wired up `{ page }`, `await page.goto()`, and `await expect(page).toHaveTitle()`.',
      playwrightFailureHint:
        'Replace the placeholder `throw` line with `await page.goto(\'/practice/\')` and `await expect(page).toHaveTitle(\'Practice Sandbox — Home\')`, and pass `{ page }` into `async ({ page }) =>`.',
    },
  },
  {
    id: '1.2',
    level: 1,
    order: 2,
    title: 'Navigating',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 4,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'navigation.spec.ts',
    concept:
      'Use `await page.goto(path)` to open a page in the current tab. When `baseURL` is configured in `playwright.config.ts`, pass relative paths like `\'/practice/\'` instead of hardcoding `http://localhost:3001` so the same spec works locally, in staging, and in CI. By default, `page.goto()` waits until the browser’s `load` event fires (HTML, stylesheets, scripts, and images ready). When you only need the initial HTML parsed, you can pass `{ waitUntil: \'domcontentloaded\' }`, though the default `load` state fits most tests.',
    commonMistake: {
      title: 'Hardcoding full localhost URLs inside every test',
      detail:
        'Writing `page.goto(\'http://localhost:3001/practice/\')` across dozens of specs ties your suite to one local port. When the app runs on a staging URL or CI port, every test breaks. Set `baseURL` once in `playwright.config.ts` and use relative paths.',
    },
    workedExample: {
      filename: 'navigate.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('opens the login page via relative URL', async ({ page }) => {
  await page.goto('/practice/login', { waitUntil: 'load' });
  await expect(page).toHaveURL(/\\/practice\\/login$/);
});`,
      lineNotes: [
        {
          code: "await page.goto('/practice/login', { waitUntil: 'load' });",
          explanation: 'Combines the relative path with `baseURL` and waits for the `load` event (the default).',
        },
        {
          code: 'await expect(page).toHaveURL(/\\/practice\\/login$/);',
          explanation: 'Confirms the browser landed on the expected path regardless of host or port.',
        },
      ],
    },
    exercisePrompt:
      'The test below navigates to `/practice/login` instead of the Practice Sandbox Home index. Edit `page.goto(...)` to use the relative path `\'/practice/\'` and verify that the URL matches `/\\/practice\\/$/`.',
    starterCode: `import { test, expect } from '@playwright/test';

test('navigates to the sandbox home index', async ({ page }) => {
  // TODO: Navigate to the relative Home route '/practice/'
  await page.goto('/practice/login');

  await expect(page).toHaveURL(/\\/practice\\/$/);
});
`,
    hint: 'Change `\'/practice/login\'` inside `page.goto(...)` to the relative path `\'/practice/\'`.',
    solution: `import { test, expect } from '@playwright/test';

test('navigates to the sandbox home index', async ({ page }) => {
  await page.goto('/practice/');

  await expect(page).toHaveURL(/\\/practice\\/$/);
});
`,
    whySolutionWorks:
      'Playwright resolves `\'/practice/\'` against the runner’s `baseURL`, waits for the `load` event, and confirms the resulting URL ends with `/practice/`.',
    recap: [
      '`await page.goto(\'/path\')` resolves relative paths against `use.baseURL`.',
      'By default, `page.goto()` waits for the `load` state (or `domcontentloaded` when passed in `waitUntil`).',
      'Relative paths keep specs portable between local dev, staging, and CI.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-relative-home-path',
          kind: 'must-match',
          pattern: "page\\.goto\\s*\\(\\s*['\"`]/practice/['\"`]",
          failureMessage: 'Use the relative path `\'/practice/\'` inside `page.goto(...)`.',
        },
        {
          id: 'no-hardcoded-host',
          kind: 'must-not-match',
          pattern: 'https?://',
          failureMessage: 'Use a relative path like `\'/practice/\'` instead of hardcoding a full `http://...` URL.',
        },
        {
          id: 'asserts-url',
          kind: 'must-match',
          pattern: 'toHaveURL\\s*\\(',
          failureMessage: 'Keep the `toHaveURL(...)` assertion to verify navigation.',
        },
      ],
      successMessage:
        'Navigation passed! Your relative `page.goto(\'/practice/\')` resolved cleanly via `baseURL`.',
      playwrightFailureHint:
        'Check the Received URL in the output — update `page.goto(...)` to navigate to `\'/practice/\'`.',
    },
  },
  {
    id: '1.3',
    level: 1,
    order: 3,
    title: 'Your first click',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 4,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'first-click.spec.ts',
    concept:
      'To interact with a page, describe the target the way a user perceives it — by its ARIA role and accessible name — using `page.getByRole()`, then call `.click()`. Anchor links (`<a href="...">`) have the role `\'link\'`, `<button>` elements have the role `\'button\'`, and `<h1>`–`<h6>` titles have the role `\'heading\'`. Before clicking, Playwright automatically waits for the element to appear, become visible, stop moving, and accept clicks — no manual sleeps needed.',
    commonMistake: {
      title: 'Confusing the link role with the button role',
      detail:
        'An `<a href="...">` element always has the ARIA role `link`, even if CSS styles it to look like a button. Calling `page.getByRole(\'button\', { name: \'To-Do List\' })` on a navigation link times out because the element is a `link`, not a `button`.',
    },
    workedExample: {
      filename: 'click-link.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('clicks the Login link from home', async ({ page }) => {
  await page.goto('/practice/');
  await page.getByRole('link', { name: 'Login' }).click();
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
});`,
      lineNotes: [
        {
          code: "await page.goto('/practice/');",
          explanation: 'Starts on the Practice Sandbox Home page.',
        },
        {
          code: "await page.getByRole('link', { name: 'Login' }).click();",
          explanation: 'Finds the `<a>` link named `"Login"` and clicks it once actionable.',
        },
        {
          code: "await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();",
          explanation: 'Confirms the destination page’s `<h1>Sign In</h1>` heading is visible.',
        },
      ],
    },
    exercisePrompt:
      'Starting on `/practice/`, edit the test below so it clicks the `To-Do List` link using `page.getByRole(\'link\', ...)` and confirms the `To-Do List` heading is visible on the To-Do page.',
    starterCode: `import { test, expect } from '@playwright/test';

test('clicks through to the to-do list page', async ({ page }) => {
  await page.goto('/practice/');

  // TODO: Click the 'To-Do List' link instead of 'Login'
  await page.getByRole('link', { name: 'Login' }).click();

  await expect(page.getByRole('heading', { name: 'To-Do List' })).toBeVisible();
});
`,
    hint: 'Change `{ name: \'Login\' }` to `{ name: \'To-Do List\' }` in `page.getByRole(\'link\', ...)`.',
    solution: `import { test, expect } from '@playwright/test';

test('clicks through to the to-do list page', async ({ page }) => {
  await page.goto('/practice/');

  await page.getByRole('link', { name: 'To-Do List' }).click();

  await expect(page.getByRole('heading', { name: 'To-Do List' })).toBeVisible();
});
`,
    whySolutionWorks:
      'On `/practice/`, `page.getByRole(\'link\', { name: \'To-Do List\' })` uniquely matches the top navigation link to `/practice/todo`. After clicking, Playwright waits for the `<h1>To-Do List</h1>` heading to appear.',
    recap: [
      'Locate navigation links with `page.getByRole(\'link\', { name: \'...\' })`.',
      'Call `await locator.click()` — Playwright waits automatically until the element is clickable.',
      'Confirm navigation by asserting the destination page’s heading is visible.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'locates-todo-link',
          kind: 'must-match',
          pattern:
            "getByRole\\s*\\(\\s*['\"`]link['\"`]\\s*,\\s*\\{[^}]*name\\s*:\\s*(['\"`]To-Do List['\"`]|/To-Do List/[a-z]*)[^}]*\\}\\s*\\)",
          failureMessage:
            'Locate the `To-Do List` link with `page.getByRole(\'link\', { name: \'To-Do List\' })`.',
        },
        {
          id: 'calls-click',
          kind: 'must-match',
          pattern: '\\.click\\s*\\(',
          failureMessage: 'Call `.click()` on the link locator to navigate.',
        },
        {
          id: 'asserts-heading',
          kind: 'must-match',
          pattern: "getByRole\\s*\\(\\s*['\"`]heading['\"`]",
          failureMessage: 'Assert that the `To-Do List` heading is visible using `getByRole(\'heading\', ...)`.',
        },
      ],
      successMessage:
        'Nice click! You navigated from Home to `/practice/todo` and verified the heading.',
      playwrightFailureHint:
        'Make sure you click `getByRole(\'link\', { name: \'To-Do List\' })` so the browser lands on the To-Do page.',
    },
  },
  {
    id: '1.4',
    level: 1,
    order: 4,
    title: 'Your first assertion',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 4,
    practicePage: 'shop',
    runnerMode: 'spec',
    filename: 'first-assertion.spec.ts',
    concept:
      'A test without assertions only proves the browser did not crash — assertions prove the application behaved as expected. Two foundational page-level checks are `await expect(page).toHaveTitle(...)` and `await expect(page).toHaveURL(...)`. Both accept either an exact string or a regular expression (such as `/\\/practice\\/shop$/`), and both are **web-first**: Playwright automatically retries them until the page’s title or URL matches or the expect timeout expires.',
    commonMistake: {
      title: 'Passing a partial string instead of a regex to toHaveURL()',
      detail:
        'When given a plain string, `toHaveURL()` checks for a full URL match (resolved against `baseURL`). Passing a bare substring like `toHaveURL(\'shop\')` fails — use a regular expression such as `toHaveURL(/\\/practice\\/shop$/)` whenever you want partial or pattern matching.',
    },
    workedExample: {
      filename: 'page-assertions.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('verifies URL and title on the to-do page', async ({ page }) => {
  await page.goto('/practice/todo');
  await expect(page).toHaveURL(/\\/practice\\/todo$/);
  await expect(page).toHaveTitle('Practice Sandbox — To-Do List');
});`,
      lineNotes: [
        {
          code: "await page.goto('/practice/todo');",
          explanation: 'Opens the target practice page.',
        },
        {
          code: 'await expect(page).toHaveURL(/\\/practice\\/todo$/);',
          explanation: 'Retries until the active URL matches the `/practice/todo` path.',
        },
        {
          code: "await expect(page).toHaveTitle('Practice Sandbox — To-Do List');",
          explanation: 'Retries until the page’s `<title>` matches the expected string.',
        },
      ],
    },
    exercisePrompt:
      'Edit the test below so it navigates to `/practice/shop` and asserts **both** the page URL (matching `/\\/practice\\/shop$/`) and the page title (`\'Practice Sandbox — Shop\'`).',
    starterCode: `import { test, expect } from '@playwright/test';

test('shop page has expected URL and title', async ({ page }) => {
  await page.goto('/practice/shop');

  // TODO: Fix both assertions to match the Test Gear Shop page
  await expect(page).toHaveURL(/\\/practice\\/wrong$/);
  await expect(page).toHaveTitle('Wrong Shop Title');
});
`,
    hint: 'Update the URL regex to `/\\/practice\\/shop$/` and the title string to `\'Practice Sandbox — Shop\'`.',
    solution: `import { test, expect } from '@playwright/test';

test('shop page has expected URL and title', async ({ page }) => {
  await page.goto('/practice/shop');

  await expect(page).toHaveURL(/\\/practice\\/shop$/);
  await expect(page).toHaveTitle('Practice Sandbox — Shop');
});
`,
    whySolutionWorks:
      'Both `toHaveURL` and `toHaveTitle` are retrying web-first assertions. Together they prove the browser reached `/practice/shop` and rendered the expected document title.',
    recap: [
      '`await expect(page).toHaveTitle(...)` verifies the document `<title>` with automatic retries.',
      '`await expect(page).toHaveURL(...)` checks the current URL against a full URL string or regex.',
      'Use regex patterns like `/\\/practice\\/shop$/` for clean, environment-independent URL checks.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'visits-shop',
          kind: 'must-match',
          pattern: "page\\.goto\\s*\\(\\s*['\"`]/practice/shop['\"`]",
          failureMessage: 'Navigate to `/practice/shop` using `page.goto(...)`.',
        },
        {
          id: 'asserts-url',
          kind: 'must-match',
          pattern: 'expect\\s*\\(\\s*page\\s*\\)\\s*\\.toHaveURL\\s*\\(',
          failureMessage: 'Include an `await expect(page).toHaveURL(...)` assertion.',
        },
        {
          id: 'asserts-title',
          kind: 'must-match',
          pattern: 'expect\\s*\\(\\s*page\\s*\\)\\s*\\.toHaveTitle\\s*\\(',
          failureMessage: 'Include an `await expect(page).toHaveTitle(...)` assertion.',
        },
      ],
      successMessage:
        'Both assertions passed! You verified the Shop page’s URL and title together.',
      playwrightFailureHint:
        'Inspect Expected vs. Received for `toHaveURL` and `toHaveTitle` on `/practice/shop`.',
    },
  },
  {
    id: '1.5',
    level: 1,
    order: 5,
    title: 'Test isolation',
    exerciseType: 'predict-then-run',
    estimatedMinutes: 4,
    practicePage: 'login',
    runnerMode: 'spec',
    filename: 'isolation.spec.ts',
    concept:
      'Playwright runs every test inside its own fresh **BrowserContext** — just like opening a clean incognito window. Any cookies, `localStorage`, `sessionStorage`, or cache created during Test 1 are discarded the moment Test 1 finishes, so Test 2 always begins from a blank slate. Creating a new context takes only milliseconds, giving you complete isolation without restarting the browser and preventing one test’s login or form state from silently leaking into the next test.',
    commonMistake: {
      title: 'Assuming Test 2 stays signed in after Test 1 logs in',
      detail:
        'Beginners often put a "login" test at the top of a spec file and expect later tests to inherit that session. Because every test receives a brand-new `BrowserContext`, Test 2 always starts logged out unless it logs in itself or loads saved `storageState`.',
    },
    workedExample: {
      filename: 'isolated-storage.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('test 1 adds an item to localStorage', async ({ page }) => {
  await page.goto('/practice/todo');
  await page.getByLabel('New to-do').fill('Temporary task');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByTestId('todo-count')).toHaveText('3 items left');
});

test('test 2 still starts with the default 2 items', async ({ page }) => {
  await page.goto('/practice/todo');
  await expect(page.getByTestId('todo-count')).toHaveText('2 items left');
});`,
      lineNotes: [
        {
          code: "test('test 1 adds an item to localStorage', ...)",
          explanation: 'Mutates `localStorage` inside Test 1’s private BrowserContext.',
        },
        {
          code: "test('test 2 still starts with the default 2 items', ...)",
          explanation: 'Runs in a brand-new BrowserContext, so `localStorage` starts clean again.',
        },
        {
          code: "await expect(page.getByTestId('todo-count')).toHaveText('2 items left');",
          explanation: 'Passes because Test 1’s added task never leaks into Test 2.',
        },
      ],
    },
    exercisePrompt:
      'Read both tests below. Test 1 signs into `/practice/login` as `qa.engineer` (which sets the `pw_auth` cookie and `localStorage`). Predict what Test 2 will see when it opens `/practice/login` immediately afterward, then click Run to confirm.',
    starterCode: `import { test, expect } from '@playwright/test';

test('first test signs in as qa.engineer', async ({ page }) => {
  await page.goto('/practice/login');
  await page.getByLabel('Username').fill('qa.engineer');
  await page.getByLabel('Password').fill('playwright123');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome, qa.engineer' })).toBeVisible();
});

test('second test visits /practice/login right after', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
});
`,
    predict: {
      question:
        'When the second test visits `/practice/login`, will `qa.engineer` still be logged in?',
      options: [
        {
          id: 'still-logged-in',
          label: 'Yes — both tests live in the same file, so they share cookies and localStorage',
        },
        {
          id: 'fresh-context',
          label:
            'No — each test gets a fresh BrowserContext with empty cookies and storage, so Test 2 sees the Sign In form',
        },
        {
          id: 'cookies-only',
          label: 'Only partially — cookies carry over, while localStorage is cleared',
        },
        {
          id: 'must-sign-out',
          label: 'Test 2 crashes unless Test 1 explicitly clicks Sign Out first',
        },
      ],
      correctOptionId: 'fresh-context',
      explanation:
        'Playwright creates a brand-new BrowserContext for every test. Cookies and `localStorage` from Test 1 are discarded before Test 2 begins, so Test 2 sees the logged-out Sign In form.',
    },
    hint: 'Remember that Playwright gives every test its own fresh BrowserContext — like opening a brand-new incognito window.',
    solution: `import { test, expect } from '@playwright/test';

test('first test signs in as qa.engineer', async ({ page }) => {
  await page.goto('/practice/login');
  await page.getByLabel('Username').fill('qa.engineer');
  await page.getByLabel('Password').fill('playwright123');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome, qa.engineer' })).toBeVisible();
});

test('second test visits /practice/login right after', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
});
`,
    whySolutionWorks:
      'Test 1 logs in and verifies `"Welcome, qa.engineer"`, then Playwright closes its BrowserContext. Test 2 opens `/practice/login` in a fresh context with zero cookies, so `"Sign In"` is visible and both tests pass.',
    recap: [
      'Every test runs in its own fresh `BrowserContext` (like an incognito profile).',
      'Cookies, `localStorage`, and session state never leak from one test to another.',
      'True isolation makes tests safe to reorder, filter, or run in parallel.',
    ],
    checkSpec: {
      exactPassedTests: 2,
      codeChecks: [
        {
          id: 'keeps-both-tests',
          kind: 'must-match',
          pattern: '\\btest\\s*\\(',
          minMatches: 2,
          failureMessage: 'Keep both tests in the file to observe test isolation.',
        },
      ],
      successMessage:
        'Exactly right! Both tests passed because Test 2 started in a clean BrowserContext.',
      playwrightFailureHint:
        'Leave both tests unchanged, select your prediction above, and click Run.',
    },
  },
  {
    id: '1.6',
    level: 1,
    order: 6,
    title: 'Steps and readability',
    exerciseType: 'build-from-scratch',
    estimatedMinutes: 6,
    practicePage: 'todo',
    runnerMode: 'spec',
    filename: 'steps.spec.ts',
    concept:
      'As tests grow beyond a few lines, `await test.step(\'label\', async () => { ... })` groups related commands into named phases such as **Arrive**, **Act**, and **Verify**. Every step appears as a collapsible milestone in Playwright’s HTML report, UI mode, and Trace Viewer. When a multi-step flow fails in CI, a clear step label like `"Add a new to-do item"` tells teammates immediately which stage of the user journey broke instead of forcing them to decipher raw selectors first.',
    commonMistake: {
      title: 'Forgetting to await test.step(...)',
      detail:
        '`test.step()` is async and returns a Promise. Omitting `await` before `test.step(...)` lets subsequent steps overlap or lets the test finish before the step completes, causing race conditions or "Test ended" errors.',
    },
    workedExample: {
      filename: 'login-steps.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('signs in with readable steps', async ({ page }) => {
  await test.step('Arrive on the Login page', async () => {
    await page.goto('/practice/login');
  });

  await test.step('Submit valid credentials', async () => {
    await page.getByLabel('Username').fill('qa.engineer');
    await page.getByLabel('Password').fill('playwright123');
    await page.getByRole('button', { name: 'Sign In' }).click();
  });

  await test.step('Verify the welcome heading appears', async () => {
    await expect(page.getByRole('heading', { name: 'Welcome, qa.engineer' })).toBeVisible();
  });
});`,
      lineNotes: [
        {
          code: "await test.step('Arrive on the Login page', async () => {",
          explanation: 'Labels the navigation phase and awaits completion before continuing.',
        },
        {
          code: "await test.step('Submit valid credentials', async () => {",
          explanation: 'Groups the user’s form actions into one readable report entry.',
        },
        {
          code: "await test.step('Verify the welcome heading appears', async () => {",
          explanation: 'Separates the final assertions so failures clearly indicate verification.',
        },
      ],
    },
    exercisePrompt:
      'Write a complete 3-step **"Arrive, Act, Verify"** test for `/practice/todo` from scratch using `await test.step(...)`:\n1. **Arrive** — open `/practice/todo`\n2. **Act** — fill the `New to-do` input (`page.getByLabel(\'New to-do\')`) with a new task and click the `Add` button\n3. **Verify** — assert that your new task text is visible on the page.',
    starterCode: `import { test, expect } from '@playwright/test';

// Build a 3-step "Arrive, Act, Verify" test on /practice/todo:
// Step 1 (Arrive): Navigate to '/practice/todo'
// Step 2 (Act):    Fill 'New to-do' with a task and click 'Add'
// Step 3 (Verify): Assert your new task is visible
test('adds a to-do item in three clear steps', async ({ page }) => {
  // TODO: Replace this placeholder with three \`await test.step(...)\` blocks
  throw new Error('Write three await test.step(...) blocks: Arrive, Act, and Verify');
});
`,
    hint: 'Use `await test.step(\'...\', async () => { ... })` three times. On `/practice/todo`, fill `page.getByLabel(\'New to-do\')`, click `page.getByRole(\'button\', { name: \'Add\' })`, and assert `await expect(page.getByText(\'Your task\')).toBeVisible()`.',
    solution: `import { test, expect } from '@playwright/test';

test('adds a to-do item in three clear steps', async ({ page }) => {
  await test.step('Arrive on the To-Do List page', async () => {
    await page.goto('/practice/todo');
  });

  await test.step('Add a new to-do item', async () => {
    await page.getByLabel('New to-do').fill('Write readable Playwright steps');
    await page.getByRole('button', { name: 'Add' }).click();
  });

  await test.step('Verify the new item is visible', async () => {
    await expect(page.getByText('Write readable Playwright steps')).toBeVisible();
  });
});
`,
    whySolutionWorks:
      'Three `await test.step(...)` blocks cleanly separate navigation, adding a task, and verifying visibility so both the code and Playwright’s HTML report read like a user story.',
    recap: [
      'Wrap test phases in `await test.step(\'label\', async () => { ... })` for clearer structure.',
      'Step labels appear directly in HTML reports, UI mode, and Trace Viewer timelines.',
      'Always `await` every `test.step(...)` call so steps run strictly in sequence.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-three-awaited-steps',
          kind: 'must-match',
          pattern: 'await\\s+test\\.step\\s*\\(',
          minMatches: 3,
          failureMessage:
            'Include at least 3 `await test.step(...)` blocks (Arrive, Act, Verify) — and make sure each one is awaited.',
        },
        {
          id: 'navigates-to-todo',
          kind: 'must-match',
          pattern: "page\\.goto\\s*\\(\\s*['\"`]/practice/todo['\"`]",
          failureMessage: 'Navigate to `/practice/todo` in your Arrive step.',
        },
        {
          id: 'fills-todo-input',
          kind: 'must-match',
          pattern: '\\.(fill|pressSequentially)\\s*\\(',
          failureMessage: 'Fill the `New to-do` input with a task in your Act step.',
        },
        {
          id: 'submits-todo-item',
          kind: 'must-match',
          pattern: '\\.(click|press)\\s*\\(',
          failureMessage: 'Click the `Add` button (or press Enter) to add the task.',
        },
        {
          id: 'verifies-new-item',
          kind: 'must-match',
          pattern: 'await\\s+expect\\s*\\(',
          failureMessage: 'Add an `await expect(...)` assertion in your Verify step.',
        },
      ],
      successMessage:
        'Well structured! Your 3-step Arrive, Act, Verify test added a to-do item and confirmed it cleanly.',
      playwrightFailureHint:
        'Check that Step 1 opens `/practice/todo`, Step 2 fills `New to-do` and clicks `Add`, and Step 3 asserts the exact same task text is visible.',
    },
  },
  {
    id: '1.7',
    level: 1,
    order: 7,
    title: 'Async without fear',
    exerciseType: 'fix-the-broken-test',
    estimatedMinutes: 5,
    practicePage: 'todo',
    runnerMode: 'spec',
    filename: 'missing-await.spec.ts',
    concept:
      'Because Playwright drives a real browser in another process, methods like `page.goto()`, `locator.click()`, and `page.title()` cannot return values synchronously — they return a **Promise** representing work in flight. Putting `await` in front pauses your test until the Promise resolves to the real result. Forgetting a single `await` is the #1 beginner bug in Playwright: instead of getting a string or waiting for an action, your next line receives an unresolved `Promise` object (or exits early), producing confusing `Received: Promise {}` or `"Test ended"` errors.',
    commonMistake: {
      title: 'Omitting await before async Playwright calls or web-first assertions',
      detail:
        'Leaving off `await` on `page.title()`, `locator.textContent()`, `page.goto()`, or `expect(locator).toBeVisible()` either hands your assertion an unresolved `Promise {}` object or lets the test exit while browser actions are still running, causing cryptic failures or false passes.',
    },
    workedExample: {
      filename: 'async-basics.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('awaits async browser calls properly', async ({ page }) => {
  await page.goto('/practice/todo');

  // With await -> returns the actual string
  const heading = await page.getByRole('heading', { name: 'To-Do List' }).textContent();
  expect(heading).toBe('To-Do List');
});`,
      lineNotes: [
        {
          code: "await page.goto('/practice/todo');",
          explanation: 'Awaits navigation so the page is loaded before querying it.',
        },
        {
          code: "const heading = await page.getByRole('heading', ...).textContent();",
          explanation: 'Awaits the Promise returned by `.textContent()` to obtain the string.',
        },
        {
          code: "expect(heading).toBe('To-Do List');",
          explanation: 'Compares the resolved string against the expected text.',
        },
      ],
    },
    exercisePrompt:
      'Click Run first to observe the classic missing-`await` failure: `page.title()` returned a `Promise` instead of a string. Add the missing `await` so `title` resolves to the real page title and the test passes.',
    starterCode: `import { test, expect } from '@playwright/test';

test('awaits the async page.title() call', async ({ page }) => {
  await page.goto('/practice/todo');

  // BUG: Missing \`await\` — page.title() returns a Promise, not a string!
  const title = page.title();
  expect(title).toBe('Practice Sandbox — To-Do List');
});
`,
    hint: 'Add `await` right before `page.title()` so the line reads `const title = await page.title();`.',
    solution: `import { test, expect } from '@playwright/test';

test('awaits the async page.title() call', async ({ page }) => {
  await page.goto('/practice/todo');

  const title = await page.title();
  expect(title).toBe('Practice Sandbox — To-Do List');
});
`,
    whySolutionWorks:
      'Adding `await` pauses execution until the browser replies with `"Practice Sandbox — To-Do List"`, so `expect(title).toBe(...)` compares two strings instead of a string and a `Promise`.',
    recap: [
      'Nearly every Playwright action, query, and web-first assertion returns a `Promise`.',
      'Prefix async Playwright calls with `await` so values resolve and steps run in order.',
      'When an error shows `Received: Promise {}` or `"Test ended"`, scan every line for a missing `await`.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'awaits-page-title',
          kind: 'must-match',
          pattern: 'await\\s+page\\.title\\s*\\(',
          failureMessage: 'Add `await` directly before `page.title()` so it resolves to a string.',
        },
        {
          id: 'keeps-todo-goto',
          kind: 'must-match',
          pattern: "await\\s+page\\.goto\\s*\\(\\s*['\"`]/practice/todo['\"`]",
          failureMessage: 'Keep `await page.goto(\'/practice/todo\')` before calling `page.title()`.',
        },
      ],
      successMessage:
        'Missing `await` fixed! `await page.title()` resolved the Promise into the real page title string.',
      playwrightFailureHint:
        'Look at the Received value in the console output — it is a Promise object. Add `await` before `page.title()`.',
    },
  },
];

export const LEVEL_1_QUIZ: LevelQuiz = {
  level: 1,
  title: 'Level 1 Check — First tests and basic syntax',
  passingScore: 4,
  questions: [
    {
      id: 'q-1-1',
      prompt: 'Why does the test below crash with `TypeError: page.goto is not a function`?',
      codeSnippet: `test('opens home', async (page) => {
  await page.goto('/practice/');
});`,
      options: [
        {
          id: 'a',
          label: '`page` must be destructured with curly braces: `async ({ page }) =>`',
        },
        {
          id: 'b',
          label: '`page.goto` was renamed to `page.visit` in Playwright',
        },
        {
          id: 'c',
          label: 'The `test` callback cannot be marked `async`',
        },
        {
          id: 'd',
          label: 'You must call `browser.newPage()` manually before `page.goto()`',
        },
      ],
      correctOptionId: 'a',
      explanation:
        'Playwright passes a fixtures object as the first parameter to your test callback. Without curly braces (`{ page }`), `page` receives that whole fixtures object instead of the tab.',
      sourceLessonId: '1.1',
    },
    {
      id: 'q-1-2',
      prompt:
        'Why should specs call `page.goto(\'/practice/\')` instead of `page.goto(\'http://localhost:3001/practice/\')`?',
      options: [
        {
          id: 'a',
          label: 'Playwright throws a syntax error on `http://` URLs',
        },
        {
          id: 'b',
          label: 'Relative paths use `use.baseURL` from `playwright.config.ts`, keeping tests portable across local, staging, and CI environments',
        },
        {
          id: 'c',
          label: 'Relative paths skip waiting for the browser `load` event',
        },
        {
          id: 'd',
          label: 'Full URLs disable Playwright’s automatic retries on assertions',
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Hardcoding `http://localhost:3001` in every test forces mass edits when running against staging or CI. Configuring `use.baseURL` once lets every test use relative paths.',
      sourceLessonId: '1.2',
    },
    {
      id: 'q-1-3',
      prompt:
        'A navigation item is rendered as `<a href="/practice/todo" class="btn">To-Do List</a>`. Why does `page.getByRole(\'button\', { name: \'To-Do List\' }).click()` time out?',
      options: [
        {
          id: 'a',
          label: 'Links cannot be clicked with `.click()` — you must use `.press(\'Enter\')`',
        },
        {
          id: 'b',
          label: 'CSS classes override `getByRole()` matching',
        },
        {
          id: 'c',
          label: 'An `<a href="...">` element has the ARIA role `link`, not `button`, regardless of styling',
        },
        {
          id: 'd',
          label: 'Hyphens in `"To-Do List"` are not allowed inside `getByRole()` names',
        },
      ],
      correctOptionId: 'c',
      explanation:
        'HTML semantics determine ARIA roles: `<a href="...">` is a `link` even when styled like a button. Use `page.getByRole(\'link\', { name: \'To-Do List\' })`.',
      sourceLessonId: '1.3',
    },
    {
      id: 'q-1-4',
      prompt:
        'Test 1 logs in and stores an auth cookie. Test 2 is right below it in the same file and opens the dashboard. What happens when Test 2 runs?',
      options: [
        {
          id: 'a',
          label: 'Test 2 stays logged in because both tests share one browser session in the same file',
        },
        {
          id: 'b',
          label: 'Test 2 starts logged out because Playwright gives every test a fresh, isolated `BrowserContext`',
        },
        {
          id: 'c',
          label: 'Test 2 inherits cookies from Test 1 but loses `localStorage`',
        },
        {
          id: 'd',
          label: 'Playwright automatically merges Test 1 and Test 2 into a single test',
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Every Playwright test runs in its own fresh `BrowserContext` (like an incognito window), so cookies and storage from Test 1 never leak into Test 2.',
      sourceLessonId: '1.5',
    },
    {
      id: 'q-1-5',
      prompt: 'What goes wrong in the snippet below?',
      codeSnippet: `test('checks page title', async ({ page }) => {
  await page.goto('/practice/todo');
  const title = page.title();
  expect(title).toBe('Practice Sandbox — To-Do List');
});`,
      options: [
        {
          id: 'a',
          label: '`page.title()` is missing `await`, so `title` holds an unresolved `Promise` instead of a string',
        },
        {
          id: 'b',
          label: '`page.title()` does not exist on `page`',
        },
        {
          id: 'c',
          label: '`expect(title).toBe(...)` must be awaited whenever comparing two strings',
        },
        {
          id: 'd',
          label: '`page.goto()` must be called after `page.title()`',
        },
      ],
      correctOptionId: 'a',
      explanation:
        'Because `page.title()` is async, omitting `await` assigns a `Promise` object to `title`. Writing `const title = await page.title();` resolves it to the real string.',
      sourceLessonId: '1.7',
    },
  ],
};
