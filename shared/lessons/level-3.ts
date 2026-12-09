import type { Lesson, LevelQuiz } from '../types.ts';

export const LEVEL_3_LESSONS: Lesson[] = [
  {
    id: '3.1',
    level: 3,
    order: 1,
    title: 'Clicking well',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'clicking-well.spec.ts',
    concept:
      'A plain `.click()` handles standard left-clicks, and Playwright provides dedicated options for every real-world click gesture: `.dblclick()` for double-clicks, `.click({ button: \'right\' })` for context menus, and `.click({ modifiers: [\'Shift\'] })` for modified clicks like Shift-select or Alt-click. Before dispatching any click, Playwright verifies that the target is visible, enabled, stable, and unobstructed. Passing `{ force: true }` skips those checks, which is almost always a smell—if a spinner, modal, or CSS overlay blocks Playwright, it blocks real users too. Fix the wait or interaction order instead of forcing the click.',
    commonMistake: {
      title: 'Adding { force: true } to silence a failing click',
      detail:
        '`{ force: true }` disables Playwright’s actionability checks (visible, enabled, stable, unobstructed). If a click times out because an overlay covers the button or the button is disabled, forcing it makes the test pass on a broken UI. Wait for the blocking state to clear instead.',
    },
    workedExample: {
      filename: 'click-variants.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('demonstrates click variants', async ({ page }) => {
  await page.goto('/practice/');

  await page.getByRole('button', { name: 'Get Started' }).click();
  await expect(page.getByTestId('home-status')).toHaveText('Ready to test!');

  await page.getByRole('button', { name: 'Double-Click Box' }).dblclick();
  await expect(page.getByTestId('click-status')).toHaveText('Double-clicked!');

  await page.getByRole('button', { name: 'Context Menu Box' }).click({ button: 'right' });
  await expect(page.getByTestId('click-status')).toHaveText('Right-clicked!');
});`,
      lineNotes: [
        {
          code: "await page.getByRole('button', { name: 'Get Started' }).click();",
          explanation: 'Performs a normal left-click after Playwright confirms the button is actionable.',
        },
        {
          code: "await page.getByRole('button', { name: 'Double-Click Box' }).dblclick();",
          explanation: 'Dispatches a double-click event on the target button.',
        },
        {
          code: "await page.getByRole('button', { name: 'Context Menu Box' }).click({ button: 'right' });",
          explanation: 'Performs a right-click (`contextmenu`) using the `button` option.',
        },
        {
          code: "await expect(page.getByTestId('click-status')).toHaveText('Right-clicked!');",
          explanation: 'Verifies the status banner updated after the right-click.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/`, the **Click Variants** card has three buttons (`Double-Click Box`, `Context Menu Box`, and `Shift-Click Button`) that update the `click-status` banner only for their specific gesture. The starter test uses plain `.click()` on all three, so it fails. Upgrade each call to `.dblclick()`, `.click({ button: \'right\' })`, and `.click({ modifiers: [\'Shift\'] })` without using `{ force: true }`.',
    starterCode: `import { test, expect } from '@playwright/test';

test('performs double-click, right-click, and Shift-click', async ({ page }) => {
  await page.goto('/practice/');
  const status = page.getByTestId('click-status');

  // TODO: Upgrade each plain .click() to the gesture the button expects
  await page.getByRole('button', { name: 'Double-Click Box' }).click();
  await expect(status).toHaveText('Double-clicked!');

  await page.getByRole('button', { name: 'Context Menu Box' }).click();
  await expect(status).toHaveText('Right-clicked!');

  await page.getByRole('button', { name: 'Shift-Click Button' }).click();
  await expect(status).toHaveText('Shift-clicked!');
});
`,
    hint: 'Use `.dblclick()` on `Double-Click Box`, `.click({ button: \'right\' })` on `Context Menu Box`, and `.click({ modifiers: [\'Shift\'] })` on `Shift-Click Button`.',
    solution: `import { test, expect } from '@playwright/test';

test('performs double-click, right-click, and Shift-click', async ({ page }) => {
  await page.goto('/practice/');
  const status = page.getByTestId('click-status');

  await page.getByRole('button', { name: 'Double-Click Box' }).dblclick();
  await expect(status).toHaveText('Double-clicked!');

  await page.getByRole('button', { name: 'Context Menu Box' }).click({ button: 'right' });
  await expect(status).toHaveText('Right-clicked!');

  await page.getByRole('button', { name: 'Shift-Click Button' }).click({ modifiers: ['Shift'] });
  await expect(status).toHaveText('Shift-clicked!');
});
`,
    whySolutionWorks:
      'Each button listens for a specific mouse event (`dblclick`, `contextmenu`, or `click` with `e.shiftKey`). Using Playwright’s matching click APIs triggers those exact browser events while keeping actionability checks intact.',
    recap: [
      'Use `.dblclick()`, `.click({ button: \'right\' })`, and `.click({ modifiers: [\'Shift\'] })` for non-standard clicks.',
      'Playwright automatically checks visibility, stability, and hit-target reachability before clicking.',
      'Avoid `{ force: true }`—it hides real UI blockers instead of solving them.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-dblclick',
          kind: 'must-match',
          pattern: '\\.dblclick\\s*\\(',
          failureMessage: 'Use `.dblclick()` on the Double-Click Box button.',
        },
        {
          id: 'uses-right-click',
          kind: 'must-match',
          pattern: "button\\s*:\\s*['\"]right['\"]",
          failureMessage: "Use `.click({ button: 'right' })` on the Context Menu Box button.",
        },
        {
          id: 'uses-shift-modifier',
          kind: 'must-match',
          pattern: "modifiers\\s*:\\s*\\[\\s*['\"]Shift['\"]\\s*\\]",
          failureMessage: "Use `.click({ modifiers: ['Shift'] })` on the Shift-Click Button.",
        },
        {
          id: 'no-force-click',
          kind: 'must-not-match',
          pattern: 'force\\s*:\\s*true',
          failureMessage: 'Do not pass `{ force: true }` — let Playwright run its built-in actionability checks.',
        },
      ],
      successMessage: 'Nice work! All three click variants triggered the exact expected status banners.',
      playwrightFailureHint:
        'Check which gesture failed in the output—plain `.click()` will not fire `dblclick`, `contextmenu`, or `Shift`-modified clicks.',
    },
  },
  {
    id: '3.2',
    level: 3,
    order: 2,
    title: 'Typing and filling',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'typing-and-filling.spec.ts',
    concept:
      'Use `.fill(\'text\')` as your default way to enter text: it focuses the field, clears any existing value, sets the new text atomically, and dispatches an `input` event—making tests fast and deterministic. When a control reacts to individual keystrokes (such as live autocomplete, masked inputs, or keystroke counters), use `.pressSequentially(\'text\')` to fire real `keydown` and `keyup` events one character at a time. You can also empty an input explicitly with `.clear()` or send a single special key like `.press(\'Enter\')` or `.press(\'Backspace\')`.',
    commonMistake: {
      title: 'Using pressSequentially() everywhere instead of fill()',
      detail:
        '`.pressSequentially()` types character by character and appends to whatever is already in the field rather than clearing it first. Default to `.fill()` for speed and clean replacement, and reserve `.pressSequentially()` for inputs that genuinely depend on per-keystroke events.',
    },
    workedExample: {
      filename: 'fill-vs-sequential.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('compares fill, clear, pressSequentially, and press', async ({ page }) => {
  await page.goto('/practice/register');

  const fullName = page.getByLabel('Full Name');
  await fullName.fill('Draft Name');
  await fullName.clear();
  await fullName.fill('Ada Lovelace');

  const username = page.getByLabel('Username');
  await username.pressSequentially('ada_qa');
  await username.press('Backspace');

  await expect(page.getByTestId('username-feedback')).toHaveText('Available (5 chars, 7 keystrokes)');
});`,
      lineNotes: [
        {
          code: "await fullName.fill('Draft Name');",
          explanation: 'Replaces the field value instantly in one atomic operation.',
        },
        {
          code: 'await fullName.clear();',
          explanation: 'Empties the input value explicitly before entering a replacement.',
        },
        {
          code: "await username.pressSequentially('ada_qa');",
          explanation: 'Dispatches individual `keydown` and `keyup` events for all 6 characters.',
        },
        {
          code: "await username.press('Backspace');",
          explanation: 'Sends a single `Backspace` key press, removing one character and incrementing the keystroke count to 7.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/`, the **Typing & Live Keystroke Filter** section has `Quick Note` and `Live Keystroke Search`. `Live Keystroke Search` counts `keydown` events in `keystroke-count` and filters the `Search results` list. The starter test uses `.fill()` on both fields, leaving the counter at `0 keystrokes`. Keep `.fill()` for `Quick Note`, switch `Live Keystroke Search` to `.pressSequentially(\'Playwright\')`, and verify `10 keystrokes` plus the filtered `Playwright` result.',
    starterCode: `import { test, expect } from '@playwright/test';

test('fills Quick Note and types sequentially into Live Keystroke Search', async ({ page }) => {
  await page.goto('/practice/');

  await page.getByLabel('Quick Note').fill('Smoke test ready');

  // TODO: Switch this call so each character fires a real keydown event
  await page.getByLabel('Live Keystroke Search').fill('Playwright');

  await expect(page.getByLabel('Quick Note')).toHaveValue('Smoke test ready');
  await expect(page.getByTestId('keystroke-count')).toHaveText('10 keystrokes');
  await expect(
    page.getByRole('list', { name: 'Search results' }).getByRole('listitem')
  ).toHaveText(['Playwright']);
});
`,
    hint: "Replace `.fill('Playwright')` on `Live Keystroke Search` with `.pressSequentially('Playwright')` while keeping `.fill(...)` on `Quick Note`.",
    solution: `import { test, expect } from '@playwright/test';

test('fills Quick Note and types sequentially into Live Keystroke Search', async ({ page }) => {
  await page.goto('/practice/');

  await page.getByLabel('Quick Note').fill('Smoke test ready');
  await page.getByLabel('Live Keystroke Search').pressSequentially('Playwright');

  await expect(page.getByLabel('Quick Note')).toHaveValue('Smoke test ready');
  await expect(page.getByTestId('keystroke-count')).toHaveText('10 keystrokes');
  await expect(
    page.getByRole('list', { name: 'Search results' }).getByRole('listitem')
  ).toHaveText(['Playwright']);
});
`,
    whySolutionWorks:
      '`.fill()` populates `Quick Note` immediately, whereas `.pressSequentially(\'Playwright\')` dispatches 10 real `keydown` events on `Live Keystroke Search`, updating the counter to `10 keystrokes` and filtering the list down to `Playwright`.',
    recap: [
      'Prefer `.fill()` for standard inputs because it clears and replaces values atomically.',
      'Use `.pressSequentially()` when the UI listens to per-character keyboard events.',
      'Use `.clear()` to empty a field and `.press()` for single control keys like `Enter` or `Backspace`.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-fill',
          kind: 'must-match',
          pattern: '\\.fill\\s*\\(',
          failureMessage: 'Keep `.fill()` for populating the Quick Note field.',
        },
        {
          id: 'uses-press-sequentially',
          kind: 'must-match',
          pattern: '\\.pressSequentially\\s*\\(',
          failureMessage: "Use `.pressSequentially('Playwright')` on Live Keystroke Search to emit real keystrokes.",
        },
      ],
      successMessage: 'Spot on! You paired fast `.fill()` with per-keystroke `.pressSequentially()`.',
      playwrightFailureHint:
        'Look at the keystroke counter assertion—`.fill()` fires an `input` event without individual `keydown` events, leaving the counter at `0 keystrokes`.',
    },
  },
  {
    id: '3.3',
    level: 3,
    order: 3,
    title: 'Checkboxes and radios',
    exerciseType: 'build-from-scratch',
    estimatedMinutes: 6,
    practicePage: 'register',
    runnerMode: 'spec',
    filename: 'checkboxes-and-radios.spec.ts',
    concept:
      'Never toggle checkboxes with `.click()`. Playwright gives you `.check()`, `.uncheck()`, and `.setChecked(boolean)`, which are idempotent: they inspect the control’s current state, act only if a change is needed, and automatically verify the resulting state. That means calling `.check()` on an already-checked box stays checked instead of accidentally turning it off, and `.uncheck()` reliably clears a pre-checked box. Radio buttons use `.check()` too. Afterward, confirm the state explicitly with `await expect(locator).toBeChecked()` or `.not.toBeChecked()`.',
    commonMistake: {
      title: 'Using .click() instead of .check() or .uncheck() on checkboxes',
      detail:
        '`.click()` always flips a checkbox’s state. If a box is already checked by default (such as "Weekly QA digest"), clicking it unchecks it when you wanted it checked—or leaves you guessing. Use `.check()`, `.uncheck()`, or `.setChecked(boolean)` to express the exact end state.',
    },
    workedExample: {
      filename: 'preferences.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('configures checkboxes and a radio button', async ({ page }) => {
  await page.goto('/practice/register');

  const emailBox = page.getByLabel('Email notifications');
  const digestBox = page.getByLabel('Weekly QA digest');
  const qaRole = page.getByRole('radio', { name: 'QA Engineer' });

  await emailBox.check();
  await digestBox.setChecked(false);
  await qaRole.check();

  await expect(emailBox).toBeChecked();
  await expect(digestBox).not.toBeChecked();
  await expect(qaRole).toBeChecked();
});`,
      lineNotes: [
        {
          code: 'await emailBox.check();',
          explanation: 'Ensures the checkbox is checked, doing nothing if it was already checked.',
        },
        {
          code: 'await digestBox.setChecked(false);',
          explanation: 'Turns off the pre-checked checkbox using a boolean flag (equivalent to `.uncheck()`).',
        },
        {
          code: "const qaRole = page.getByRole('radio', { name: 'QA Engineer' });",
          explanation: 'Locates the radio button by its accessible role and label.',
        },
        {
          code: 'await expect(digestBox).not.toBeChecked();',
          explanation: 'Verifies the checkbox ended in the unchecked state.',
        },
      ],
    },
    exercisePrompt:
      'Write a test from scratch against `/practice/register` that completes the **Preferences** and **Role** sections: check `Email notifications`, uncheck `Weekly QA digest` (it starts checked by default!), check `Accept terms and conditions`, select the `SDET` radio button, and assert all four final states with `toBeChecked()` and `.not.toBeChecked()`.',
    starterCode: `import { test, expect } from '@playwright/test';

// TODO: Write a test against '/practice/register' that:
// 1. Checks 'Email notifications'
// 2. Unchecks 'Weekly QA digest' (checked by default)
// 3. Checks 'Accept terms and conditions'
// 4. Selects the 'SDET' radio button
// 5. Asserts all four states with toBeChecked() and .not.toBeChecked()
`,
    hint: "Locate checkboxes with `page.getByLabel('...')` (or `getByRole('checkbox', { name: '...' })`) and the radio with `page.getByRole('radio', { name: 'SDET' })`. Use `.check()` and `.uncheck()` (or `.setChecked(false)`), then assert with `toBeChecked()` and `.not.toBeChecked()`.",
    solution: `import { test, expect } from '@playwright/test';

test('sets registration preferences and SDET role', async ({ page }) => {
  await page.goto('/practice/register');

  const emailNotifications = page.getByLabel('Email notifications');
  const weeklyDigest = page.getByLabel('Weekly QA digest');
  const acceptTerms = page.getByLabel('Accept terms and conditions');
  const sdetRole = page.getByRole('radio', { name: 'SDET' });

  await emailNotifications.check();
  await weeklyDigest.uncheck();
  await acceptTerms.check();
  await sdetRole.check();

  await expect(emailNotifications).toBeChecked();
  await expect(weeklyDigest).not.toBeChecked();
  await expect(acceptTerms).toBeChecked();
  await expect(sdetRole).toBeChecked();
});
`,
    whySolutionWorks:
      '`.check()` and `.uncheck()` guarantee the desired checked state regardless of defaults (including the pre-checked `Weekly QA digest`), and `toBeChecked()` / `.not.toBeChecked()` verify every control’s final state.',
    recap: [
      'Use `.check()`, `.uncheck()`, and `.setChecked(boolean)` instead of `.click()` on checkboxes and radios.',
      'Idempotent helpers prevent bugs when a checkbox starts checked by default.',
      'Confirm final states with `await expect(locator).toBeChecked()` and `.not.toBeChecked()`.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-check',
          kind: 'must-match',
          pattern: '\\.(?:check|setChecked)\\s*\\(',
          failureMessage: 'Use `.check()` or `.setChecked(true)` to enable the checkboxes and select the SDET radio.',
        },
        {
          id: 'uses-uncheck',
          kind: 'must-match',
          pattern: '\\.(?:uncheck\\s*\\(|setChecked\\s*\\(\\s*false\\s*\\))',
          failureMessage: 'Use `.uncheck()` or `.setChecked(false)` to turn off the pre-checked `Weekly QA digest` checkbox.',
        },
        {
          id: 'asserts-checked',
          kind: 'must-match',
          pattern: 'toBeChecked\\s*\\(',
          failureMessage: 'Assert the checked controls using `toBeChecked()`.',
        },
        {
          id: 'asserts-unchecked',
          kind: 'must-match',
          pattern: '\\.not\\.toBeChecked\\s*\\(',
          failureMessage: 'Assert that `Weekly QA digest` is unchecked using `.not.toBeChecked()`.',
        },
      ],
      successMessage: 'Great job! All checkbox and radio states were set idempotently and verified.',
      playwrightFailureHint:
        'Define a `test(...)` block that navigates to `/practice/register`, updates all four controls, and verifies their checked states.',
    },
  },
  {
    id: '3.4',
    level: 3,
    order: 4,
    title: 'Selects and dropdowns',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'register',
    runnerMode: 'spec',
    filename: 'selects-and-dropdowns.spec.ts',
    concept:
      'For native HTML `<select>` elements, `.selectOption()` lets you pick an option in three ways: by option `value` (`selectOption(\'l\')`), by visible text (`selectOption({ label: \'Canada\' })`), or by zero-based position (`selectOption({ index: 3 })`). For `<select multiple>` lists, pass an array such as `selectOption([\'playwright\', \'typescript\'])` to select multiple options at once. Verify single selects with `await expect(select).toHaveValue(\'ca\')` and multi-selects with `await expect(select).toHaveValues([\'playwright\', \'typescript\'])`—both assertions compare against the `<option>` elements’ `value` attributes, not their visible labels.',
    commonMistake: {
      title: 'Passing an option’s visible label to toHaveValue() instead of its value attribute',
      detail:
        'Calling `country.selectOption({ label: \'Canada\' })` selects `<option value="ca">Canada</option>`, so the element’s value is `\'ca\'`, not `\'Canada\'`. Asserting `toHaveValue(\'Canada\')` fails—always pass the option’s `value` attribute to `toHaveValue()` and `toHaveValues()`.',
    },
    workedExample: {
      filename: 'select-options.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('selects options by label, value, index, and array', async ({ page }) => {
  await page.goto('/practice/register');

  const country = page.getByLabel('Country');
  const shirtSize = page.getByLabel('T-Shirt Size');
  const skills = page.getByLabel('Testing Skills');

  await country.selectOption({ label: 'Germany' });
  await shirtSize.selectOption({ index: 1 });
  await skills.selectOption(['api', 'ci']);

  await expect(country).toHaveValue('de');
  await expect(shirtSize).toHaveValue('m');
  await expect(skills).toHaveValues(['api', 'ci']);
});`,
      lineNotes: [
        {
          code: "await country.selectOption({ label: 'Germany' });",
          explanation: 'Selects `<option value="de">Germany</option>` using its visible label.',
        },
        {
          code: 'await shirtSize.selectOption({ index: 1 });',
          explanation: 'Selects the second `<option>` (`Medium`, value `m`) by zero-based index.',
        },
        {
          code: "await skills.selectOption(['api', 'ci']);",
          explanation: 'Selects multiple options at once on a `<select multiple>` element.',
        },
        {
          code: "await expect(skills).toHaveValues(['api', 'ci']);",
          explanation: 'Verifies all currently selected option `value` attributes on the multi-select.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/register`, update the starter test so it selects **Canada** (`value="ca"`) in `Country` (by label or value), **Large** (`value="l"`) in `T-Shirt Size`, and both `playwright` and `typescript` in the `Testing Skills` multi-select, then keeps all three `toHaveValue` / `toHaveValues` assertions passing.',
    starterCode: `import { test, expect } from '@playwright/test';

test('selects country, shirt size, and testing skills', async ({ page }) => {
  await page.goto('/practice/register');

  const country = page.getByLabel('Country');
  const shirtSize = page.getByLabel('T-Shirt Size');
  const skills = page.getByLabel('Testing Skills');

  // TODO: Update these selections to match the assertions below
  await country.selectOption({ label: 'United States' });
  await shirtSize.selectOption('s');
  // TODO: Multi-select 'playwright' and 'typescript' on skills

  await expect(country).toHaveValue('ca');
  await expect(shirtSize).toHaveValue('l');
  await expect(skills).toHaveValues(['playwright', 'typescript']);
});
`,
    hint: "Use `await country.selectOption({ label: 'Canada' })`, `await shirtSize.selectOption('l')`, and `await skills.selectOption(['playwright', 'typescript'])`.",
    solution: `import { test, expect } from '@playwright/test';

test('selects country, shirt size, and testing skills', async ({ page }) => {
  await page.goto('/practice/register');

  const country = page.getByLabel('Country');
  const shirtSize = page.getByLabel('T-Shirt Size');
  const skills = page.getByLabel('Testing Skills');

  await country.selectOption({ label: 'Canada' });
  await shirtSize.selectOption('l');
  await skills.selectOption(['playwright', 'typescript']);

  await expect(country).toHaveValue('ca');
  await expect(shirtSize).toHaveValue('l');
  await expect(skills).toHaveValues(['playwright', 'typescript']);
});
`,
    whySolutionWorks:
      '`.selectOption()` handles single and multi-select `<select>` controls cleanly by label or value, and `toHaveValue()` / `toHaveValues()` verify the underlying option `value` attributes.',
    recap: [
      'Select native `<select>` options by value (`\'l\'`), label (`{ label: \'Canada\' }`), or index (`{ index: 3 }`).',
      'Pass an array to `.selectOption([...])` for `<select multiple>` elements.',
      'Assert selected option values (not labels) with `toHaveValue()` and `toHaveValues()`.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-select-option',
          kind: 'must-match',
          pattern: '\\.selectOption\\s*\\(',
          minMatches: 3,
          failureMessage: 'Call `.selectOption(...)` on all three dropdowns: Country, T-Shirt Size, and Testing Skills.',
        },
        {
          id: 'uses-to-have-value',
          kind: 'must-match',
          pattern: 'toHaveValue\\s*\\(',
          failureMessage: 'Keep `toHaveValue(...)` to assert the single-select values.',
        },
        {
          id: 'uses-to-have-values',
          kind: 'must-match',
          pattern: 'toHaveValues\\s*\\(',
          failureMessage: 'Keep `toHaveValues([...])` to assert the multi-select Testing Skills values.',
        },
      ],
      successMessage: 'Clean selection! Single-select and multi-select dropdowns all matched their expected values.',
      playwrightFailureHint:
        'Check Expected vs Received values in the output—remember `toHaveValue` checks the `<option>` `value` attribute (`ca`, `l`), not the label.',
    },
  },
  {
    id: '3.5',
    level: 3,
    order: 5,
    title: 'Keyboard and focus',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'login',
    runnerMode: 'spec',
    filename: 'keyboard-and-focus.spec.ts',
    concept:
      'Many users navigate forms with the keyboard alone, and Playwright lets you test that exact flow. Call `locator.focus()` to place focus on a starting field, `page.keyboard.press(\'Tab\')` to move along the browser’s real Tab order, `page.keyboard.insertText(\'...\')` to enter text into whichever control currently has focus, and `page.keyboard.press(\'Enter\')` (or shortcuts like `\'Control+A\'`) to trigger actions. Pair keyboard steps with `await expect(locator).toBeFocused()` to prove focus landed on the exact element you expect.',
    commonMistake: {
      title: 'Calling page.keyboard without confirming which element has focus',
      detail:
        '`page.keyboard.insertText()` and `page.keyboard.press()` always target whatever element currently holds browser focus, not a specific locator. If focus is still on `<body>` or the wrong field, your keystrokes vanish silently. Explicitly focus the starting input and check Tab stops with `toBeFocused()`.',
    },
    workedExample: {
      filename: 'keyboard-login.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('signs in as admin using Tab and Enter', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByLabel('Username').focus();
  await expect(page.getByLabel('Username')).toBeFocused();
  await page.keyboard.insertText('admin');

  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Password')).toBeFocused();
  await page.keyboard.insertText('admin123');

  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Welcome, admin' })).toBeVisible();
});`,
      lineNotes: [
        {
          code: "await page.getByLabel('Username').focus();",
          explanation: 'Places keyboard focus directly on the Username input.',
        },
        {
          code: "await page.keyboard.press('Tab');",
          explanation: 'Moves focus forward along the page’s natural Tab order to the Password input.',
        },
        {
          code: "await expect(page.getByLabel('Password')).toBeFocused();",
          explanation: 'Confirms Tab actually landed on the Password field before typing.',
        },
        {
          code: "await page.keyboard.press('Enter');",
          explanation: 'Submits the form from the keyboard without clicking the Sign In button.',
        },
      ],
    },
    exercisePrompt:
      'Complete the starter test against `/practice/login` so it signs in as `qa.engineer` / `playwright123` using **only the keyboard** (do not click the `Sign In` button!). After focusing `Username` and inserting `qa.engineer`, press `Tab` to move to `Password`, keep the `toBeFocused()` assertion, insert `playwright123`, and press `Enter` to submit until `Welcome, qa.engineer` is visible.',
    starterCode: `import { test, expect } from '@playwright/test';

test('submits login form using only the keyboard', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByLabel('Username').focus();
  await page.keyboard.insertText('qa.engineer');

  // TODO: Press 'Tab' so focus moves from Username to Password
  await expect(page.getByLabel('Password')).toBeFocused();

  // TODO: Insert 'playwright123' and press 'Enter' to submit (do not click Sign In)

  await expect(page.getByRole('heading', { name: 'Welcome, qa.engineer' })).toBeVisible();
});
`,
    hint: "Add `await page.keyboard.press('Tab');` before `toBeFocused()`, then call `await page.keyboard.insertText('playwright123');` and `await page.keyboard.press('Enter');`.",
    solution: `import { test, expect } from '@playwright/test';

test('submits login form using only the keyboard', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByLabel('Username').focus();
  await page.keyboard.insertText('qa.engineer');

  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Password')).toBeFocused();

  await page.keyboard.insertText('playwright123');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: 'Welcome, qa.engineer' })).toBeVisible();
});
`,
    whySolutionWorks:
      'In `/practice/login`, `#password` immediately follows `#username` in Tab order, and pressing `Enter` inside a form input natively triggers the form’s `submit` event—completing login with zero mouse clicks.',
    recap: [
      'Use `locator.focus()`, `page.keyboard.press()`, and `page.keyboard.insertText()` to drive keyboard flows.',
      'Verify Tab order and active focus with `await expect(locator).toBeFocused()`.',
      'Pressing `Enter` inside a focused form field tests real keyboard form submission.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-tab-key',
          kind: 'must-match',
          pattern: "\\.press\\s*\\(\\s*['\"]Tab['\"]\\s*\\)",
          failureMessage: "Use `page.keyboard.press('Tab')` (or `.press('Tab')`) to move focus to Password.",
        },
        {
          id: 'uses-enter-submit',
          kind: 'must-match',
          pattern: "(?:keyboard\\.press|\\.press)\\s*\\(\\s*['\"]Enter['\"]\\s*\\)",
          failureMessage: "Submit the form using `page.keyboard.press('Enter')` (or `.press('Enter')`).",
        },
        {
          id: 'asserts-focus',
          kind: 'must-match',
          pattern: 'toBeFocused\\s*\\(',
          failureMessage: 'Keep `toBeFocused()` to verify focus moved onto the Password field.',
        },
        {
          id: 'no-click-sign-in',
          kind: 'must-not-match',
          pattern: 'Sign In[^;\\n]*\\.click\\s*\\(',
          failureMessage: 'Do not click the Sign In button—submit the form with the Enter key instead.',
        },
      ],
      successMessage: 'Awesome! You drove the entire login flow using Tab order and the Enter key.',
      playwrightFailureHint:
        'Check whether focus actually moved onto the Password input before typing, and make sure you pressed `Enter` to submit the form.',
    },
  },
  {
    id: '3.6',
    level: 3,
    order: 6,
    title: 'Mouse work',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'mouse-work.spec.ts',
    concept:
      'Beyond clicking, Playwright models real pointer interactions cleanly. Call `locator.hover()` to move the mouse over a trigger element and open CSS `:hover` or `mouseenter` menus and tooltips before clicking a revealed item. Call `source.dragTo(target)` to perform HTML5 drag-and-drop in one line. Finally, Playwright automatically scrolls elements into view before acting on them, so you only need `locator.scrollIntoViewIfNeeded()` when you want to trigger lazy-loaded content or explicitly check an off-screen section.',
    commonMistake: {
      title: 'Forcing a click on a hidden hover-menu item instead of hovering first',
      detail:
        'Menu items revealed on hover start hidden (`display: none`). Calling `.click({ force: true })` does not simulate moving the pointer onto the parent trigger and often fails or masks broken hover behavior. Always call `.hover()` on the trigger element first.',
    },
    workedExample: {
      filename: 'mouse-interactions.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('uses hover, dragTo, and scrollIntoViewIfNeeded', async ({ page }) => {
  await page.goto('/practice/');

  await page.getByRole('button', { name: 'More Actions' }).hover();
  await page.getByRole('menuitem', { name: 'Share Link' }).click();
  await expect(page.getByTestId('mouse-status')).toHaveText('Link copied');

  await page.getByText('Drag Me').dragTo(page.getByText('Drop Zone'));
  await expect(page.getByTestId('drag-status')).toHaveText('Dropped!');

  const scrollTarget = page.getByRole('button', { name: 'Scroll Target' });
  await scrollTarget.scrollIntoViewIfNeeded();
  await scrollTarget.click();
  await expect(page.getByTestId('scroll-status')).toHaveText('Scrolled and clicked!');
});`,
      lineNotes: [
        {
          code: "await page.getByRole('button', { name: 'More Actions' }).hover();",
          explanation: 'Moves the mouse over `More Actions`, revealing the dropdown menu items.',
        },
        {
          code: "await page.getByRole('menuitem', { name: 'Share Link' }).click();",
          explanation: 'Clicks the now-visible menu item inside the open hover menu.',
        },
        {
          code: "await page.getByText('Drag Me').dragTo(page.getByText('Drop Zone'));",
          explanation: 'Drags the source element and drops it onto the drop target.',
        },
        {
          code: 'await scrollTarget.scrollIntoViewIfNeeded();',
          explanation: 'Explicitly scrolls the footer button into the viewport before interacting with it.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/`, the **Hover Menu** hides `Export Report` until you hover over `More Actions`. The starter test tries to click `Export Report` directly, so it times out waiting for the menu item to become visible. Add `.hover()` on the `More Actions` button right before clicking `Export Report`, and confirm `mouse-status` displays `"Report exported"`.',
    starterCode: `import { test, expect } from '@playwright/test';

test('reveals the hover menu and exports a report', async ({ page }) => {
  await page.goto('/practice/');

  // TODO: Hover over the 'More Actions' button to reveal the menu first
  await page.getByRole('menuitem', { name: 'Export Report' }).click({ timeout: 3000 });

  await expect(page.getByTestId('mouse-status')).toHaveText('Report exported');
});
`,
    hint: "Add `await page.getByRole('button', { name: 'More Actions' }).hover();` immediately before clicking the `Export Report` menuitem.",
    solution: `import { test, expect } from '@playwright/test';

test('reveals the hover menu and exports a report', async ({ page }) => {
  await page.goto('/practice/');

  await page.getByRole('button', { name: 'More Actions' }).hover();
  await page.getByRole('menuitem', { name: 'Export Report' }).click();

  await expect(page.getByTestId('mouse-status')).toHaveText('Report exported');
});
`,
    whySolutionWorks:
      'Hovering over `More Actions` triggers the container’s `:hover` / `mouseenter` state, switching the menu from `display: none` to visible so Playwright can click `Export Report` cleanly.',
    recap: [
      'Call `.hover()` on a menu trigger before clicking items that only appear on hover.',
      'Use `source.dragTo(target)` for HTML5 drag-and-drop interactions.',
      'Use `.scrollIntoViewIfNeeded()` when you need to scroll an off-screen element into view explicitly.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-hover',
          kind: 'must-match',
          pattern: '\\.hover\\s*\\(',
          failureMessage: 'Call `.hover()` on the `More Actions` button before clicking `Export Report`.',
        },
        {
          id: 'no-force-click',
          kind: 'must-not-match',
          pattern: 'force\\s*:\\s*true',
          failureMessage: 'Do not use `{ force: true }` — hover over `More Actions` to reveal the menu item.',
        },
        {
          id: 'checks-report-exported',
          kind: 'must-match',
          pattern: 'Report exported',
          failureMessage: "Keep the assertion checking that `mouse-status` displays `'Report exported'`.",
        },
      ],
      successMessage: 'Smooth move! Hovering revealed the menu and exported the report cleanly.',
      playwrightFailureHint:
        '`Export Report` is hidden (`display: none`) until the mouse hovers over `More Actions`. Add `.hover()` before `.click()`.',
    },
  },
  {
    id: '3.7',
    level: 3,
    order: 7,
    title: 'A full form, end to end',
    exerciseType: 'build-from-scratch',
    estimatedMinutes: 8,
    practicePage: 'register',
    runnerMode: 'spec',
    filename: 'registration-e2e.spec.ts',
    concept:
      'Real user journeys chain every form control together into one cohesive flow: text fields with `.fill()`, checkboxes and radios with `.check()` / `.uncheck()`, dropdowns with `.selectOption()`, and optional file inputs with `.setInputFiles()`. For file inputs, you do not even need a file on disk—pass an in-memory object `{ name, mimeType, buffer: Buffer.from(...) }`. Finish by clicking the submit button and asserting on the visible confirmation UI, proving the form actually accepted the submission instead of silently failing validation.',
    commonMistake: {
      title: 'Clicking submit without asserting the confirmation UI',
      detail:
        'Clicking `Register` succeeds even if required fields (like "Accept terms and conditions") were missed and the form displays an error alert instead of submitting. Always assert on the visible success banner and submitted details after clicking submit.',
    },
    workedExample: {
      filename: 'register-grace.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('registers Grace Hopper and checks summary', async ({ page }) => {
  await page.goto('/practice/register');

  await page.getByLabel('Full Name').fill('Grace Hopper');
  await page.getByLabel('Email Address').fill('grace@example.com');
  await page.getByLabel('Accept terms and conditions').check();
  await page.getByRole('radio', { name: 'QA Engineer' }).check();
  await page.getByLabel('Country').selectOption({ label: 'United Kingdom' });
  await page.getByLabel('Profile Avatar').setInputFiles({
    name: 'badge.png',
    mimeType: 'image/png',
    buffer: Buffer.from('png'),
  });

  await page.getByRole('button', { name: 'Register' }).click();

  const result = page.getByTestId('registration-result');
  await expect(result).toBeVisible();
  await expect(result).toContainText('Registration complete for Grace Hopper');
  await expect(result).toContainText('Avatar: badge.png');
});`,
      lineNotes: [
        {
          code: "await page.getByLabel('Accept terms and conditions').check();",
          explanation: 'Checks the required terms checkbox so form validation passes.',
        },
        {
          code: "await page.getByLabel('Profile Avatar').setInputFiles({ name: 'badge.png', ... });",
          explanation: 'Attaches an in-memory file buffer without touching local disk files.',
        },
        {
          code: "await page.getByRole('button', { name: 'Register' }).click();",
          explanation: 'Submits the completed registration form.',
        },
        {
          code: "await expect(result).toContainText('Registration complete for Grace Hopper');",
          explanation: 'Confirms the success card rendered with the submitted user’s name.',
        },
      ],
    },
    exercisePrompt:
      'Write a full end-to-end test from scratch against `/practice/register` for this scenario:\n- **Full Name**: `Ada Lovelace`\n- **Email Address**: `ada@example.com`\n- **Username**: `ada_qa`\n- **Preferences**: check `Email notifications`, uncheck `Weekly QA digest`, check `Accept terms and conditions`\n- **Role**: `SDET`\n- **Country**: `Canada` (`ca`), **T-Shirt Size**: `Large` (`l`), **Testing Skills**: `playwright` and `typescript`\n- *(Optional)* Attach an in-memory `avatar.png` via `.setInputFiles({ name, mimeType, buffer: Buffer.from(...) })`\n- Click **Register** and assert the confirmation card (`registration-result`) is visible and contains `Registration complete for Ada Lovelace`.',
    starterCode: `import { test, expect } from '@playwright/test';

// TODO: Write an end-to-end test on '/practice/register' that fills Ada Lovelace's
// details, sets Preferences & Role, selects Country/T-Shirt Size/Testing Skills,
// clicks 'Register', and asserts 'Registration complete for Ada Lovelace' is visible.
`,
    hint: "Fill `Full Name`, `Email Address`, and `Username` with `.fill()`; set Preferences and `SDET` with `.check()` / `.uncheck()`; pick Country, T-Shirt Size, and Testing Skills with `.selectOption()`; click `getByRole('button', { name: 'Register' })`; then assert `getByTestId('registration-result')` contains `'Registration complete for Ada Lovelace'`.",
    solution: `import { test, expect } from '@playwright/test';

test('registers Ada Lovelace end to end', async ({ page }) => {
  await page.goto('/practice/register');

  await page.getByLabel('Full Name').fill('Ada Lovelace');
  await page.getByLabel('Email Address').fill('ada@example.com');
  await page.getByLabel('Username').fill('ada_qa');

  await page.getByLabel('Email notifications').check();
  await page.getByLabel('Weekly QA digest').uncheck();
  await page.getByLabel('Accept terms and conditions').check();
  await page.getByRole('radio', { name: 'SDET' }).check();

  await page.getByLabel('Country').selectOption({ label: 'Canada' });
  await page.getByLabel('T-Shirt Size').selectOption('l');
  await page.getByLabel('Testing Skills').selectOption(['playwright', 'typescript']);
  await page.getByLabel('Profile Avatar').setInputFiles({
    name: 'avatar.png',
    mimeType: 'image/png',
    buffer: Buffer.from('png'),
  });

  await page.getByRole('button', { name: 'Register' }).click();

  const result = page.getByTestId('registration-result');
  await expect(result).toBeVisible();
  await expect(result).toContainText('Registration complete for Ada Lovelace');
  await expect(result).toContainText('Role: SDET');
  await expect(result).toContainText('Country: Canada');
});
`,
    whySolutionWorks:
      'Every required control (`Full Name`, `Email Address`, and `Accept terms and conditions`) plus the preferences, role, dropdowns, and in-memory avatar are completed before clicking `Register`, producing the `registration-result` confirmation card.',
    recap: [
      'Combine `.fill()`, `.check()`/`.uncheck()`, `.selectOption()`, and `.setInputFiles()` to drive complete forms.',
      'Use an in-memory `{ name, mimeType, buffer: Buffer.from(...) }` object to test file inputs without disk dependencies.',
      'Always assert on the visible confirmation banner after submitting a form.',
    ],
    checkSpec: {
      minPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-fill',
          kind: 'must-match',
          pattern: '\\.fill\\s*\\(',
          minMatches: 2,
          failureMessage: 'Fill the text inputs (`Full Name`, `Email Address`, etc.) using `.fill()`.',
        },
        {
          id: 'uses-check',
          kind: 'must-match',
          pattern: '\\.(?:check|setChecked)\\s*\\(',
          failureMessage: 'Use `.check()` (or `.setChecked()`) for Preferences, Terms, and Role.',
        },
        {
          id: 'uses-select-option',
          kind: 'must-match',
          pattern: '\\.selectOption\\s*\\(',
          failureMessage: 'Use `.selectOption()` to pick Country, T-Shirt Size, or Testing Skills.',
        },
        {
          id: 'uses-expect',
          kind: 'must-match',
          pattern: 'expect\\s*\\(',
          failureMessage: 'Add an `expect(...)` assertion verifying the registration confirmation.',
        },
        {
          id: 'asserts-confirmation-text',
          kind: 'must-match',
          pattern: 'Registration complete',
          failureMessage: "Assert that the confirmation card displays `'Registration complete for Ada Lovelace'`.",
        },
      ],
      successMessage: 'Complete form flow passed! You drove every control type end to end and verified the confirmation.',
      playwrightFailureHint:
        'Make sure you filled `Full Name` and `Email Address`, checked `Accept terms and conditions`, clicked `Register`, and asserted on `registration-result`.',
    },
  },
  {
    id: '3.8',
    level: 3,
    order: 8,
    title: 'Login, the canonical flow',
    exerciseType: 'build-from-scratch',
    estimatedMinutes: 8,
    practicePage: 'login',
    runnerMode: 'spec',
    filename: 'login-flow.spec.ts',
    concept:
      'Testing a login screen thoroughly means covering more than the happy path. Every real authentication flow has three canonical outcomes: valid credentials that reach the signed-in view, invalid credentials that display an authentication error, and an empty submission that triggers required-field validation. Put each outcome in its own `test()` block. Because Playwright gives every test a fresh, isolated browser context, logging in during test 1 never leaks the `pw_auth` cookie into tests 2 or 3, and any failure points straight to the broken behavior.',
    commonMistake: {
      title: 'Testing only the valid login or combining all outcomes into one test',
      detail:
        'Only verifying valid credentials leaves broken error alerts untested. Packing valid, invalid, and empty login flows into a single `test()` shares session cookies across scenarios and stops at the first failure. Write one isolated `test()` per outcome.',
    },
    workedExample: {
      filename: 'admin-login.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('admin can sign in with valid credentials', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByLabel('Username').fill('admin');
  await page.getByLabel('Password').fill('admin123');
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByRole('heading', { name: 'Welcome, admin' })).toBeVisible();
});

test('shows alert for wrong admin password', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByLabel('Username').fill('admin');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByRole('alert')).toHaveText('Invalid username or password.');
});`,
      lineNotes: [
        {
          code: "test('admin can sign in with valid credentials', async ({ page }) => {",
          explanation: 'Isolates the happy-path login in its own fresh browser context.',
        },
        {
          code: "test('shows alert for wrong admin password', async ({ page }) => {",
          explanation: 'Starts logged out in a brand-new context because cookies never leak between tests.',
        },
        {
          code: "await expect(page.getByRole('alert')).toHaveText('Invalid username or password.');",
          explanation: 'Locates the validation banner via its ARIA `alert` role and checks the exact error message.',
        },
      ],
    },
    exercisePrompt:
      'Write **three separate `test(...)` blocks** from scratch against `/practice/login`—one for each canonical outcome:\n1. **Valid login**: fill `qa.engineer` and `playwright123`, click `Sign In`, and assert the `Welcome, qa.engineer` heading is visible.\n2. **Invalid credentials**: submit a wrong password and assert the `alert` shows `"Invalid username or password."`.\n3. **Empty submission**: click `Sign In` without filling the form and assert the `alert` shows `"Username and password are required."`.',
    starterCode: `import { test, expect } from '@playwright/test';

// TODO: Write THREE separate test(...) blocks against '/practice/login':
// 1. Valid login ('qa.engineer' / 'playwright123') -> 'Welcome, qa.engineer' heading visible
// 2. Invalid credentials -> alert showing 'Invalid username or password.'
// 3. Empty submission -> alert showing 'Username and password are required.'
`,
    hint: "Create three separate `test('...', async ({ page }) => { ... })` blocks. Each starts with `await page.goto('/practice/login');`. Check the dashboard with `page.getByRole('heading', { name: 'Welcome, qa.engineer' })` and the two error banners with `page.getByRole('alert')`.",
    solution: `import { test, expect } from '@playwright/test';

test('signs in with valid credentials', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByLabel('Username').fill('qa.engineer');
  await page.getByLabel('Password').fill('playwright123');
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByRole('heading', { name: 'Welcome, qa.engineer' })).toBeVisible();
});

test('shows an alert for invalid credentials', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByLabel('Username').fill('qa.engineer');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByRole('alert')).toHaveText('Invalid username or password.');
});

test('shows validation alert on empty submission', async ({ page }) => {
  await page.goto('/practice/login');

  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByRole('alert')).toHaveText('Username and password are required.');
});
`,
    whySolutionWorks:
      'Each test runs in its own clean browser context, so test 1’s `pw_auth` cookie never interferes with tests 2 and 3. Together they prove valid authentication, wrong-credential rejection, and required-field validation.',
    recap: [
      'Cover all three login outcomes: valid credentials, invalid credentials, and empty submission.',
      'Put each outcome in its own `test()` block so browser isolation keeps cookies from leaking.',
      'Use `page.getByRole(\'alert\')` to assert user-facing validation and authentication errors.',
    ],
    checkSpec: {
      exactPassedTests: 3,
      codeChecks: [
        {
          id: 'three-separate-tests',
          kind: 'must-match',
          pattern: '\\btest\\s*\\(',
          minMatches: 3,
          failureMessage: 'Write three separate `test(...)` blocks—one for valid, invalid, and empty login.',
        },
        {
          id: 'checks-welcome-heading',
          kind: 'must-match',
          pattern: 'Welcome, qa\\.engineer',
          failureMessage: "Assert that a valid login shows `'Welcome, qa.engineer'`.",
        },
        {
          id: 'checks-invalid-credentials-alert',
          kind: 'must-match',
          pattern: 'Invalid username or password\\.',
          failureMessage: "Assert the invalid-credentials message `'Invalid username or password.'`.",
        },
        {
          id: 'checks-empty-fields-alert',
          kind: 'must-match',
          pattern: 'Username and password are required\\.',
          failureMessage: "Assert the empty-submission message `'Username and password are required.'`.",
        },
      ],
      successMessage: 'All 3 isolated login tests passed! You have mastered Level 3 actions and forms.',
      playwrightFailureHint:
        'Write exactly 3 passing `test(...)` blocks against `/practice/login` covering valid login, invalid credentials, and empty submission.',
    },
  },
];

export const LEVEL_3_QUIZ: LevelQuiz = {
  level: 3,
  title: 'Level 3 Check — Actions and forms',
  passingScore: 4,
  questions: [
    {
      id: 'q3-1',
      sourceLessonId: '3.1',
      prompt:
        'A `.click()` call times out because a loading modal temporarily covers the Submit button. Why is adding `{ force: true }` usually the wrong fix?',
      codeSnippet: `await page.getByRole('button', { name: 'Submit' }).click({ force: true });`,
      options: [
        {
          id: 'a',
          label: 'It skips Playwright’s actionability checks (visible, enabled, unobstructed), which can hide real UI bugs where users cannot click the button either.',
        },
        {
          id: 'b',
          label: 'It always triggers a double-click instead of a single left-click.',
        },
        {
          id: 'c',
          label: 'It only works in Firefox and throws an error in Chromium.',
        },
        {
          id: 'd',
          label: 'It disables all assertions for the rest of the test file.',
        },
      ],
      correctOptionId: 'a',
      explanation:
        '`{ force: true }` bypasses actionability checks like visibility and hit-target reachability. Instead of forcing clicks through an overlay, wait for the blocking UI to finish.',
    },
    {
      id: 'q3-2',
      sourceLessonId: '3.2',
      prompt: 'When should you choose `.pressSequentially()` over `.fill()`?',
      options: [
        {
          id: 'a',
          label: 'For every text input in your suite, because `.fill()` does not work on `<input type="text">`.',
        },
        {
          id: 'b',
          label: 'Only when the control reacts to individual `keydown`/`keyup` events (like live keystroke counters or autocomplete); otherwise default to `.fill()`.',
        },
        {
          id: 'c',
          label: 'Whenever you want Playwright to automatically clear the existing text first.',
        },
        {
          id: 'd',
          label: 'Only when filling `<textarea>` fields.',
        },
      ],
      correctOptionId: 'b',
      explanation:
        '`.fill()` clears and replaces text atomically and is faster for normal forms. `.pressSequentially()` appends character-by-character and should be reserved for inputs that depend on per-keystroke events.',
    },
    {
      id: 'q3-3',
      sourceLessonId: '3.3',
      prompt:
        'On `/practice/register`, the "Weekly QA digest" checkbox starts checked by default. Why is `.check()` / `.uncheck()` safer than `.click()`?',
      options: [
        {
          id: 'a',
          label: '`.click()` cannot interact with `<input type="checkbox">` elements in Playwright.',
        },
        {
          id: 'b',
          label: '`.check()` and `.uncheck()` bypass form validation rules on submit.',
        },
        {
          id: 'c',
          label: '`.click()` blindly toggles the current state, whereas `.check()` and `.uncheck()` are idempotent and guarantee the intended final state.',
        },
        {
          id: 'd',
          label: '`.uncheck()` automatically resets every other field in the form.',
        },
      ],
      correctOptionId: 'c',
      explanation:
        '`.click()` always flips a checkbox regardless of how it started. `.check()`, `.uncheck()`, and `.setChecked(boolean)` check the current state first and verify the final state.',
    },
    {
      id: 'q3-4',
      sourceLessonId: '3.4',
      prompt:
        'Given `<select>` containing `<option value="ca">Canada</option>`, you call `await country.selectOption({ label: \'Canada\' })`. Which assertion passes?',
      codeSnippet: `<select id="country">\n  <option value="ca">Canada</option>\n</select>`,
      options: [
        {
          id: 'a',
          label: "await expect(country).toHaveValue('Canada');",
        },
        {
          id: 'b',
          label: "await expect(country).toHaveValue('ca');",
        },
        {
          id: 'c',
          label: "await expect(country).toBeChecked('ca');",
        },
        {
          id: 'd',
          label: "await expect(country).toHaveValues('Canada');",
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Even when you select an option by `{ label: \'Canada\' }`, the `<select>` element’s value is the `<option>`’s `value` attribute (`\'ca\'`). `toHaveValue()` always checks that `value` attribute.',
    },
    {
      id: 'q3-5',
      sourceLessonId: '3.5',
      prompt:
        'A learner writes the code below right after opening `/practice/login`, and nothing gets typed into Username. What went wrong?',
      codeSnippet: `await page.goto('/practice/login');\nawait page.keyboard.insertText('qa.engineer');\nawait page.keyboard.press('Enter');`,
      options: [
        {
          id: 'a',
          label: '`page.keyboard` sends input to whatever element currently holds focus—nothing focused the Username input first.',
        },
        {
          id: 'b',
          label: '`page.keyboard.insertText()` only accepts numbers, not letters or dots.',
        },
        {
          id: 'c',
          label: '`page.keyboard.press(\'Enter\')` must be called before `insertText()`.',
        },
        {
          id: 'd',
          label: '`page.goto()` disables keyboard input until you call `.hover()`.',
        },
      ],
      correctOptionId: 'a',
      explanation:
        '`page.keyboard` acts on whichever element is currently focused in the browser. Always focus the starting input (e.g., `await page.getByLabel(\'Username\').focus()`) and confirm Tab stops with `toBeFocused()`.',
    },
  ],
};
