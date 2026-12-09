import type { Lesson, LevelQuiz } from '../types.ts';

export const LEVEL_4_LESSONS: Lesson[] = [
  {
    id: '4.1',
    level: 4,
    order: 1,
    title: 'Web-first assertions',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'delayed',
    runnerMode: 'spec',
    filename: 'web-first-assertions.spec.ts',
    concept:
      'Web-first assertions like `await expect(locator).toBeVisible()`, `toHaveText()`, `toContainText()`, and `toHaveCount()` are built for asynchronous web apps. Instead of inspecting the DOM once and failing while data is still loading, Playwright automatically retries the check until the condition becomes true or the assertion timeout (5 seconds by default) expires. Because they poll the live page for you, you never need manual sleeps before checking a delayed banner or list. Always `await` web-first assertions so Playwright waits for the UI to settle before continuing.',
    commonMistake: {
      title: 'Forgetting await or adding manual sleeps before web-first assertions',
      detail:
        'Web-first assertions return a Promise that retries until the UI settles. Dropping `await` lets the test rush past the check, while adding `page.waitForTimeout()` slows your suite down unnecessarily because `expect(locator)` already waits for the exact moment the DOM updates.',
    },
    workedExample: {
      filename: 'web-first-assertions.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('auto-retries until delayed content arrives', async ({ page }) => {
  await page.goto('/practice/delayed');

  const banner = page.getByTestId('delayed-banner');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('Data loaded');
});`,
      lineNotes: [
        {
          code: "const banner = page.getByTestId('delayed-banner');",
          explanation: 'Creates a lazy locator — the banner does not exist in the DOM yet on initial load.',
        },
        {
          code: 'await expect(banner).toBeVisible();',
          explanation: 'Retries automatically until the banner appears after 600ms, with no manual sleep.',
        },
        {
          code: "await expect(banner).toContainText('Data loaded');",
          explanation: 'Asserts a substring match and retries until the element text contains it.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/delayed`, the delayed banner appears 600ms after load with `"Data loaded successfully"`, and clicking `Load Notifications` renders 3 list items after 500ms. Fix the expected banner text and notification item count using web-first assertions — without adding any `waitForTimeout()` sleep.',
    starterCode: `import { test, expect } from '@playwright/test';

test('waits automatically for delayed banner and notifications', async ({ page }) => {
  await page.goto('/practice/delayed');

  const banner = page.getByTestId('delayed-banner');
  await expect(banner).toBeVisible();
  // TODO 1: Update the expected text to match the delayed banner
  await expect(banner).toHaveText('Loading...');

  await page.getByRole('button', { name: 'Load Notifications' }).click();

  const items = page.getByRole('list', { name: 'Notifications' }).getByRole('listitem');
  // TODO 2: Update the expected count to match all loaded notifications
  await expect(items).toHaveCount(1);
});
`,
    hint: 'Check the delayed banner text (`"Data loaded successfully"`) in the live preview and count how many items appear after clicking `Load Notifications` (`3`).',
    solution: `import { test, expect } from '@playwright/test';

test('waits automatically for delayed banner and notifications', async ({ page }) => {
  await page.goto('/practice/delayed');

  const banner = page.getByTestId('delayed-banner');
  await expect(banner).toBeVisible();
  await expect(banner).toHaveText('Data loaded successfully');

  await page.getByRole('button', { name: 'Load Notifications' }).click();

  const items = page.getByRole('list', { name: 'Notifications' }).getByRole('listitem');
  await expect(items).toHaveCount(3);
});
`,
    whySolutionWorks:
      'Playwright retries `toBeVisible()` and `toHaveText()` until the banner mounts at 600ms, then clicks `Load Notifications` and retries `toHaveCount(3)` until the progress bar swaps to the 3 list items at 500ms.',
    recap: [
      'Web-first assertions (`toBeVisible`, `toHaveText`, `toContainText`, `toHaveCount`) automatically retry until the condition holds.',
      'Always `await` web-first assertions — never wrap them with manual `waitForTimeout()` sleeps.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-to-be-visible',
          kind: 'must-match',
          pattern: 'toBeVisible\\s*\\(',
          failureMessage: 'Use `await expect(banner).toBeVisible()` to wait for the delayed banner.',
        },
        {
          id: 'uses-text-assertion',
          kind: 'must-match',
          pattern: '(toHaveText|toContainText)\\s*\\(',
          failureMessage: 'Verify the delayed banner text with `toHaveText()` or `toContainText()`.',
        },
        {
          id: 'uses-to-have-count',
          kind: 'must-match',
          pattern: 'toHaveCount\\s*\\(',
          failureMessage: 'Use `toHaveCount(3)` to assert the number of loaded notification items.',
        },
        {
          id: 'no-wait-for-timeout',
          kind: 'must-not-match',
          pattern: 'waitForTimeout',
          failureMessage: 'Remove `waitForTimeout()` — web-first assertions wait automatically.',
        },
      ],
      successMessage: 'Nice! Both async UI updates passed with zero manual sleeps.',
      playwrightFailureHint:
        'Inspect the Expected vs. Received text or count in the console output and update the assertions to match the rendered delayed banner and 3 notification items.',
    },
  },
  {
    id: '4.2',
    level: 4,
    order: 2,
    title: 'Page and value assertions',
    exerciseType: 'fix-the-broken-test',
    estimatedMinutes: 5,
    practicePage: 'delayed',
    runnerMode: 'spec',
    filename: 'page-and-value-assertions.spec.ts',
    concept:
      'Page assertions — `await expect(page).toHaveTitle()` and `await expect(page).toHaveURL()` — are web-first and retry automatically while navigation finishes. Generic value assertions like `expect(value).toBe()` and `expect(obj).toEqual()` behave differently: they check a plain JavaScript value once, immediately, with zero retrying. That is right for static numbers or parsed JSON, but breaks on dynamic UI. Calling `expect(await locator.isVisible()).toBe(true)` reads a one-shot boolean before async content finishes rendering. Whenever you check the page or DOM, pass `page` or a `locator` directly to `expect()` so Playwright retries.',
    commonMistake: {
      title: 'Using expect(await locator.isVisible()).toBe(true) on dynamic UI',
      detail:
        '`locator.isVisible()` returns an immediate snapshot boolean without waiting, and `.toBe(true)` never retries. On any element that renders after a delay, it fails immediately instead of waiting. Always write `await expect(locator).toBeVisible()`.',
    },
    workedExample: {
      filename: 'page-and-value-assertions.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('uses retrying page and locator assertions', async ({ page }) => {
  await page.goto('/practice/delayed');

  await expect(page).toHaveTitle(/Delayed & Dynamic/);
  await expect(page).toHaveURL(/\\/practice\\/delayed$/);
  await expect(page.getByTestId('delayed-banner')).toBeVisible();

  // Generic value assertions are for plain data, not async DOM state:
  expect([1, 2, 3]).toEqual([1, 2, 3]);
});`,
      lineNotes: [
        {
          code: 'await expect(page).toHaveTitle(/Delayed & Dynamic/);',
          explanation: 'Retries until the page title matches the regex.',
        },
        {
          code: 'await expect(page).toHaveURL(/\\/practice\\/delayed$/);',
          explanation: 'Retries until the browser URL matches the expected path.',
        },
        {
          code: "await expect(page.getByTestId('delayed-banner')).toBeVisible();",
          explanation: 'Passes the locator directly to `expect()` so Playwright retries instead of snapshotting.',
        },
        {
          code: 'expect([1, 2, 3]).toEqual([1, 2, 3]);',
          explanation: 'Generic `.toBe()` / `.toEqual()` checks plain JavaScript values once, synchronously.',
        },
      ],
    },
    exercisePrompt:
      'This test checks the page title and URL cleanly, then fails immediately because it snapshots `isVisible()` with a non-retrying `.toBe(true)` before the 600ms banner appears. Replace that line with a retrying web-first `toBeVisible()` assertion while keeping the page assertions.',
    starterCode: `import { test, expect } from '@playwright/test';

test('verifies page metadata and delayed banner', async ({ page }) => {
  await page.goto('/practice/delayed');

  await expect(page).toHaveTitle('Practice Sandbox — Delayed & Dynamic');
  await expect(page).toHaveURL(/\\/practice\\/delayed$/);

  // Bug: isVisible() checks the DOM once immediately before the 600ms banner renders
  expect(await page.getByTestId('delayed-banner').isVisible()).toBe(true);
});
`,
    hint: 'Remove `.isVisible()` and `.toBe(true)`, and pass the locator directly into `await expect(page.getByTestId(\'delayed-banner\')).toBeVisible();`.',
    solution: `import { test, expect } from '@playwright/test';

test('verifies page metadata and delayed banner', async ({ page }) => {
  await page.goto('/practice/delayed');

  await expect(page).toHaveTitle('Practice Sandbox — Delayed & Dynamic');
  await expect(page).toHaveURL(/\\/practice\\/delayed$/);

  await expect(page.getByTestId('delayed-banner')).toBeVisible();
});
`,
    whySolutionWorks:
      'Passing the locator straight to `expect(...)` switches from a one-shot boolean comparison to a retrying web-first assertion that waits for the 600ms delayed banner to mount.',
    recap: [
      '`toHaveTitle()` and `toHaveURL()` retry automatically on `page`.',
      'Generic `.toBe()` and `.toEqual()` evaluate once and never retry — reserve them for plain values.',
      'Never write `expect(await locator.isVisible()).toBe(true)` when `await expect(locator).toBeVisible()` exists.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'no-is-visible-snapshot',
          kind: 'must-not-match',
          pattern: 'isVisible\\s*\\(',
          failureMessage: 'Remove the non-retrying `isVisible()` call and assert visibility with `toBeVisible()`.',
        },
        {
          id: 'uses-to-be-visible',
          kind: 'must-match',
          pattern: 'toBeVisible\\s*\\(',
          failureMessage: 'Use `await expect(page.getByTestId(\'delayed-banner\')).toBeVisible()` so Playwright retries.',
        },
        {
          id: 'keeps-to-have-title',
          kind: 'must-match',
          pattern: 'toHaveTitle\\s*\\(',
          failureMessage: 'Keep the `toHaveTitle()` page assertion in the test.',
        },
        {
          id: 'keeps-to-have-url',
          kind: 'must-match',
          pattern: 'toHaveURL\\s*\\(',
          failureMessage: 'Keep the `toHaveURL()` page assertion in the test.',
        },
      ],
      successMessage: 'Fixed! Switching from one-shot `isVisible()` to retrying `toBeVisible()` solved the race cleanly.',
      playwrightFailureHint:
        'Notice `Expected: true, Received: false` — `isVisible()` ran before the 600ms banner mounted. Switch to `await expect(...).toBeVisible()`.',
    },
  },
  {
    id: '4.3',
    level: 4,
    order: 3,
    title: 'State assertions',
    exerciseType: 'fill-in-the-blank',
    estimatedMinutes: 5,
    practicePage: 'delayed',
    runnerMode: 'spec',
    filename: 'state-assertions.spec.ts',
    concept:
      'Interactive controls carry states that matter just as much as their text. Playwright offers dedicated, auto-retrying state assertions for each one: `toBeEnabled()` and `toBeDisabled()` check whether a control can be interacted with; `toBeChecked()` verifies checkboxes and radios; `toBeEditable()` confirms an input is neither disabled nor `readonly`; `toBeEmpty()` verifies an input or container has no value or text; and `toBeFocused()` checks that keyboard focus is currently on the element. Using the exact state matcher yields clear failure diagnostics without hand-rolled attribute checks.',
    commonMistake: {
      title: 'Confusing toBeEnabled() with toBeEditable() on readonly inputs',
      detail:
        'A `readonly` input is still enabled (so `toBeEnabled()` passes), yet users cannot type into it. Use `toBeEditable()` when verifying that a field actually accepts typed input, and remember to call `.focus()` or `.click()` before asserting `toBeFocused()`.',
    },
    workedExample: {
      filename: 'state-assertions.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('checks interactive control states', async ({ page }) => {
  await page.goto('/practice/delayed');

  await expect(page.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
  await expect(page.getByLabel('Auto-save enabled')).toBeChecked();

  const search = page.getByLabel('Quick Search');
  await search.focus();
  await expect(search).toBeFocused();
});`,
      lineNotes: [
        {
          code: "await expect(page.getByRole('button', { name: 'Save Changes' })).toBeEnabled();",
          explanation: 'Confirms the button is interactive and not disabled.',
        },
        {
          code: "await expect(page.getByLabel('Auto-save enabled')).toBeChecked();",
          explanation: 'Confirms the checkbox is currently toggled on.',
        },
        {
          code: 'await search.focus();',
          explanation: 'Moves keyboard focus onto the Quick Search input.',
        },
        {
          code: 'await expect(search).toBeFocused();',
          explanation: 'Verifies that the browser active element is the Quick Search input.',
        },
      ],
    },
    exercisePrompt:
      'In the State Playground on `/practice/delayed`, replace all 6 placeholder assertions so each control uses its matching state assertion: `Save Changes` (`toBeEnabled`), `Delete Workspace` (`toBeDisabled`), `Auto-save enabled` (`toBeChecked`), `Display Name` (`toBeEditable`), `Notes` (`toBeEmpty`), and `Quick Search` after `.focus()` (`toBeFocused`).',
    starterCode: `import { test, expect } from '@playwright/test';

test('matches all six control states on the delayed page', async ({ page }) => {
  await page.goto('/practice/delayed');

  // Fill in the matching state assertion on each line:
  // toBeEnabled, toBeDisabled, toBeChecked, toBeEditable, toBeEmpty, toBeFocused

  // 1. "Save Changes" button is active and clickable
  await expect(page.getByRole('button', { name: 'Save Changes' })).toBeHidden();

  // 2. "Delete Workspace" button is disabled
  await expect(page.getByRole('button', { name: 'Delete Workspace' })).toBeHidden();

  // 3. "Auto-save enabled" checkbox starts checked
  await expect(page.getByLabel('Auto-save enabled')).toBeHidden();

  // 4. "Display Name" input accepts typed text
  await expect(page.getByLabel('Display Name')).toBeHidden();

  // 5. "Notes" textarea starts blank
  await expect(page.getByLabel('Notes')).toBeHidden();

  // 6. Focus "Quick Search" and confirm it holds focus
  const quickSearch = page.getByLabel('Quick Search');
  await quickSearch.focus();
  await expect(quickSearch).toBeHidden();
});
`,
    hint: 'Replace the six `.toBeHidden()` placeholders in order with `.toBeEnabled()`, `.toBeDisabled()`, `.toBeChecked()`, `.toBeEditable()`, `.toBeEmpty()`, and `.toBeFocused()`.',
    solution: `import { test, expect } from '@playwright/test';

test('matches all six control states on the delayed page', async ({ page }) => {
  await page.goto('/practice/delayed');

  await expect(page.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Delete Workspace' })).toBeDisabled();
  await expect(page.getByLabel('Auto-save enabled')).toBeChecked();
  await expect(page.getByLabel('Display Name')).toBeEditable();
  await expect(page.getByLabel('Notes')).toBeEmpty();

  const quickSearch = page.getByLabel('Quick Search');
  await quickSearch.focus();
  await expect(quickSearch).toBeFocused();
});
`,
    whySolutionWorks:
      'Each matcher targets the exact DOM state of its control on `/practice/delayed` — enabled, disabled, checked, editable, empty, and focused — and automatically retries if state updates asynchronously.',
    recap: [
      'Use `toBeEnabled()` / `toBeDisabled()` for clickability and `toBeEditable()` to confirm an input is writable (not `readonly`).',
      'Use `toBeChecked()`, `toBeEmpty()`, and `toBeFocused()` to assert form control state directly.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-to-be-enabled',
          kind: 'must-match',
          pattern: 'toBeEnabled\\s*\\(',
          failureMessage: 'Use `toBeEnabled()` to assert that `Save Changes` is enabled.',
        },
        {
          id: 'uses-to-be-disabled',
          kind: 'must-match',
          pattern: 'toBeDisabled\\s*\\(',
          failureMessage: 'Use `toBeDisabled()` to assert that `Delete Workspace` is disabled.',
        },
        {
          id: 'uses-to-be-checked',
          kind: 'must-match',
          pattern: 'toBeChecked\\s*\\(',
          failureMessage: 'Use `toBeChecked()` to assert that `Auto-save enabled` is checked.',
        },
        {
          id: 'uses-to-be-editable',
          kind: 'must-match',
          pattern: 'toBeEditable\\s*\\(',
          failureMessage: 'Use `toBeEditable()` to assert that `Display Name` is editable.',
        },
        {
          id: 'uses-to-be-empty',
          kind: 'must-match',
          pattern: 'toBeEmpty\\s*\\(',
          failureMessage: 'Use `toBeEmpty()` to assert that `Notes` starts empty.',
        },
        {
          id: 'uses-to-be-focused',
          kind: 'must-match',
          pattern: 'toBeFocused\\s*\\(',
          failureMessage: 'Use `toBeFocused()` to assert that `Quick Search` received focus.',
        },
      ],
      successMessage: 'All 6 Playwright state assertions passed!',
      playwrightFailureHint:
        'Replace each `.toBeHidden()` placeholder with the exact state matcher named in the prompt.',
    },
  },
  {
    id: '4.4',
    level: 4,
    order: 4,
    title: 'Attribute, class, and value assertions',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 6,
    practicePage: 'delayed',
    runnerMode: 'spec',
    filename: 'attribute-class-value.spec.ts',
    concept:
      'Sometimes an action changes an element’s attributes, classes, computed styling, or input value rather than its label text. Playwright provides four retrying assertions for these details: `toHaveAttribute(name, value)` inspects HTML attributes such as `data-state` or `href`; `toHaveClass()` checks the element’s CSS classes (pass a regex like `/is-active/` to match a single class among several); `toHaveValue()` verifies an input or select’s current value (`toHaveValues()` checks multi-select arrays); and `toHaveCSS(property, value)` checks browser-computed styles, where colors resolve as `rgb(...)` strings rather than hex codes.',
    commonMistake: {
      title: 'Passing a single class string to toHaveClass() or hex colors to toHaveCSS()',
      detail:
        '`toHaveClass(\'is-active\')` checks the entire `class` attribute for exact equality, so it fails on `class="status-pill is-active"` — use a regex like `/is-active/` instead. Likewise, `toHaveCSS(\'background-color\', ...)` compares browser-computed `rgb(...)` values, never hex strings like `#059669`.',
    },
    workedExample: {
      filename: 'attribute-class-value.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('inspects initial idle attribute, class, CSS, and value', async ({ page }) => {
  await page.goto('/practice/delayed');

  const toggleBtn = page.getByRole('button', { name: 'Toggle Active' });
  await expect(toggleBtn).toHaveAttribute('data-state', 'idle');
  await expect(toggleBtn).toHaveClass(/status-pill/);
  await expect(toggleBtn).toHaveCSS('background-color', 'rgb(226, 232, 240)');
  await expect(page.getByLabel('Status Value')).toHaveValue('idle');
});`,
      lineNotes: [
        {
          code: "await expect(toggleBtn).toHaveAttribute('data-state', 'idle');",
          explanation: 'Verifies the custom `data-state` HTML attribute equals `"idle"`.',
        },
        {
          code: 'await expect(toggleBtn).toHaveClass(/status-pill/);',
          explanation: 'Uses a regex so matching one class succeeds even when other classes are present.',
        },
        {
          code: "await expect(toggleBtn).toHaveCSS('background-color', 'rgb(226, 232, 240)');",
          explanation: 'Checks the browser-computed `background-color` in `rgb(...)` format.',
        },
        {
          code: "await expect(page.getByLabel('Status Value')).toHaveValue('idle');",
          explanation: 'Reads the current `.value` of the `Status Value` input field.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/delayed`, clicking `Toggle Active` updates `data-state` to `"active"`, adds the `is-active` class, turns the button background green (`rgb(5, 150, 105)`), and sets the `Status Value` input to `"active"`. Update all four assertions so they verify the active state cleanly.',
    starterCode: `import { test, expect } from '@playwright/test';

test('verifies attribute, class, CSS color, and value after toggle', async ({ page }) => {
  await page.goto('/practice/delayed');

  const toggleBtn = page.getByRole('button', { name: 'Toggle Active' });
  const statusInput = page.getByLabel('Status Value');

  await toggleBtn.click();

  // TODO: Fix all four assertions to match the active state
  await expect(toggleBtn).toHaveAttribute('data-state', 'idle');
  await expect(toggleBtn).toHaveClass('is-active');
  await expect(toggleBtn).toHaveCSS('background-color', '#059669');
  await expect(statusInput).toHaveValue('idle');
});
`,
    hint: 'Change `data-state` and `toHaveValue` to `\'active\'`, match the class with a regex `/is-active/` (because `status-pill` is also present), and use computed `\'rgb(5, 150, 105)\'` in `toHaveCSS()`.',
    solution: `import { test, expect } from '@playwright/test';

test('verifies attribute, class, CSS color, and value after toggle', async ({ page }) => {
  await page.goto('/practice/delayed');

  const toggleBtn = page.getByRole('button', { name: 'Toggle Active' });
  const statusInput = page.getByLabel('Status Value');

  await toggleBtn.click();

  await expect(toggleBtn).toHaveAttribute('data-state', 'active');
  await expect(toggleBtn).toHaveClass(/is-active/);
  await expect(toggleBtn).toHaveCSS('background-color', 'rgb(5, 150, 105)');
  await expect(statusInput).toHaveValue('active');
});
`,
    whySolutionWorks:
      'After clicking `Toggle Active`, `toHaveClass(/is-active/)` matches `"status-pill is-active"`, `toHaveCSS` compares the computed `rgb(5, 150, 105)` color, and `toHaveAttribute` / `toHaveValue` confirm `"active"`.',
    recap: [
      'Use `toHaveAttribute()`, `toHaveClass()`, `toHaveValue()` / `toHaveValues()`, and `toHaveCSS()` for metadata, styling, and input values.',
      'Pass a regex like `/is-active/` to `toHaveClass()` when an element carries multiple classes.',
      'Compare colors in `toHaveCSS()` using computed `rgb(...)` values rather than hex strings.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-to-have-attribute',
          kind: 'must-match',
          pattern: 'toHaveAttribute\\s*\\(',
          failureMessage: 'Keep `toHaveAttribute()` to verify `data-state="active"`.',
        },
        {
          id: 'uses-to-have-class',
          kind: 'must-match',
          pattern: 'toHaveClass\\s*\\(',
          failureMessage: 'Keep `toHaveClass()` to verify the `is-active` class.',
        },
        {
          id: 'uses-to-have-css',
          kind: 'must-match',
          pattern: 'toHaveCSS\\s*\\(',
          failureMessage: 'Keep `toHaveCSS()` to verify `background-color` is `rgb(5, 150, 105)`.',
        },
        {
          id: 'uses-to-have-value',
          kind: 'must-match',
          pattern: 'toHaveValue\\s*\\(',
          failureMessage: 'Keep `toHaveValue()` to verify the `Status Value` input is `"active"`.',
        },
      ],
      successMessage: 'Great work! Attribute, class, computed CSS color, and input value all verified.',
      playwrightFailureHint:
        'Check two classic Playwright details: `toHaveClass` needs `/is-active/` (or `"status-pill is-active"`) and `toHaveCSS` expects `"rgb(5, 150, 105)"`, not a hex color.',
    },
  },
  {
    id: '4.5',
    level: 4,
    order: 5,
    title: 'How auto-waiting works',
    exerciseType: 'predict-then-run',
    estimatedMinutes: 4,
    practicePage: 'delayed',
    runnerMode: 'spec',
    filename: 'auto-waiting.spec.ts',
    concept:
      'Before Playwright executes an action like `.click()`, it runs built-in actionability checks on the target element. For a click, the element must be attached to the DOM, visible, stable (not moving or animating), enabled, and receiving events — meaning no loading overlay or modal is intercepting pointer clicks on top of it. If any check does not pass yet, Playwright automatically waits and retries until the element becomes actionable or the timeout expires. That is why clicking a button briefly covered by a spinner succeeds without manual sleeps.',
    commonMistake: {
      title: 'Bypassing actionability checks with { force: true } instead of letting Playwright wait',
      detail:
        'Passing `{ force: true }` to `.click()` disables visibility, stability, and hit-target checks. If a loading overlay still blocks the button, `force: true` clicks at the wrong moment or hides a real bug where users cannot click the button at all.',
    },
    workedExample: {
      filename: 'auto-waiting.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('Playwright checks actionability before clicking', async ({ page }) => {
  await page.goto('/practice/delayed');

  // Auto-waits until attached, visible, stable, enabled, and unobstructed:
  await page.getByRole('button', { name: 'Confirm Action' }).click();

  await expect(page.getByTestId('confirm-result')).toHaveText('Action confirmed!');
});`,
      lineNotes: [
        {
          code: "await page.getByRole('button', { name: 'Confirm Action' }).click();",
          explanation: 'Checks hit-target visibility and waits while the loading overlay covers the button, then clicks once clear.',
        },
        {
          code: "await expect(page.getByTestId('confirm-result')).toHaveText('Action confirmed!');",
          explanation: 'Verifies the click actually reached the button and triggered its handler.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/delayed`, a pointer-blocking loading overlay covers the `Confirm Action` button for 700ms after page load. Read the test below (notice there is no sleep and no wait for the spinner), predict what happens, then click Run to confirm.',
    starterCode: `import { test, expect } from '@playwright/test';

test('auto-waits for spinner overlay to clear before clicking', async ({ page }) => {
  await page.goto('/practice/delayed');

  // A pointer-blocking spinner overlay covers this button for 700ms after load.
  // Notice there is NO sleep and NO manual wait for the spinner!
  await page.getByRole('button', { name: 'Confirm Action' }).click();

  await expect(page.getByTestId('confirm-result')).toHaveText('Action confirmed!');
});
`,
    predict: {
      question:
        'A loading spinner overlay blocks pointer events on "Confirm Action" for 700ms after page load. What happens when this test calls `.click()` immediately with no sleep?',
      options: [
        {
          id: 'fails-immediately',
          label: 'It fails immediately because the spinner overlay intercepts the click.',
        },
        {
          id: 'passes-auto-wait',
          label:
            'It passes — Playwright detects the spinner overlay blocking pointer events and automatically waits until the button can receive clicks.',
        },
        {
          id: 'clicks-overlay',
          label: 'It clicks the spinner overlay instead and times out waiting for "Action confirmed!".',
        },
        {
          id: 'requires-force',
          label: 'It refuses to click unless `{ force: true }` is passed.',
        },
      ],
      correctOptionId: 'passes-auto-wait',
      explanation:
        'Playwright runs a "receiving events" hit-target check before dispatching the click. It detects the spinner overlay covering the button, waits automatically, and clicks "Confirm Action" the moment the overlay disappears at 700ms.',
    },
    hint: 'Think about Playwright’s five actionability checks: attached, visible, stable, enabled, and receiving events.',
    solution: `import { test, expect } from '@playwright/test';

test('auto-waits for spinner overlay to clear before clicking', async ({ page }) => {
  await page.goto('/practice/delayed');

  await page.getByRole('button', { name: 'Confirm Action' }).click();

  await expect(page.getByTestId('confirm-result')).toHaveText('Action confirmed!');
});
`,
    whySolutionWorks:
      'Playwright’s hit-target check sees `#spinner-overlay` intercepting pointer events on `#confirm-action-btn` and retries until the overlay is removed at 700ms, then clicks cleanly.',
    recap: [
      'Before clicking, Playwright verifies the target is attached, visible, stable, enabled, and receiving pointer events.',
      'Overlays and loading spinners are handled automatically — avoid `{ force: true }` and manual sleeps.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'clicks-confirm-action',
          kind: 'must-match',
          pattern: 'Confirm Action',
          failureMessage: 'Keep the test clicking the `Confirm Action` button.',
        },
        {
          id: 'no-force-click',
          kind: 'must-not-match',
          pattern: 'force\\s*:\\s*true',
          failureMessage: 'Do not pass `{ force: true }` — let Playwright auto-wait for the overlay to clear.',
        },
        {
          id: 'no-wait-for-timeout',
          kind: 'must-not-match',
          pattern: 'waitForTimeout',
          failureMessage: 'Do not add `waitForTimeout()` — auto-waiting already waits for the spinner.',
        },
      ],
      successMessage: 'Spot on! Auto-waiting waited out the 700ms spinner overlay and clicked cleanly.',
      playwrightFailureHint:
        'Reset the starter code if needed and choose your prediction above before running.',
    },
  },
  {
    id: '4.6',
    level: 4,
    order: 6,
    title: 'Timeouts, without sleeps',
    exerciseType: 'fix-the-broken-test',
    estimatedMinutes: 6,
    practicePage: 'delayed',
    runnerMode: 'spec',
    filename: 'no-sleeps.spec.ts',
    concept:
      'Playwright separates two timeouts: the **test timeout** (30 seconds by default, configured via `timeout` in `playwright.config.ts` or `test.setTimeout()`) caps the whole test, while the **expect timeout** (5 seconds by default, set via `expect: { timeout }` or `{ timeout }` on one assertion) caps how long a single assertion retries. Fixed sleeps like `await page.waitForTimeout(200)` are an anti-pattern: too short and the test fails on slower machines; too long and every run wastes time unnecessarily. Delete sleeps and rely on retrying assertions that move on the instant the UI is ready.',
    commonMistake: {
      title: 'Using page.waitForTimeout() to paper over timing races',
      detail:
        'Fixed sleeps create a lose-lose trap: short sleeps flake whenever CI slows down, and long sleeps inflate suite runtime even when the app responds fast. Replace `page.waitForTimeout()` with a retrying web-first assertion (raising `{ timeout }` only for genuinely slow operations).',
    },
    workedExample: {
      filename: 'no-sleeps.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('waits with a web-first assertion instead of waitForTimeout', async ({ page }) => {
  await page.goto('/practice/delayed');
  await page.getByRole('button', { name: 'Fetch Report' }).click();

  // Retries until the text arrives — optional per-assertion timeout if an endpoint is slow:
  await expect(page.getByTestId('report-status')).toContainText('100% passed', {
    timeout: 8_000,
  });
});`,
      lineNotes: [
        {
          code: "await page.getByRole('button', { name: 'Fetch Report' }).click();",
          explanation: 'Triggers the 650ms async report load with no fixed sleep after it.',
        },
        {
          code: "await expect(page.getByTestId('report-status')).toContainText('100% passed', {",
          explanation: 'Retries until `report-status` mounts and contains `"100% passed"`.',
        },
        {
          code: '  timeout: 8_000,',
          explanation: 'Optionally adjusts just this assertion’s timeout ceiling without ever sleeping longer than needed.',
        },
      ],
    },
    exercisePrompt:
      'This flaky test clicks `Fetch Report` on `/practice/delayed`, sleeps for `200ms` (shorter than the 650ms reveal), and reads `textContent()` once — failing every time. Delete `page.waitForTimeout()` and replace the snapshot read with `await expect(page.getByTestId(\'report-status\')).toContainText(\'100% passed\')`. The runner executes your fix **3 consecutive times** to prove it is rock-solid.',
    starterCode: `import { test, expect } from '@playwright/test';

test('fetches report reliably without fixed sleeps', async ({ page }) => {
  await page.goto('/practice/delayed');

  await page.getByRole('button', { name: 'Fetch Report' }).click();

  // Bug: fixed sleep is too short for the 650ms report, and textContent() + toContain() never retries
  await page.waitForTimeout(200);
  const reportText = await page.locator('#report-slot').textContent();
  expect(reportText).toContain('100% passed');
});
`,
    hint: 'Delete the `waitForTimeout(200)`, `textContent()`, and `expect(reportText)` lines, and replace them with `await expect(page.getByTestId(\'report-status\')).toContainText(\'100% passed\');`.',
    solution: `import { test, expect } from '@playwright/test';

test('fetches report reliably without fixed sleeps', async ({ page }) => {
  await page.goto('/practice/delayed');

  await page.getByRole('button', { name: 'Fetch Report' }).click();

  await expect(page.getByTestId('report-status')).toContainText('100% passed');
});
`,
    whySolutionWorks:
      'Without `waitForTimeout()`, `toContainText()` retries until `report-status` appears at 650ms and passes immediately on all 3 consecutive `--repeat-each=3` runs.',
    recap: [
      'Test timeout (default 30s) caps the entire test; expect timeout (default 5s) caps one retrying assertion.',
      'Never use `page.waitForTimeout()` — delete fixed sleeps and let web-first assertions wait only as long as the page needs.',
      'Running a fixed test multiple times (`--repeat-each`) verifies you eliminated the underlying race.',
    ],
    checkSpec: {
      minPassedTests: 3,
      repeatEach: 3,
      codeChecks: [
        {
          id: 'no-wait-for-timeout',
          kind: 'must-not-match',
          pattern: 'waitForTimeout',
          failureMessage: 'Delete `page.waitForTimeout()` — fixed sleeps are an anti-pattern.',
        },
        {
          id: 'no-text-content-snapshot',
          kind: 'must-not-match',
          pattern: 'textContent\\s*\\(',
          failureMessage: 'Remove the one-shot `textContent()` read and assert directly on the locator.',
        },
        {
          id: 'uses-retrying-text-assertion',
          kind: 'must-match',
          pattern: '(toContainText|toHaveText)\\s*\\(',
          failureMessage: 'Use `toContainText()` or `toHaveText()` on `page.getByTestId(\'report-status\')`.',
        },
      ],
      successMessage: 'Rock-solid! Your sleep-free test passed 3 consecutive runs with 0 flakes.',
      playwrightFailureHint:
        'At 200ms the slot still says "Fetching report...". Delete `waitForTimeout()` and assert directly on `page.getByTestId(\'report-status\')` with `toContainText(\'100% passed\')`.',
    },
  },
  {
    id: '4.7',
    level: 4,
    order: 7,
    title: 'Soft assertions and negation',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'delayed',
    runnerMode: 'spec',
    filename: 'soft-and-negation.spec.ts',
    concept:
      'Normally, the first failing `expect()` stops the test right away, hiding every broken assertion below it. `expect.soft(locator)` instead records each failure and continues executing the rest of the test so you see all broken checks in a single run, while still failing the test at the end. To assert the opposite of any web-first matcher, chain `.not` before it — such as `await expect(locator).not.toBeVisible()`. Negated web-first assertions still retry automatically until the element is absent or hidden, making `.not.toBeVisible()` far more reliable than checking `isVisible() === false` once.',
    commonMistake: {
      title: 'Using expect.soft() before dependent actions or forgetting await on .not assertions',
      detail:
        'Soft assertions keep running after a failure, so avoid `expect.soft()` when later clicks depend on that element being present. And because `.not.toBeVisible()` is still an async retrying assertion, omitting `await` lets the test skip the check.',
    },
    workedExample: {
      filename: 'soft-and-negation.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('collects multiple dashboard checks and asserts absence', async ({ page }) => {
  await page.goto('/practice/delayed');

  await expect.soft(page.getByTestId('health-env')).toHaveText('Staging');
  await expect.soft(page.getByTestId('health-status')).toHaveText('Healthy');

  await expect(page.getByTestId('error-banner')).not.toBeVisible();
});`,
      lineNotes: [
        {
          code: "await expect.soft(page.getByTestId('health-env')).toHaveText('Staging');",
          explanation: 'Records any mismatch without aborting the remaining checks below it.',
        },
        {
          code: "await expect.soft(page.getByTestId('health-status')).toHaveText('Healthy');",
          explanation: 'Still executes even if the previous soft assertion failed.',
        },
        {
          code: "await expect(page.getByTestId('error-banner')).not.toBeVisible();",
          explanation: 'Negates `toBeVisible()` with `.not` while retaining full web-first retry behavior.',
        },
      ],
    },
    exercisePrompt:
      'In the System Health Panel on `/practice/delayed`, convert the three health checks (`health-env` = `"Staging"`, `health-version` = `"2.4.0"`, `health-status` = `"Healthy"`) to `expect.soft(...)` with the real values, and negate the `error-banner` check with `.not.toBeVisible()` to confirm no error alert is shown.',
    starterCode: `import { test, expect } from '@playwright/test';

test('checks system health panel with soft assertions and negation', async ({ page }) => {
  await page.goto('/practice/delayed');

  // TODO 1: Convert all three checks to expect.soft(...) and fix the expected values
  // (health-env: 'Staging', health-version: '2.4.0', health-status: 'Healthy')
  await expect(page.getByTestId('health-env')).toHaveText('Production');
  await expect(page.getByTestId('health-version')).toHaveText('1.0.0');
  await expect(page.getByTestId('health-status')).toHaveText('Degraded');

  // TODO 2: Negate this check with .not to assert the error banner stays hidden
  await expect(page.getByTestId('error-banner')).toBeVisible();
});
`,
    hint: 'Change the first three `expect(` calls to `expect.soft(` with `\'Staging\'`, `\'2.4.0\'`, and `\'Healthy\'`, then change `.toBeVisible()` on `error-banner` to `.not.toBeVisible()`.',
    solution: `import { test, expect } from '@playwright/test';

test('checks system health panel with soft assertions and negation', async ({ page }) => {
  await page.goto('/practice/delayed');

  await expect.soft(page.getByTestId('health-env')).toHaveText('Staging');
  await expect.soft(page.getByTestId('health-version')).toHaveText('2.4.0');
  await expect.soft(page.getByTestId('health-status')).toHaveText('Healthy');

  await expect(page.getByTestId('error-banner')).not.toBeVisible();
});
`,
    whySolutionWorks:
      'The three `expect.soft()` assertions verify every field of the System Health Panel without short-circuiting each other, and `.not.toBeVisible()` confirms the `hidden` error alert never appears.',
    recap: [
      '`expect.soft()` collects multiple assertion failures in one run instead of aborting on the first mismatch.',
      'Chain `.not` before any web-first matcher (like `.not.toBeVisible()`) to assert absence with auto-retrying.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-expect-soft',
          kind: 'must-match',
          pattern: 'expect\\.soft\\s*\\(',
          minMatches: 3,
          failureMessage:
            'Use `expect.soft(...)` on all 3 System Health Panel assertions (`health-env`, `health-version`, `health-status`).',
        },
        {
          id: 'uses-not-to-be-visible',
          kind: 'must-match',
          pattern: '\\.not\\.toBeVisible\\s*\\(',
          failureMessage: 'Use `.not.toBeVisible()` to confirm the `error-banner` is hidden.',
        },
      ],
      successMessage: 'Level 4 complete! You checked all health fields with `expect.soft()` and verified absence with `.not.toBeVisible()`.',
      playwrightFailureHint:
        'Update the three health expectations to `"Staging"`, `"2.4.0"`, and `"Healthy"` using `expect.soft()`, and assert `error-banner` with `.not.toBeVisible()`.',
    },
  },
];

export const LEVEL_4_QUIZ: LevelQuiz = {
  level: 4,
  title: 'Level 4 Check — Assertions & Auto-Waiting',
  passingScore: 4,
  questions: [
    {
      id: 'q4-1',
      prompt:
        'A banner mounts into the DOM 600ms after navigation. Why does the assertion below fail deterministically?',
      codeSnippet: `await page.goto('/practice/delayed');
expect(await page.getByTestId('delayed-banner').isVisible()).toBe(true);`,
      options: [
        {
          id: 'a',
          label: '`getByTestId()` cannot locate elements added dynamically via JavaScript.',
        },
        {
          id: 'b',
          label:
            '`isVisible()` returns an immediate snapshot boolean and `.toBe(true)` does not retry — use `await expect(locator).toBeVisible()`.',
        },
        {
          id: 'c',
          label: 'Playwright requires `page.waitForTimeout(1000)` before any visibility check.',
        },
        {
          id: 'd',
          label: '`toBe(true)` only works with `expect.soft()`.',
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Generic value assertions like `.toBe(true)` evaluate a plain boolean once without retrying. Passing the locator directly to `await expect(locator).toBeVisible()` enables web-first auto-retrying.',
      sourceLessonId: '4.2',
    },
    {
      id: 'q4-2',
      prompt:
        'An active button has `class="status-pill is-active"` and CSS `background-color: #059669` (`rgb(5, 150, 105)`). Which pair of assertions will pass?',
      options: [
        {
          id: 'a',
          label:
            "`toHaveClass('is-active')` and `toHaveCSS('background-color', '#059669')`",
        },
        {
          id: 'b',
          label:
            "`toHaveClass(/is-active/)` and `toHaveCSS('background-color', 'rgb(5, 150, 105)')`",
        },
        {
          id: 'c',
          label:
            "`toHaveClass('is-active')` and `toHaveCSS('background-color', 'rgb(5, 150, 105)')`",
        },
        {
          id: 'd',
          label:
            "`toHaveClass(/is-active/)` and `toHaveCSS('background-color', '#059669')`",
        },
      ],
      correctOptionId: 'b',
      explanation:
        '`toHaveClass()` matches the entire `class` string when given a plain string, so use a regex `/is-active/` when multiple classes exist. `toHaveCSS()` compares browser-computed `rgb(...)` values rather than hex codes.',
      sourceLessonId: '4.4',
    },
    {
      id: 'q4-3',
      prompt:
        'A loading spinner briefly covers a "Confirm Action" button for 700ms after load. What is the best way to click it in Playwright?',
      options: [
        {
          id: 'a',
          label: 'Call `.click({ force: true })` so Playwright ignores the spinner.',
        },
        {
          id: 'b',
          label: 'Add `await page.waitForTimeout(1000)` before calling `.click()`.',
        },
        {
          id: 'c',
          label:
            'Call `await button.click()` normally and let Playwright’s hit-target actionability checks wait until the spinner disappears.',
        },
        {
          id: 'd',
          label: 'Dispatch a click via `page.evaluate()` so the overlay is bypassed.',
        },
      ],
      correctOptionId: 'c',
      explanation:
        'Playwright automatically checks that the target is visible, stable, enabled, and receiving pointer events before clicking. `{ force: true }` skips those safety checks and can mask real UI bugs.',
      sourceLessonId: '4.5',
    },
    {
      id: 'q4-4',
      prompt:
        'Why is `await page.waitForTimeout(500)` considered an anti-pattern in Playwright suites?',
      options: [
        {
          id: 'a',
          label:
            'Short sleeps flake whenever CI is slower, while long sleeps waste time on every fast run — web-first assertions wait only as long as needed.',
        },
        {
          id: 'b',
          label: '`page.waitForTimeout()` throws a syntax error in TypeScript strict mode.',
        },
        {
          id: 'c',
          label: 'Playwright only allows `waitForTimeout()` inside `beforeEach` hooks.',
        },
        {
          id: 'd',
          label: '`waitForTimeout()` resets cookies and localStorage mid-test.',
        },
      ],
      correctOptionId: 'a',
      explanation:
        'Hard-coded sleeps are decoupled from real app readiness. Deleting them in favor of retrying web-first assertions makes tests both faster and reliable across repeated runs.',
      sourceLessonId: '4.6',
    },
    {
      id: 'q4-5',
      prompt:
        'Which statement about `expect.soft()` and `.not` assertions is true?',
      options: [
        {
          id: 'a',
          label:
            'A failed `expect.soft()` still lets the test pass overall as long as the last assertion passes.',
        },
        {
          id: 'b',
          label:
            '`expect.soft()` records failures and keeps checking subsequent assertions, while `await expect(el).not.toBeVisible()` retries until the element is hidden.',
        },
        {
          id: 'c',
          label: 'Negated assertions like `.not.toBeVisible()` are synchronous and do not need `await`.',
        },
        {
          id: 'd',
          label:
            'You should always use `expect.soft()` before clicking a button that only appears when the check passes.',
        },
      ],
      correctOptionId: 'b',
      explanation:
        '`expect.soft()` reports all mismatches in one run while still failing the test at the end, and negated web-first assertions like `.not.toBeVisible()` remain async and retrying (so they still require `await`).',
      sourceLessonId: '4.7',
    },
  ],
};
