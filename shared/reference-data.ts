import type { ReferenceEntry } from './types.ts';

/**
 * Progressive cheat-sheet entries for Levels 0–4.
 * Each entry is tagged with the exact level and lessonId where the learner first meets it,
 * so the Reference Panel only reveals methods the learner has already encountered.
 */
export const REFERENCE_ENTRIES: ReferenceEntry[] = [
  // =========================================================================
  // Level 0 — Getting set up
  // =========================================================================
  {
    id: 'ref-init-playwright',
    category: 'Config & CLI',
    method: 'npm init playwright@latest',
    signature: 'npm init playwright@latest',
    summary:
      'Scaffolds a Playwright TypeScript project with playwright.config.ts, a tests/ folder, and an example spec.',
    example: 'npm init playwright@latest',
    level: 0,
    lessonId: '0.2',
  },
  {
    id: 'ref-playwright-install',
    category: 'Config & CLI',
    method: 'npx playwright install',
    signature: 'npx playwright install [chromium|firefox|webkit]',
    summary:
      'Downloads Playwright’s matched browser builds (Chromium, Firefox, and WebKit) for consistent runs locally and in CI.',
    example: 'npx playwright install',
    level: 0,
    lessonId: '0.2',
  },
  {
    id: 'ref-define-config',
    category: 'Config & CLI',
    method: 'defineConfig()',
    signature: 'export default defineConfig({ testDir, use: { baseURL } })',
    summary:
      'Typed configuration helper in playwright.config.ts defining testDir, shared use options like baseURL, timeouts, and browser projects.',
    example: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:3001' },
});`,
    level: 0,
    lessonId: '0.3',
  },
  {
    id: 'ref-playwright-test-cli',
    category: 'Config & CLI',
    method: 'npx playwright test',
    signature: 'npx playwright test [file] [-g "pattern"] [--headed]',
    summary:
      'Runs tests headless by default. Add a file path, -g / --grep to filter by test title, or --headed to watch the browser.',
    example: 'npx playwright test -g "login"',
    level: 0,
    lessonId: '0.4',
  },
  {
    id: 'ref-show-report',
    category: 'Config & CLI',
    method: 'npx playwright show-report',
    signature: 'npx playwright show-report',
    summary:
      'Opens the interactive HTML test report showing step timelines, Expected vs. Received diffs, and failure details.',
    example: 'npx playwright show-report',
    level: 0,
    lessonId: '0.5',
  },

  // =========================================================================
  // Level 1 — First tests and basic syntax
  // =========================================================================
  {
    id: 'ref-test-fn',
    category: 'Test Structure',
    method: 'test()',
    signature: "test('title', async ({ page }) => { ... })",
    summary:
      'Declares a Playwright test case and injects built-in fixtures such as a fresh browser tab (`page`).',
    example: `import { test, expect } from '@playwright/test';

test('opens sandbox home', async ({ page }) => {
  await page.goto('/practice/');
  await expect(page).toHaveTitle(/Practice Sandbox/);
});`,
    level: 1,
    lessonId: '1.1',
  },
  {
    id: 'ref-goto',
    category: 'Actions',
    method: 'page.goto()',
    signature: "await page.goto(url, { waitUntil?: 'load' | 'domcontentloaded' })",
    summary:
      'Navigates the browser tab to a URL (resolved against baseURL when relative) and waits for the page to load.',
    example: "await page.goto('/practice/todo');",
    level: 1,
    lessonId: '1.2',
  },
  {
    id: 'ref-get-by-role',
    category: 'Locators',
    method: 'page.getByRole()',
    signature: "page.getByRole(role, { name?: string | RegExp, exact?: boolean })",
    summary:
      'Finds elements by ARIA role and accessible name (button, link, textbox, checkbox, heading, listitem) — Playwright’s #1 locator.',
    example: "await page.getByRole('link', { name: 'To-Do List' }).click();",
    level: 1,
    lessonId: '1.3',
  },
  {
    id: 'ref-click',
    category: 'Actions',
    method: 'locator.click()',
    signature: 'await locator.click(options?)',
    summary:
      'Auto-waits until the target is visible, stable, enabled, and unobstructed, then clicks it.',
    example: "await page.getByRole('button', { name: 'Get Started' }).click();",
    level: 1,
    lessonId: '1.3',
  },
  {
    id: 'ref-to-have-title',
    category: 'Assertions',
    method: 'expect(page).toHaveTitle()',
    signature: 'await expect(page).toHaveTitle(titleOrRegExp)',
    summary:
      'Web-first page assertion that retries automatically until the document <title> matches the string or regex.',
    example: "await expect(page).toHaveTitle('Practice Sandbox — Shop');",
    level: 1,
    lessonId: '1.4',
  },
  {
    id: 'ref-to-have-url',
    category: 'Assertions',
    method: 'expect(page).toHaveURL()',
    signature: 'await expect(page).toHaveURL(urlOrRegExp)',
    summary:
      'Web-first page assertion that retries automatically until the current browser URL matches the expected string or regex.',
    example: 'await expect(page).toHaveURL(/\\/practice\\/shop$/);',
    level: 1,
    lessonId: '1.4',
  },
  {
    id: 'ref-test-isolation',
    category: 'Test Structure',
    method: 'Test isolation ({ page })',
    signature: 'async ({ page }) => { /* fresh BrowserContext per test */ }',
    summary:
      'Every test receives a clean, isolated browser context (like an incognito window), so cookies and localStorage never leak across tests.',
    example: `test('starts signed out in a fresh context', async ({ page }) => {
  await page.goto('/practice/login');
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
});`,
    level: 1,
    lessonId: '1.5',
  },
  {
    id: 'ref-test-step',
    category: 'Test Structure',
    method: 'test.step()',
    signature: "await test.step('step label', async () => { ... })",
    summary:
      'Groups actions and assertions under a readable label that appears as a collapsible step in HTML reports and traces.',
    example: `await test.step('Add a new to-do item', async () => {
  await page.getByLabel('New to-do').fill('Write assertions');
  await page.getByRole('button', { name: 'Add' }).click();
});`,
    level: 1,
    lessonId: '1.6',
  },

  // =========================================================================
  // Level 2 — Locators in depth
  // =========================================================================
  {
    id: 'ref-get-by-label',
    category: 'Locators',
    method: 'page.getByLabel()',
    signature: 'page.getByLabel(text, { exact?: boolean })',
    summary:
      'Locates a form input, select, checkbox, or textarea by its associated <label> text or aria-label.',
    example: "await page.getByLabel('Email Address').fill('ada@example.com');",
    level: 2,
    lessonId: '2.3',
  },
  {
    id: 'ref-get-by-placeholder',
    category: 'Locators',
    method: 'page.getByPlaceholder()',
    signature: 'page.getByPlaceholder(text, { exact?: boolean })',
    summary:
      'Locates an input or textarea by its placeholder attribute when a visible label is not available.',
    example: "await page.getByPlaceholder('What needs to be tested?').fill('Review PR');",
    level: 2,
    lessonId: '2.3',
  },
  {
    id: 'ref-get-by-text',
    category: 'Locators',
    method: 'page.getByText()',
    signature: 'page.getByText(text, { exact?: boolean })',
    summary:
      'Locates elements containing matching visible text. Pass `{ exact: true }` to avoid accidental substring matches.',
    example: "await expect(page.getByText('SDET', { exact: true })).toBeVisible();",
    level: 2,
    lessonId: '2.3',
  },
  {
    id: 'ref-get-by-alt-text',
    category: 'Locators',
    method: 'page.getByAltText()',
    signature: 'page.getByAltText(text, { exact?: boolean })',
    summary:
      'Locates images (<img> and <area>) by their accessible `alt` attribute text.',
    example: "await expect(page.getByAltText('Playwright Sandbox Logo')).toBeVisible();",
    level: 2,
    lessonId: '2.4',
  },
  {
    id: 'ref-get-by-test-id',
    category: 'Locators',
    method: 'page.getByTestId()',
    signature: "page.getByTestId('test-id')",
    summary:
      'Locates an element by `data-testid` (or custom `use.testIdAttribute`) when no user-facing role, label, or text fits.',
    example: "await expect(page.getByTestId('build-version')).toHaveText('v2.4.0-sandbox');",
    level: 2,
    lessonId: '2.4',
  },
  {
    id: 'ref-page-locator',
    category: 'Locators',
    method: 'page.locator()',
    signature: 'page.locator(cssOrXPathSelector)',
    summary:
      'Last-resort locator accepting a CSS or XPath selector. Prefer user-facing locators first because CSS classes break during redesigns.',
    example: "const card = page.locator('article.product-card');",
    level: 2,
    lessonId: '2.5',
  },
  {
    id: 'ref-locator-filter',
    category: 'Locators',
    method: 'locator.filter()',
    signature: 'locator.filter({ hasText?: string | RegExp, has?: Locator })',
    summary:
      'Narrows a multi-match locator by text or a nested child locator to isolate one specific card or row without strict-mode errors.',
    example: `await page
  .getByTestId('product-card')
  .filter({ hasText: 'Playwright Handbook' })
  .getByRole('button', { name: 'Add to Cart' })
  .click();`,
    level: 2,
    lessonId: '2.7',
  },
  {
    id: 'ref-first-last-nth',
    category: 'Locators',
    method: 'locator.first() / .last() / .nth()',
    signature: 'locator.first() | locator.last() | locator.nth(index)',
    summary:
      'Selects one match by zero-based position. Prefer `.filter()` when a specific name or label can identify the item instead.',
    example: "await expect(page.getByTestId('product-card').first()).toBeVisible();",
    level: 2,
    lessonId: '2.8',
  },
  {
    id: 'ref-count-all',
    category: 'Locators',
    method: 'locator.count() / .all()',
    signature: 'await locator.count() | await locator.all()',
    summary:
      'Returns the current element count or an array of individual locators for safely looping over a list of items.',
    example: `for (const card of await page.getByTestId('product-card').all()) {
  await expect(card.getByTestId('product-price')).toHaveText(/\\$\\d+\\.\\d{2}/);
}`,
    level: 2,
    lessonId: '2.9',
  },

  // =========================================================================
  // Level 3 — Actions and forms
  // =========================================================================
  {
    id: 'ref-click-variants',
    category: 'Actions',
    method: 'dblclick() & click options',
    signature: "locator.dblclick() | locator.click({ button: 'right', modifiers: ['Shift'] })",
    summary:
      'Performs double-clicks, right-clicks (`button: "right"`), and modifier clicks (`modifiers: ["Shift"]`). Avoid `{ force: true }` unless genuinely unavoidable.',
    example: `await page.getByRole('button', { name: 'Double-Click Box' }).dblclick();
await page.getByRole('button', { name: 'Context Menu Box' }).click({ button: 'right' });
await page.getByRole('button', { name: 'Shift-Click Button' }).click({ modifiers: ['Shift'] });`,
    level: 3,
    lessonId: '3.1',
  },
  {
    id: 'ref-fill',
    category: 'Actions',
    method: 'locator.fill()',
    signature: "await locator.fill('value')",
    summary:
      'Clears an input or textarea and sets its full value in one fast step — the default method for filling form fields.',
    example: "await page.getByLabel('Quick Note').fill('Ready for release');",
    level: 3,
    lessonId: '3.2',
  },
  {
    id: 'ref-press-sequentially',
    category: 'Actions',
    method: 'locator.pressSequentially()',
    signature: "await locator.pressSequentially('text', { delay?: number })",
    summary:
      'Types text character by character, firing real keydown/keyup events for inputs with live per-keystroke handlers.',
    example: "await page.getByLabel('Live Keystroke Search').pressSequentially('Playwright');",
    level: 3,
    lessonId: '3.2',
  },
  {
    id: 'ref-clear-press',
    category: 'Actions',
    method: 'locator.clear() / .press()',
    signature: "await locator.clear() | await locator.press('Enter')",
    summary:
      'Empties an input field (`clear()`) or sends a key or shortcut (`press("Enter")`, `press("ControlOrMeta+A")`) to an element.',
    example: `await page.getByLabel('New to-do').clear();
await page.getByLabel('New to-do').press('Enter');`,
    level: 3,
    lessonId: '3.2',
  },
  {
    id: 'ref-check-uncheck',
    category: 'Actions',
    method: 'check() / uncheck() / setChecked()',
    signature: 'await locator.check() | await locator.uncheck() | await locator.setChecked(bool)',
    summary:
      'Idempotently checks or unchecks checkboxes and radio buttons regardless of their starting state.',
    example: `await page.getByLabel('Email notifications').check();
await page.getByLabel('Weekly QA digest').uncheck();`,
    level: 3,
    lessonId: '3.3',
  },
  {
    id: 'ref-select-option',
    category: 'Actions',
    method: 'locator.selectOption()',
    signature: "await locator.selectOption('val' | { label } | { index } | ['a', 'b'])",
    summary:
      'Selects one or more <select> options by value, visible label, zero-based index, or an array of values for multi-selects.',
    example: `await page.getByLabel('Country').selectOption({ label: 'Canada' });
await page.getByLabel('Testing Skills').selectOption(['playwright', 'typescript']);`,
    level: 3,
    lessonId: '3.4',
  },
  {
    id: 'ref-focus-keyboard',
    category: 'Actions',
    method: 'focus() & page.keyboard',
    signature: "await locator.focus() | await page.keyboard.press('Tab') | .insertText('...')",
    summary:
      'Moves keyboard focus directly onto an element and sends page-level keystrokes like Tab, Enter, or inserted text.',
    example: `await page.getByLabel('Username').focus();
await page.keyboard.insertText('qa.engineer');
await page.keyboard.press('Tab');`,
    level: 3,
    lessonId: '3.5',
  },
  {
    id: 'ref-hover',
    category: 'Actions',
    method: 'locator.hover()',
    signature: 'await locator.hover()',
    summary:
      'Moves the mouse pointer over an element to trigger hover menus, dropdowns, or tooltips.',
    example: `await page.getByRole('button', { name: 'More Actions' }).hover();
await page.getByRole('menuitem', { name: 'Export Report' }).click();`,
    level: 3,
    lessonId: '3.6',
  },
  {
    id: 'ref-drag-scroll',
    category: 'Actions',
    method: 'dragTo() / scrollIntoViewIfNeeded()',
    signature: 'await source.dragTo(target) | await locator.scrollIntoViewIfNeeded()',
    summary:
      'Drags an element onto a drop zone (`dragTo`) or scrolls an off-screen element into the viewport (`scrollIntoViewIfNeeded`).',
    example: `await page.locator('#drag-source').dragTo(page.locator('#drop-target'));
await page.getByRole('button', { name: 'Scroll Target' }).scrollIntoViewIfNeeded();`,
    level: 3,
    lessonId: '3.6',
  },
  {
    id: 'ref-set-input-files',
    category: 'Actions',
    method: 'locator.setInputFiles()',
    signature: 'await locator.setInputFiles(filePathOrBufferPayload)',
    summary:
      'Uploads one or more files — or in-memory `{ name, mimeType, buffer }` objects — to an `<input type="file">`.',
    example: `await page.getByLabel('Profile Avatar').setInputFiles({
  name: 'avatar.png',
  mimeType: 'image/png',
  buffer: Buffer.from('png'),
});`,
    level: 3,
    lessonId: '3.7',
  },

  // =========================================================================
  // Level 4 — Assertions and auto-waiting
  // =========================================================================
  {
    id: 'ref-to-be-visible',
    category: 'Assertions',
    method: 'expect(locator).toBeVisible()',
    signature: 'await expect(locator).toBeVisible({ timeout?: number })',
    summary:
      'Web-first assertion that retries automatically until the element is attached and visible on screen.',
    example: "await expect(page.getByTestId('delayed-banner')).toBeVisible();",
    level: 4,
    lessonId: '4.1',
  },
  {
    id: 'ref-to-have-text',
    category: 'Assertions',
    method: 'toHaveText() / toContainText()',
    signature: 'await expect(locator).toHaveText(expected) | .toContainText(substring)',
    summary:
      'Retrying text assertions matching an element’s entire normalized text (`toHaveText`) or a substring/regex (`toContainText`).',
    example: `await expect(page.getByTestId('delayed-banner')).toHaveText('Data loaded successfully');
await expect(page.getByTestId('report-status')).toContainText('100% passed');`,
    level: 4,
    lessonId: '4.1',
  },
  {
    id: 'ref-to-have-count',
    category: 'Assertions',
    method: 'expect(locator).toHaveCount()',
    signature: 'await expect(locator).toHaveCount(expectedNumber)',
    summary:
      'Web-first assertion that retries until the locator resolves to an exact number of DOM elements.',
    example: "await expect(page.getByRole('list', { name: 'Notifications' }).getByRole('listitem')).toHaveCount(3);",
    level: 4,
    lessonId: '4.1',
  },
  {
    id: 'ref-generic-to-be',
    category: 'Assertions',
    method: 'expect(value).toBe() / toEqual()',
    signature: 'expect(actual).toBe(expected) | expect(obj).toEqual(expectedObj)',
    summary:
      'Non-retrying generic assertions for plain JS values and objects. Never use them on one-shot DOM snapshots like `await el.isVisible()`.',
    example: `expect(3 * 4).toBe(12);
expect({ status: 'ok' }).toEqual({ status: 'ok' });`,
    level: 4,
    lessonId: '4.2',
  },
  {
    id: 'ref-state-enabled-editable',
    category: 'Assertions',
    method: 'toBeEnabled() / toBeDisabled() / toBeEditable()',
    signature: 'await expect(locator).toBeEnabled() | .toBeDisabled() | .toBeEditable()',
    summary:
      'Retrying state assertions checking whether a control is interactive (`toBeEnabled`/`toBeDisabled`) or writable (`toBeEditable`, rejecting `readonly`).',
    example: `await expect(page.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
await expect(page.getByRole('button', { name: 'Delete Workspace' })).toBeDisabled();
await expect(page.getByLabel('Display Name')).toBeEditable();`,
    level: 4,
    lessonId: '4.3',
  },
  {
    id: 'ref-state-checked-empty-focused',
    category: 'Assertions',
    method: 'toBeChecked() / toBeEmpty() / toBeFocused()',
    signature: 'await expect(locator).toBeChecked() | .toBeEmpty() | .toBeFocused()',
    summary:
      'Retrying state assertions checking checkbox/radio selection (`toBeChecked`), blank fields (`toBeEmpty`), or active focus (`toBeFocused`).',
    example: `await expect(page.getByLabel('Auto-save enabled')).toBeChecked();
await expect(page.getByLabel('Notes')).toBeEmpty();
await expect(page.getByLabel('Quick Search')).toBeFocused();`,
    level: 4,
    lessonId: '4.3',
  },
  {
    id: 'ref-to-have-attr-class',
    category: 'Assertions',
    method: 'toHaveAttribute() / toHaveClass()',
    signature: "await expect(locator).toHaveAttribute(name, val) | .toHaveClass(/class/)",
    summary:
      'Retrying assertions for HTML attributes and CSS classes. Use a regex like `/is-active/` with `toHaveClass()` when multiple classes are present.',
    example: `await expect(toggleBtn).toHaveAttribute('data-state', 'active');
await expect(toggleBtn).toHaveClass(/is-active/);`,
    level: 4,
    lessonId: '4.4',
  },
  {
    id: 'ref-to-have-value',
    category: 'Assertions',
    method: 'toHaveValue() / toHaveValues()',
    signature: "await expect(locator).toHaveValue('val') | .toHaveValues(['a', 'b'])",
    summary:
      'Retrying assertions checking the current value of an `<input>`, `<textarea>`, or `<select>` (use `toHaveValues()` for multi-selects).',
    example: "await expect(page.getByLabel('Status Value')).toHaveValue('active');",
    level: 4,
    lessonId: '4.4',
  },
  {
    id: 'ref-to-have-css',
    category: 'Assertions',
    method: 'expect(locator).toHaveCSS()',
    signature: "await expect(locator).toHaveCSS(property, valueOrRegExp)",
    summary:
      'Retrying assertion checking a computed CSS style property. Colors are compared in browser `rgb(...)` format rather than hex.',
    example: "await expect(toggleBtn).toHaveCSS('background-color', 'rgb(5, 150, 105)');",
    level: 4,
    lessonId: '4.4',
  },
  {
    id: 'ref-timeouts',
    category: 'Config & CLI',
    method: 'timeout & test.setTimeout()',
    signature: 'expect(el).toBeVisible({ timeout: 10_000 }) | test.setTimeout(60_000)',
    summary:
      'Controls assertion retry ceilings (default 5s) or full test timeout (default 30s) without resorting to fixed `page.waitForTimeout()` sleeps.',
    example: "await expect(page.getByTestId('report-status')).toContainText('100% passed', { timeout: 8_000 });",
    level: 4,
    lessonId: '4.6',
  },
  {
    id: 'ref-expect-soft',
    category: 'Assertions',
    method: 'expect.soft()',
    signature: 'await expect.soft(locator).toHaveText(expected)',
    summary:
      'Records a failure without aborting the test so all broken checks are reported in one run, while still failing the test overall.',
    example: `await expect.soft(page.getByTestId('health-env')).toHaveText('Staging');
await expect.soft(page.getByTestId('health-status')).toHaveText('Healthy');`,
    level: 4,
    lessonId: '4.7',
  },
  {
    id: 'ref-expect-not',
    category: 'Assertions',
    method: 'expect(...).not',
    signature: 'await expect(locator).not.toBeVisible()',
    summary:
      'Negates any web-first assertion while preserving auto-retrying — ideal for verifying elements stay hidden or disappear.',
    example: "await expect(page.getByTestId('error-banner')).not.toBeVisible();",
    level: 4,
    lessonId: '4.7',
  },
];
