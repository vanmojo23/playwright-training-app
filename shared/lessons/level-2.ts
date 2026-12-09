import type { Lesson, LevelQuiz } from '../types.ts';

export const LEVEL_2_LESSONS: Lesson[] = [
  // =========================================================================
  // 2.1 What a locator is
  // =========================================================================
  {
    id: '2.1',
    level: 2,
    order: 1,
    title: 'What a locator is',
    exerciseType: 'predict-then-run',
    estimatedMinutes: 4,
    practicePage: 'todo',
    runnerMode: 'spec',
    filename: 'locator-laziness.spec.ts',
    concept:
      'A Playwright locator is not a frozen snapshot of a DOM node — it is a lazy recipe for finding an element whenever you act on it or assert against it. Calling `page.getByText(\'Buy test data\')` does not query the browser yet; Playwright resolves the locator fresh against the live DOM on every action and assertion. That means you can define a locator before an element even exists, and reuse it safely after re-renders. Throughout Level 2, follow Playwright’s locator priority order: `getByRole` first, then `getByLabel`, `getByText`, `getByPlaceholder`, `getByAltText`, and `getByTitle`, then `getByTestId`, and CSS/XPath only as a last resort.',
    commonMistake: {
      title: 'Thinking a locator captures a DOM element at the moment you define it',
      detail:
        'Unlike `document.querySelector()` or element handles, a Playwright locator never stores a stale DOM reference. It re-runs its query on every action and assertion, so defining it before an item appears — or keeping it across DOM updates — works reliably.',
    },
    workedExample: {
      filename: 'lazy-locator.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('a locator stays fresh as the DOM changes', async ({ page }) => {
  await page.goto('/practice/todo');

  const addedTask = page.getByText('Review locator priority');

  await page.getByLabel('New to-do').fill('Review locator priority');
  await page.getByRole('button', { name: 'Add' }).click();

  await expect(addedTask).toBeVisible();
});`,
      lineNotes: [
        {
          code: "const addedTask = page.getByText('Review locator priority');",
          explanation:
            'Defines a lazy locator description — no browser query runs on this line, so no `await` is needed.',
        },
        {
          code: "await page.getByLabel('New to-do').fill('Review locator priority');",
          explanation: 'Locates the labeled input and types a new task into the form.',
        },
        {
          code: "await page.getByRole('button', { name: 'Add' }).click();",
          explanation: 'Clicks the Add button, inserting the new item into the live DOM.',
        },
        {
          code: 'await expect(addedTask).toBeVisible();',
          explanation:
            'Resolves `addedTask` against the updated DOM and verifies the new task is visible.',
        },
      ],
    },
    exercisePrompt:
      'Read the test below before running it. Notice that `newItem` is declared before `"Buy test data"` is ever added to `/practice/todo`. Pick what you think will happen when the test runs, then click **Run** to verify.',
    starterCode: `import { test, expect } from '@playwright/test';

test('locator finds an item added after it was defined', async ({ page }) => {
  await page.goto('/practice/todo');

  // Defined BEFORE "Buy test data" exists on the page
  const newItem = page.getByText('Buy test data');

  await page.getByLabel('New to-do').fill('Buy test data');
  await page.getByRole('button', { name: 'Add' }).click();

  await expect(newItem).toBeVisible();
});
`,
    predict: {
      question:
        'What happens when Playwright runs this test, given that `newItem` is defined before "Buy test data" is added to the page?',
      options: [
        {
          id: 'a',
          label: 'It fails immediately when `newItem` is defined because the text is not in the DOM yet.',
        },
        {
          id: 'b',
          label: 'It passes because locators are lazy and re-query the live DOM when `expect(newItem).toBeVisible()` runs.',
        },
        {
          id: 'c',
          label: 'It fails at `toBeVisible()` because `newItem` captured an empty snapshot on line 7.',
        },
        {
          id: 'd',
          label: 'It passes only if you redefine `newItem` after clicking Add.',
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Playwright locators are lazy descriptions, not captured DOM nodes. Defining `const newItem = page.getByText(\'Buy test data\')` does not touch the page yet — Playwright resolves it fresh when `expect(newItem).toBeVisible()` runs after the item is added.',
    },
    hint: 'Notice there is no `await` on `const newItem = page.getByText(...)` — Playwright has not queried the browser on that line yet.',
    solution: `import { test, expect } from '@playwright/test';

test('locator finds an item added after it was defined', async ({ page }) => {
  await page.goto('/practice/todo');

  // Defined BEFORE "Buy test data" exists on the page
  const newItem = page.getByText('Buy test data');

  await page.getByLabel('New to-do').fill('Buy test data');
  await page.getByRole('button', { name: 'Add' }).click();

  await expect(newItem).toBeVisible();
});
`,
    whySolutionWorks:
      'Because a locator is only a query recipe, `newItem` does not evaluate until `expect(newItem).toBeVisible()` runs — by which time `"Buy test data"` has been added to the to-do list.',
    recap: [
      'A locator is a lazy description of an element, never a frozen DOM snapshot.',
      'Playwright re-queries the live DOM on every action and assertion.',
      'Priority order to remember: `getByRole` first, then `getByLabel`/`getByText`/`getByPlaceholder`/`getByAltText`/`getByTitle`, then `getByTestId`, and CSS/XPath last.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'keeps-lazy-locator',
          kind: 'must-match',
          pattern: "getByText\\s*\\(\\s*['\"]Buy test data['\"]\\s*\\)",
          failureMessage: 'Keep the `page.getByText(\'Buy test data\')` locator in the test.',
        },
        {
          id: 'keeps-visibility-assertion',
          kind: 'must-match',
          pattern: 'toBeVisible\\s*\\(',
          failureMessage: 'Keep the `toBeVisible()` assertion to verify the lazy locator resolves.',
        },
      ],
      successMessage:
        'Spot on! Your prediction matched the run — locators are lazy and resolve fresh on every use.',
      playwrightFailureHint:
        'Reset to the starter code if you edited it — the original test should pass as-is.',
    },
  },

  // =========================================================================
  // 2.2 Locating by role
  // =========================================================================
  {
    id: '2.2',
    level: 2,
    order: 2,
    title: 'Locating by role',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'todo',
    runnerMode: 'spec',
    filename: 'role-locators.spec.ts',
    concept:
      '`page.getByRole()` is number one in Playwright’s locator priority order because it locates elements the way users and screen readers perceive them. Semantic HTML gives elements built-in ARIA roles: `<h1>`–`<h6>` are `heading`, `<button>` is `button`, `<a href>` is `link`, `<input type="text">` is `textbox`, `<input type="checkbox">` is `checkbox`, and `<li>` is `listitem`. Pairing a role with its accessible `name` — such as `page.getByRole(\'button\', { name: \'Add\' })` — uniquely identifies controls without coupling tests to CSS classes or DOM depth. If an interactive element cannot be found with `getByRole`, that often reveals a real accessibility bug.',
    commonMistake: {
      title: 'Passing HTML tag names instead of ARIA role names to getByRole()',
      detail:
        '`getByRole()` expects ARIA roles, not HTML tag names. Use `\'heading\'` (not `\'h1\'`), `\'link\'` (not `\'a\'`), `\'textbox\'` (not `\'input\'`), and `\'listitem\'` (not `\'li\'`).',
    },
    workedExample: {
      filename: 'role-example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('locate controls by ARIA role and accessible name', async ({ page }) => {
  await page.goto('/practice/');

  await expect(page.getByRole('heading', { name: 'Playwright Practice Sandbox' })).toBeVisible();
  await page.getByRole('button', { name: 'Get Started' }).click();
  await expect(page.getByRole('link', { name: 'To-Do List' })).toBeVisible();
});`,
      lineNotes: [
        {
          code: "await expect(page.getByRole('heading', { name: 'Playwright Practice Sandbox' })).toBeVisible();",
          explanation: 'Matches the `<h1>` by its `heading` role and visible text name.',
        },
        {
          code: "await page.getByRole('button', { name: 'Get Started' }).click();",
          explanation: 'Finds the button by its `button` role and accessible label, then clicks it.',
        },
        {
          code: "await expect(page.getByRole('link', { name: 'To-Do List' })).toBeVisible();",
          explanation: 'Matches the `<a href>` navigation link using the `link` role.',
        },
      ],
    },
    exercisePrompt:
      'The test below targets four elements on `/practice/todo`, but each `getByRole()` call currently uses the wrong ARIA role. Replace the four wrong roles with `heading`, `textbox`, `button`, and `checkbox` so all four assertions pass.',
    starterCode: `import { test, expect } from '@playwright/test';

test('locate four different roles on the to-do page', async ({ page }) => {
  await page.goto('/practice/todo');

  // TODO: Replace each wrong role below with the right ARIA role:
  // 'heading', 'textbox', 'button', or 'checkbox'
  const pageTitle = page.getByRole('banner', { name: 'To-Do List' });
  const newTodoInput = page.getByRole('searchbox', { name: 'New to-do' });
  const addButton = page.getByRole('link', { name: 'Add' });
  const roleTaskCheckbox = page.getByRole('radio', { name: 'Toggle Learn role locators' });

  await expect(pageTitle).toBeVisible();
  await expect(newTodoInput).toBeVisible();
  await expect(addButton).toBeVisible();
  await expect(roleTaskCheckbox).not.toBeChecked();
});
`,
    hint: 'Match each control to its ARIA role: `<h1>` -> `heading`, `<input type="text">` -> `textbox`, `<button>` -> `button`, and `<input type="checkbox">` -> `checkbox`.',
    solution: `import { test, expect } from '@playwright/test';

test('locate four different roles on the to-do page', async ({ page }) => {
  await page.goto('/practice/todo');

  const pageTitle = page.getByRole('heading', { name: 'To-Do List' });
  const newTodoInput = page.getByRole('textbox', { name: 'New to-do' });
  const addButton = page.getByRole('button', { name: 'Add' });
  const roleTaskCheckbox = page.getByRole('checkbox', { name: 'Toggle Learn role locators' });

  await expect(pageTitle).toBeVisible();
  await expect(newTodoInput).toBeVisible();
  await expect(addButton).toBeVisible();
  await expect(roleTaskCheckbox).not.toBeChecked();
});
`,
    whySolutionWorks:
      'Each element on `/practice/todo` exposes its semantic ARIA role and accessible name (`heading` from `<h1>`, `textbox` from the labeled text input, `button` from `<button>`, and `checkbox` from the task checkbox’s `aria-label`).',
    recap: [
      '`getByRole(role, { name })` is Playwright’s top-priority locator.',
      'Common roles are `heading`, `button`, `link`, `textbox`, `checkbox`, and `listitem`.',
      'Accessible names come from visible text, associated `<label>` elements, or `aria-label`.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'at-least-four-role-locators',
          kind: 'must-match',
          pattern: 'getByRole\\s*\\(',
          minMatches: 4,
          failureMessage: 'Use at least four `getByRole(...)` locators in your test.',
        },
        {
          id: 'uses-heading-role',
          kind: 'must-match',
          pattern: "getByRole\\s*\\(\\s*['\"]heading['\"]",
          failureMessage: "Locate the page title with `getByRole('heading', ...)`.",
        },
        {
          id: 'uses-textbox-role',
          kind: 'must-match',
          pattern: "getByRole\\s*\\(\\s*['\"]textbox['\"]",
          failureMessage: "Locate the new to-do input with `getByRole('textbox', ...)`.",
        },
        {
          id: 'uses-button-role',
          kind: 'must-match',
          pattern: "getByRole\\s*\\(\\s*['\"]button['\"]",
          failureMessage: "Locate the Add button with `getByRole('button', ...)`.",
        },
        {
          id: 'uses-checkbox-role',
          kind: 'must-match',
          pattern: "getByRole\\s*\\(\\s*['\"]checkbox['\"]",
          failureMessage: "Locate the task toggle with `getByRole('checkbox', ...)`.",
        },
      ],
      successMessage:
        'Nice work! You located all four semantic controls using Playwright’s top-priority `getByRole` locator.',
      playwrightFailureHint:
        'Check which ARIA role failed in the output — remember `<h1>` is `heading`, text `<input>` is `textbox`, `<button>` is `button`, and checkbox `<input>` is `checkbox`.',
    },
  },

  // =========================================================================
  // 2.3 Locating by label, placeholder, and text
  // =========================================================================
  {
    id: '2.3',
    level: 2,
    order: 3,
    title: 'Locating by label, placeholder, and text',
    exerciseType: 'fill-in-the-blank',
    estimatedMinutes: 6,
    practicePage: 'register',
    runnerMode: 'spec',
    filename: 'label-placeholder-text.spec.ts',
    concept:
      'Next in Playwright’s locator priority order after `getByRole` are three user-facing locators built for forms and page copy. Use `getByLabel()` to find form controls by their `<label>` or `aria-label` — it is the cleanest way to locate inputs, selects, and checkboxes. Use `getByPlaceholder()` when an input has placeholder text rather than a visible label. Use `getByText()` for non-interactive copy like labels, legends, or helper messages. By default, `getByText()` performs a case-insensitive substring match: `getByText(\'Country\')` also matches `"Select a country"`. Pass `{ exact: true }` whenever you need an exact full-string match.',
    commonMistake: {
      title: 'Forgetting that getByText() uses case-insensitive substring matching by default',
      detail:
        'Calling `page.getByText(\'Country\')` matches both the `"Country"` label and the `"Select a country"` option, causing a strict-mode error. Pass `{ exact: true }` whenever a short word can appear inside longer text.',
    },
    workedExample: {
      filename: 'form-locators-example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('locate form fields and copy on the login page', async ({ page }) => {
  await page.goto('/practice/login');

  await expect(page.getByLabel('Username')).toBeVisible();
  await expect(page.getByPlaceholder('Enter your password')).toBeVisible();
  await expect(page.getByText('Test Accounts', { exact: true })).toBeVisible();
});`,
      lineNotes: [
        {
          code: "await expect(page.getByLabel('Username')).toBeVisible();",
          explanation: 'Finds the username `<input>` via its associated `<label for="username">`.',
        },
        {
          code: "await expect(page.getByPlaceholder('Enter your password')).toBeVisible();",
          explanation: 'Matches the password input by its `placeholder` attribute.',
        },
        {
          code: "await expect(page.getByText('Test Accounts', { exact: true })).toBeVisible();",
          explanation: 'Matches the exact text `"Test Accounts"` without matching partial substrings.',
        },
      ],
    },
    exercisePrompt:
      'Fill in the six `TODO_*` blanks on `/practice/register` by choosing the right locator family for each described element: `getByLabel` for labeled inputs, `getByPlaceholder` for placeholder-described fields, and `getByText(..., { exact: true })` for exact visible text (notice `"Country"` also appears inside `"Select a country"`).',
    starterCode: `import { test, expect } from '@playwright/test';

test('choose the right locator family for six elements', async ({ page }) => {
  await page.goto('/practice/register');

  // 1. Locate the "Full Name" input by its <label>
  const fullName = page.locator('TODO_LABEL_FULL_NAME');

  // 2. Locate the "Email Address" input by its <label>
  const email = page.locator('TODO_LABEL_EMAIL');

  // 3. Locate the Username input by its placeholder "ada_qa"
  const username = page.locator('TODO_PLACEHOLDER_USERNAME');

  // 4. Locate the Bio textarea by its placeholder "Tell us about your QA background"
  const bio = page.locator('TODO_PLACEHOLDER_BIO');

  // 5. Locate the exact text "Country" (must NOT also match "Select a country")
  const countryLabel = page.locator('TODO_EXACT_TEXT_COUNTRY');

  // 6. Locate the exact text "Preferences" legend
  const preferencesLegend = page.locator('TODO_EXACT_TEXT_PREFERENCES');

  await expect(fullName).toBeVisible();
  await expect(email).toBeVisible();
  await expect(username).toBeVisible();
  await expect(bio).toBeVisible();
  await expect(countryLabel).toBeVisible();
  await expect(preferencesLegend).toBeVisible();
});
`,
    hint: 'Use `page.getByLabel(...)` for 1–2, `page.getByPlaceholder(...)` for 3–4, and `page.getByText(\'Country\', { exact: true })` / `page.getByText(\'Preferences\', { exact: true })` for 5–6.',
    solution: `import { test, expect } from '@playwright/test';

test('choose the right locator family for six elements', async ({ page }) => {
  await page.goto('/practice/register');

  const fullName = page.getByLabel('Full Name');
  const email = page.getByLabel('Email Address');
  const username = page.getByPlaceholder('ada_qa');
  const bio = page.getByPlaceholder('Tell us about your QA background');
  const countryLabel = page.getByText('Country', { exact: true });
  const preferencesLegend = page.getByText('Preferences', { exact: true });

  await expect(fullName).toBeVisible();
  await expect(email).toBeVisible();
  await expect(username).toBeVisible();
  await expect(bio).toBeVisible();
  await expect(countryLabel).toBeVisible();
  await expect(preferencesLegend).toBeVisible();
});
`,
    whySolutionWorks:
      '`getByLabel` connects directly to the form inputs via their `<label>` tags, `getByPlaceholder` matches the inputs’ placeholder strings, and `getByText(..., { exact: true })` prevents `"Country"` from colliding with the `"Select a country"` option.',
    recap: [
      'Use `getByLabel()` for labeled form fields and `getByPlaceholder()` when only placeholder text is available.',
      'Use `getByText()` for non-interactive copy such as labels, legends, and helper messages.',
      'Pass `{ exact: true }` to `getByText()` when substring matching could hit another element.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-get-by-label',
          kind: 'must-match',
          pattern: 'getByLabel\\s*\\(',
          minMatches: 2,
          failureMessage: 'Use `getByLabel(...)` for both labeled inputs (`Full Name` and `Email Address`).',
        },
        {
          id: 'uses-get-by-placeholder',
          kind: 'must-match',
          pattern: 'getByPlaceholder\\s*\\(',
          minMatches: 2,
          failureMessage: 'Use `getByPlaceholder(...)` for both placeholder-described fields (`ada_qa` and Bio).',
        },
        {
          id: 'uses-get-by-text',
          kind: 'must-match',
          pattern: 'getByText\\s*\\(',
          minMatches: 2,
          failureMessage: 'Use `getByText(...)` for the two text elements (`Country` and `Preferences`).',
        },
        {
          id: 'uses-exact-true',
          kind: 'must-match',
          pattern: 'exact\\s*:\\s*true',
          minMatches: 1,
          failureMessage: "Pass `{ exact: true }` to `getByText('Country', { exact: true })` so it does not match 'Select a country'.",
        },
        {
          id: 'no-todo-placeholders',
          kind: 'must-not-match',
          pattern: 'TODO_',
          failureMessage: 'Replace all six `TODO_*` placeholder locators.',
        },
      ],
      successMessage:
        'Well done! You matched all six elements using `getByLabel`, `getByPlaceholder`, and exact `getByText`.',
      playwrightFailureHint:
        'If Playwright reports a strict-mode violation on "Country", add `{ exact: true }` as the second argument to `getByText`.',
    },
  },

  // =========================================================================
  // 2.4 Locating by test id and alt text
  // =========================================================================
  {
    id: '2.4',
    level: 2,
    order: 4,
    title: 'Locating by test id and alt text',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 5,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'testid-and-alt-text.spec.ts',
    concept:
      'For images, use `page.getByAltText()` to locate an `<img>` by its `alt` text — matching what screen readers announce. When a dynamic value or non-interactive readout has no stable role, label, or fixed text (such as a release build number), step down Playwright’s priority order to `page.getByTestId()`. By default, `getByTestId(\'build-version\')` reads the `data-testid` attribute, giving developers and QA an explicit contract that survives copy and CSS changes. If your codebase uses another attribute such as `data-qa`, configure `use: { testIdAttribute: \'data-qa\' }` once in `playwright.config.ts` so every `getByTestId()` call uses it automatically.',
    commonMistake: {
      title: 'Defaulting to getByTestId() for every element instead of user-facing locators',
      detail:
        'Putting `data-testid` on buttons, links, and form inputs hides accessibility regressions like missing labels or clickable `<div>` tags. Always check `getByRole`, `getByLabel`, and `getByAltText` first, and reserve `getByTestId` for elements without a user-facing hook.',
    },
    workedExample: {
      filename: 'alt-and-testid-example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('locate an image by alt text and a dynamic total by test id', async ({ page }) => {
  await page.goto('/practice/shop');

  await expect(page.getByAltText('Playwright Handbook')).toBeVisible();
  await expect(page.getByTestId('cart-total')).toHaveText('$0.00');
});`,
      lineNotes: [
        {
          code: "await expect(page.getByAltText('Playwright Handbook')).toBeVisible();",
          explanation: 'Finds the product thumbnail `<img>` using its accessible `alt` attribute.',
        },
        {
          code: "await expect(page.getByTestId('cart-total')).toHaveText('$0.00');",
          explanation:
            'Targets the dynamic cart total readout via `data-testid="cart-total"` because its text changes as items are added.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/`, the Resilient Locators section renders the sandbox logo (`alt="Playwright Sandbox Logo"`) and a dynamic build badge (`data-testid="build-version"`). Update the starter test to locate both with `getByAltText` and `getByTestId` so the assertions pass.',
    starterCode: `import { test, expect } from '@playwright/test';

test('verify sandbox logo and build version badge', async ({ page }) => {
  await page.goto('/practice/');

  // TODO: Update both locators to match the real alt text and data-testid on /practice/
  const logo = page.getByAltText('Wrong Logo Alt');
  const buildVersion = page.getByTestId('wrong-test-id');

  await expect(logo).toBeVisible();
  await expect(buildVersion).toHaveText('v2.4.0-sandbox');
});
`,
    hint: "Inspect the Resilient Locators section on `/practice/`: the logo uses `alt=\"Playwright Sandbox Logo\"` and the version badge uses `data-testid=\"build-version\"`.",
    solution: `import { test, expect } from '@playwright/test';

test('verify sandbox logo and build version badge', async ({ page }) => {
  await page.goto('/practice/');

  const logo = page.getByAltText('Playwright Sandbox Logo');
  const buildVersion = page.getByTestId('build-version');

  await expect(logo).toBeVisible();
  await expect(buildVersion).toHaveText('v2.4.0-sandbox');
});
`,
    whySolutionWorks:
      '`getByAltText(\'Playwright Sandbox Logo\')` verifies the image has meaningful alternative text, while `getByTestId(\'build-version\')` gives a stable hook for a version string that changes across releases.',
    recap: [
      'Use `getByAltText()` to locate images by their `alt` attribute.',
      'Use `getByTestId()` when no user-facing role, label, or stable text fits.',
      'Customize the attribute globally with `use: { testIdAttribute: \'data-qa\' }` in `playwright.config.ts`.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-get-by-alt-text',
          kind: 'must-match',
          pattern: 'getByAltText\\s*\\(',
          failureMessage: 'Locate the sandbox logo using `page.getByAltText(...)`.',
        },
        {
          id: 'uses-get-by-test-id',
          kind: 'must-match',
          pattern: 'getByTestId\\s*\\(',
          failureMessage: 'Locate the build version badge using `page.getByTestId(...)`.',
        },
        {
          id: 'no-raw-locator-bypass',
          kind: 'must-not-match',
          pattern: '\\.locator\\s*\\(',
          failureMessage: 'Use `getByAltText()` and `getByTestId()` rather than raw `page.locator()`.',
        },
      ],
      successMessage:
        'Great job! You combined `getByAltText` for the logo with `getByTestId` for the dynamic build badge.',
      playwrightFailureHint:
        'Double-check the exact spelling: `Playwright Sandbox Logo` for the image alt text and `build-version` for the test id.',
    },
  },

  // =========================================================================
  // 2.5 CSS and XPath, honestly
  // =========================================================================
  {
    id: '2.5',
    level: 2,
    order: 5,
    title: 'CSS and XPath, honestly',
    exerciseType: 'fix-the-broken-test',
    estimatedMinutes: 5,
    practicePage: 'home',
    runnerMode: 'spec',
    filename: 'replace-brittle-css.spec.ts',
    concept:
      '`page.locator()` accepts any CSS selector or XPath expression, and it sits at the very bottom of Playwright’s priority order for an honest reason: CSS classes and DOM paths describe styling and markup structure, not user behavior. When a redesign renames `.legacy-cta-btn` to `.btn-v2-action` or adds a wrapper `<div>`, CSS and XPath tests break even though the feature works fine for users. Reserve `page.locator()` strictly for third-party widgets or legacy markup you cannot add roles or `data-testid` to — everywhere else, replace class selectors with `getByRole()`.',
    commonMistake: {
      title: 'Fixing a broken CSS class selector by swapping in the newly renamed CSS class',
      detail:
        'Changing `page.locator(\'.legacy-cta-btn\')` to `page.locator(\'.btn-v2-action\')` only buys time until the next redesign. Switching to `page.getByRole(\'button\', { name: \'Launch Demo\' })` makes the test resilient to future CSS changes.',
    },
    workedExample: {
      filename: 'resilient-vs-brittle.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('prefer role locators over brittle CSS selectors', async ({ page }) => {
  await page.goto('/practice/');

  // Resilient: tracks the visible button users click, regardless of CSS class names
  await page.getByRole('button', { name: 'Check Status' }).click();
  await expect(page.getByTestId('home-status')).toHaveText('All 9 practice pages online');
});`,
      lineNotes: [
        {
          code: "await page.getByRole('button', { name: 'Check Status' }).click();",
          explanation:
            'Replaces styling-coupled selectors like `.btn-row > button:nth-child(2)` with a resilient role locator.',
        },
        {
          code: "await expect(page.getByTestId('home-status')).toHaveText('All 9 practice pages online');",
          explanation: 'Verifies the status banner updates after clicking the button.',
        },
      ],
    },
    exercisePrompt:
      'A redesign on `/practice/` renamed the **Launch Demo** button’s class from `.legacy-cta-btn` to `.btn-v2-action`, breaking the test below. Fix the test by replacing the brittle CSS class selector with `page.getByRole(\'button\', { name: \'Launch Demo\' })` — do **not** swap in `.btn-v2-action`!',
    starterCode: `import { test, expect } from '@playwright/test';

test('launches the sandbox demo', async ({ page }) => {
  await page.goto('/practice/');

  // Broken after redesign: .legacy-cta-btn was renamed to .btn-v2-action
  await page.locator('.legacy-cta-btn').click({ timeout: 3000 });

  await expect(page.getByTestId('home-status')).toHaveText('Demo launched!');
});
`,
    hint: "Delete `page.locator('.legacy-cta-btn')` and replace it with `page.getByRole('button', { name: 'Launch Demo' })`.",
    solution: `import { test, expect } from '@playwright/test';

test('launches the sandbox demo', async ({ page }) => {
  await page.goto('/practice/');

  await page.getByRole('button', { name: 'Launch Demo' }).click();

  await expect(page.getByTestId('home-status')).toHaveText('Demo launched!');
});
`,
    whySolutionWorks:
      '`page.getByRole(\'button\', { name: \'Launch Demo\' })` finds the button by its semantic role and visible label, so future CSS class renames will never break the test.',
    recap: [
      'CSS and XPath via `page.locator()` are last-resort tools for markup you cannot otherwise target.',
      'Class-based selectors break during styling refactors even when user behavior is unchanged.',
      'When a CSS selector breaks, replace it with `getByRole()` rather than another class name.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'removed-legacy-class',
          kind: 'must-not-match',
          pattern: '\\.legacy-cta-btn',
          failureMessage: 'Remove the broken `.legacy-cta-btn` selector from the test.',
        },
        {
          id: 'no-css-class-locator',
          kind: 'must-not-match',
          pattern: "\\.locator\\s*\\(\\s*['\"]\\.",
          failureMessage:
            'Do not replace `.legacy-cta-btn` with another CSS class selector like `.btn-v2-action` — use `getByRole()` instead.',
        },
        {
          id: 'uses-get-by-role',
          kind: 'must-match',
          pattern: 'getByRole\\s*\\(',
          failureMessage: "Use `page.getByRole('button', { name: 'Launch Demo' })` to locate the button resiliently.",
        },
      ],
      successMessage:
        'Resilient fix! Replacing the brittle CSS class with `getByRole` protects this test from future redesigns.',
      playwrightFailureHint:
        'Replace `page.locator(\'.legacy-cta-btn\')` with `page.getByRole(\'button\', { name: \'Launch Demo\' })`.',
    },
  },

  // =========================================================================
  // 2.6 Strictness
  // =========================================================================
  {
    id: '2.6',
    level: 2,
    order: 6,
    title: 'Strictness',
    exerciseType: 'fix-the-broken-test',
    estimatedMinutes: 5,
    practicePage: 'shop',
    runnerMode: 'spec',
    filename: 'strict-mode.spec.ts',
    concept:
      'Playwright locators are **strict by default**. When you call an action like `.click()` or a single-element assertion like `expect(locator).toBeVisible()`, Playwright expects the locator to match **exactly one** element. If two or more elements match, Playwright immediately throws a `strict mode violation` error instead of guessing which one to click. Strictness is a built-in safety net: an ambiguous locator risks interacting with the wrong card or row whenever the UI grows. The right fix is to narrow the locator — by scoping it inside a unique container — so it resolves to one exact element.',
    commonMistake: {
      title: 'Silencing a strict-mode violation with .first() without checking what it matches',
      detail:
        'Tacking `.first()` onto an ambiguous locator hides the error, but if items are reordered your test clicks the wrong element. Scope the locator to the specific card or section you actually intend to act on.',
    },
    workedExample: {
      filename: 'strictness-example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('scope a repeated button to its specific card', async ({ page }) => {
  await page.goto('/practice/');

  // Scoping to the Team Plan card avoids colliding with Starter Plan's "Learn More" button
  const teamCard = page.getByTestId('team-plan-card');
  await teamCard.getByRole('button', { name: 'Learn More' }).click();

  await expect(page.getByTestId('home-status')).toHaveText('Selected Team Plan');
});`,
      lineNotes: [
        {
          code: "const teamCard = page.getByTestId('team-plan-card');",
          explanation: 'Scopes the search to the single Team Plan card container.',
        },
        {
          code: "await teamCard.getByRole('button', { name: 'Learn More' }).click();",
          explanation:
            'Finds the single "Learn More" button inside `teamCard`, satisfying strict mode.',
        },
        {
          code: "await expect(page.getByTestId('home-status')).toHaveText('Selected Team Plan');",
          explanation: 'Confirms the exact intended card’s button was clicked.',
        },
      ],
    },
    exercisePrompt:
      'Run the starter test on `/practice/shop` first to see Playwright’s **strict mode violation** — all five product cards have an **Add to Cart** button. Fix the test so it specifically clicks **Add to Cart** inside the **Playwright Handbook** ($35.00) card (for example by narrowing `page.getByTestId(\'product-card\')` with `.filter({ hasText: \'Playwright Handbook\' })`), without using `.first()`, `.last()`, or `.nth()`.',
    starterCode: `import { test, expect } from '@playwright/test';

test('adds Playwright Handbook to the cart', async ({ page }) => {
  await page.goto('/practice/shop');

  // Strict mode violation: 5 product cards have an "Add to Cart" button!
  await page.getByRole('button', { name: 'Add to Cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(page.getByTestId('cart-total')).toHaveText('$35.00');
});
`,
    hint: "Scope the button to the Playwright Handbook card: `page.getByTestId('product-card').filter({ hasText: 'Playwright Handbook' }).getByRole('button', { name: 'Add to Cart' })`.",
    solution: `import { test, expect } from '@playwright/test';

test('adds Playwright Handbook to the cart', async ({ page }) => {
  await page.goto('/practice/shop');

  const handbookCard = page
    .getByTestId('product-card')
    .filter({ hasText: 'Playwright Handbook' });
  await handbookCard.getByRole('button', { name: 'Add to Cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(page.getByTestId('cart-total')).toHaveText('$35.00');
});
`,
    whySolutionWorks:
      'Narrowing `product-card` to the card containing `"Playwright Handbook"` yields a single card container, so chaining `.getByRole(\'button\', { name: \'Add to Cart\' })` resolves to exactly one button and passes strict mode.',
    recap: [
      'Strict mode throws whenever an action’s locator matches more than one element.',
      'Strictness prevents tests from silently clicking the wrong repeated control.',
      'Resolve strict-mode violations by scoping the locator to a specific parent container.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-role-button',
          kind: 'must-match',
          pattern: "getByRole\\s*\\(\\s*['\"]button['\"]",
          failureMessage: "Keep using `getByRole('button', { name: 'Add to Cart' })` scoped to the Playwright Handbook card.",
        },
        {
          id: 'no-positional-bypass',
          kind: 'must-not-match',
          pattern: '\\.(first|last|nth)\\s*\\(',
          failureMessage:
            'Do not work around strict mode with `.first()`, `.last()`, or `.nth()` — scope the locator to the Playwright Handbook card instead.',
        },
      ],
      successMessage:
        'Strict mode satisfied! Scoping the locator uniquely targeted Playwright Handbook’s Add to Cart button.',
      playwrightFailureHint:
        'Read the strict mode error in the console — narrow the locator to the Playwright Handbook product card before calling `.getByRole(\'button\', { name: \'Add to Cart\' })`.',
    },
  },

  // =========================================================================
  // 2.7 Chaining and filtering
  // =========================================================================
  {
    id: '2.7',
    level: 2,
    order: 7,
    title: 'Chaining and filtering',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 6,
    practicePage: 'shop',
    runnerMode: 'spec',
    filename: 'chaining-and-filtering.spec.ts',
    concept:
      'Repeated cards, table rows, and list items are where Playwright’s **chaining** and **filtering** shine. Chain a child locator onto a parent (`card.getByRole(...)`) to search only inside that container. Narrow a list of containers with `.filter({ hasText: \'Mechanical Keyboard\' })` or `.filter({ has: page.getByRole(\'heading\', { name: \'Mechanical Keyboard\' }) })` (and `hasNotText` / `hasNot` to exclude matches). Chaining and filtering keep your tests at the top of Playwright’s locator priority order — combining readable semantic locators instead of brittle CSS combinators or parent-walking XPath expressions.',
    commonMistake: {
      title: 'Writing XPath parent traversal or brittle CSS combinators instead of .filter()',
      detail:
        'Walking up the DOM with XPath (such as `//h3[text()="Mechanical Keyboard"]/..//button`) breaks whenever markup adds a wrapper `<div>`. Locate the card container, narrow it with `.filter({ has: ... })` or `.filter({ hasText: ... })`, and chain `.getByRole()` down to the button.',
    },
    workedExample: {
      filename: 'filter-todo-example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('filter a to-do list item and toggle its checkbox', async ({ page }) => {
  await page.goto('/practice/todo');

  const taskRow = page
    .getByRole('listitem')
    .filter({ hasText: 'Learn role locators' });

  await taskRow.getByRole('checkbox').check();
  await expect(page.getByTestId('todo-count')).toHaveText('1 item left');
});`,
      lineNotes: [
        {
          code: "const taskRow = page.getByRole('listitem').filter({ hasText: 'Learn role locators' });",
          explanation: 'Narrows all `<li>` items down to the single row containing `"Learn role locators"`.',
        },
        {
          code: "await taskRow.getByRole('checkbox').check();",
          explanation: 'Chains `.getByRole(\'checkbox\')` inside `taskRow` so only that task is checked.',
        },
        {
          code: "await expect(page.getByTestId('todo-count')).toHaveText('1 item left');",
          explanation: 'Verifies the remaining active task count drops from 2 to 1.',
        },
      ],
    },
    exercisePrompt:
      'On `/practice/shop`, narrow `cards` with `.filter({ has: page.getByRole(\'heading\', { name: \'Mechanical Keyboard\' }) })` (or `.filter({ hasText: \'Mechanical Keyboard\' })`), click its **Add to Cart** button, and verify the cart count becomes `1` and the cart total updates to `$120.00`.',
    starterCode: `import { test, expect } from '@playwright/test';

test('adds Mechanical Keyboard using chaining and filter', async ({ page }) => {
  await page.goto('/practice/shop');

  const cards = page.getByRole('article');

  // TODO: Narrow \`cards\` with .filter({ has: ... }) or .filter({ hasText: ... })
  // so it matches only the "Mechanical Keyboard" card
  const keyboardCard = cards;

  await keyboardCard.getByRole('button', { name: 'Add to Cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(page.getByTestId('cart-total')).toHaveText('$120.00');
});
`,
    hint: "Filter `cards` like this: `const keyboardCard = cards.filter({ has: page.getByRole('heading', { name: 'Mechanical Keyboard' }) });` (or `cards.filter({ hasText: 'Mechanical Keyboard' })`).",
    solution: `import { test, expect } from '@playwright/test';

test('adds Mechanical Keyboard using chaining and filter', async ({ page }) => {
  await page.goto('/practice/shop');

  const cards = page.getByRole('article');
  const keyboardCard = cards.filter({
    has: page.getByRole('heading', { name: 'Mechanical Keyboard' }),
  });

  await keyboardCard.getByRole('button', { name: 'Add to Cart' }).click();

  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await expect(page.getByTestId('cart-total')).toHaveText('$120.00');
});
`,
    whySolutionWorks:
      'Filtering `getByRole(\'article\')` with `has: page.getByRole(\'heading\', { name: \'Mechanical Keyboard\' })` pinpoints the exact product card using pure role locators, and chaining `.getByRole(\'button\', { name: \'Add to Cart\' })` clicks only that card’s button.',
    recap: [
      'Chain locators (`parent.getByRole(...)`) to scope lookups inside a specific container.',
      'Use `.filter({ hasText })` or `.filter({ has: childLocator })` to pick one container from a repeating list.',
      'Chaining and filtering keep tests resilient without reaching for CSS combinators or XPath.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'uses-filter',
          kind: 'must-match',
          pattern: '\\.filter\\s*\\(',
          failureMessage: 'Use `.filter({ hasText: ... })` or `.filter({ has: ... })` to narrow down to the Mechanical Keyboard card.',
        },
        {
          id: 'uses-role-button',
          kind: 'must-match',
          pattern: "getByRole\\s*\\(\\s*['\"]button['\"]",
          failureMessage: "Chain `.getByRole('button', { name: 'Add to Cart' })` on the filtered card.",
        },
        {
          id: 'no-positional-selector',
          kind: 'must-not-match',
          pattern: '\\.(first|last|nth)\\s*\\(',
          failureMessage: 'Use `.filter(...)` instead of `.first()`, `.last()`, or `.nth()` for this exercise.',
        },
      ],
      successMessage:
        'Clean chaining and filtering! Your locator pinpointed Mechanical Keyboard and updated the cart to $120.00.',
      playwrightFailureHint:
        'Narrow `cards` with `.filter({ hasText: \'Mechanical Keyboard\' })` or `.filter({ has: page.getByRole(\'heading\', { name: \'Mechanical Keyboard\' }) })`.',
    },
  },

  // =========================================================================
  // 2.8 First, last, and nth
  // =========================================================================
  {
    id: '2.8',
    level: 2,
    order: 8,
    title: 'First, last, and nth',
    exerciseType: 'edit-and-run',
    estimatedMinutes: 6,
    practicePage: 'shop',
    runnerMode: 'spec',
    filename: 'positional-vs-filter.spec.ts',
    concept:
      'Playwright provides `.first()`, `.last()`, and zero-based `.nth(index)` to pick one element from a multi-match locator. They are the right tool when **order itself is what you are testing** — for instance checking that the first featured product card displays properly. However, reaching for `.nth(2)` to select a named item like `"USB-C Hub"` is a warning sign: inserting or sorting products shifts the index and breaks the test. Whenever you care about **which** item rather than **where** it sits, replace `.nth()` with `.filter()`.',
    commonMistake: {
      title: 'Using .nth(index) to pick a specific named item instead of filtering by content',
      detail:
        'Index-based lookups like `.nth(2)` break as soon as items are sorted, filtered, or added above them. Reserve `.first()` and `.last()` for genuine positional checks, and use `.filter()` whenever you mean a specific named item.',
    },
    workedExample: {
      filename: 'first-last-example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('verify first and last to-do items when order matters', async ({ page }) => {
  await page.goto('/practice/todo');

  const items = page.getByRole('listitem');
  await expect(items.first()).toContainText('Write first Playwright test');
  await expect(items.last()).toContainText('Install browsers');
});`,
      lineNotes: [
        {
          code: 'await expect(items.first()).toContainText(\'Write first Playwright test\');',
          explanation: 'Uses `.first()` intentionally because the test is verifying the top item in the list.',
        },
        {
          code: 'await expect(items.last()).toContainText(\'Install browsers\');',
          explanation: 'Uses `.last()` to assert on the final item in the seeded list.',
        },
      ],
    },
    exercisePrompt:
      'This spec has two tests on `/practice/shop`: (1) In the first test, add `.first()` to verify the first featured product card shows **Mechanical Keyboard** at **$120.00**. (2) In the second test, refactor the brittle `.nth(2)` lookup to use `.filter({ hasText: \'USB-C Hub\' })` so reordering products can never break it.',
    starterCode: `import { test, expect } from '@playwright/test';

test('verifies the first featured product card', async ({ page }) => {
  await page.goto('/practice/shop');

  const cards = page.getByTestId('product-card');
  // TODO: Select only the first product card using .first()
  const firstCard = cards;

  await expect(firstCard.getByRole('heading')).toHaveText('Mechanical Keyboard');
  await expect(firstCard.getByTestId('product-price')).toHaveText('$120.00');
});

test('adds USB-C Hub reliably without relying on its index', async ({ page }) => {
  await page.goto('/practice/shop');

  // TODO: Refactor this brittle .nth(2) lookup to use .filter({ hasText: 'USB-C Hub' })
  const hubCard = page.getByTestId('product-card').nth(2);

  await hubCard.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(page.getByTestId('cart-total')).toHaveText('$45.00');
});
`,
    hint: "In Test 1, change `const firstCard = cards;` to `const firstCard = cards.first();`. In Test 2, replace `.nth(2)` with `.filter({ hasText: 'USB-C Hub' })`.",
    solution: `import { test, expect } from '@playwright/test';

test('verifies the first featured product card', async ({ page }) => {
  await page.goto('/practice/shop');

  const cards = page.getByTestId('product-card');
  const firstCard = cards.first();

  await expect(firstCard.getByRole('heading')).toHaveText('Mechanical Keyboard');
  await expect(firstCard.getByTestId('product-price')).toHaveText('$120.00');
});

test('adds USB-C Hub reliably without relying on its index', async ({ page }) => {
  await page.goto('/practice/shop');

  const hubCard = page
    .getByTestId('product-card')
    .filter({ hasText: 'USB-C Hub' });

  await hubCard.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(page.getByTestId('cart-total')).toHaveText('$45.00');
});
`,
    whySolutionWorks:
      'Test 1 uses `.first()` legitimately because it is checking the top featured card, while Test 2 replaces `.nth(2)` with `.filter({ hasText: \'USB-C Hub\' })` so the test still finds USB-C Hub even if the catalog order changes.',
    recap: [
      'Use `.first()`, `.last()`, and `.nth()` only when element position is part of the requirement.',
      'Reaching for `.nth()` to grab a named item is a sign your locator needs `.filter()`.',
      'Filtering by name keeps tests accurate even when lists are sorted or new items are added.',
    ],
    checkSpec: {
      exactPassedTests: 2,
      codeChecks: [
        {
          id: 'uses-first-in-test-one',
          kind: 'must-match',
          pattern: '\\.first\\s*\\(',
          failureMessage: 'Use `.first()` in the first test to target the first featured product card.',
        },
        {
          id: 'uses-filter-in-test-two',
          kind: 'must-match',
          pattern: '\\.filter\\s*\\(',
          failureMessage: "Refactor the second test to use `.filter({ hasText: 'USB-C Hub' })` instead of `.nth(2)`.",
        },
        {
          id: 'removed-brittle-nth',
          kind: 'must-not-match',
          pattern: '\\.nth\\s*\\(',
          failureMessage: 'Remove `.nth(...)` from the second test so card order changes cannot break it.',
        },
      ],
      successMessage:
        'Both tests passed! You used `.first()` where order matters and replaced brittle `.nth(2)` with `.filter()`.',
      playwrightFailureHint:
        'Use `cards.first()` in Test 1 to resolve strict mode, and replace `.nth(2)` with `.filter({ hasText: \'USB-C Hub\' })` in Test 2.',
    },
  },

  // =========================================================================
  // 2.9 Lists of elements
  // =========================================================================
  {
    id: '2.9',
    level: 2,
    order: 9,
    title: 'Lists of elements',
    exerciseType: 'build-from-scratch',
    estimatedMinutes: 7,
    practicePage: 'shop',
    runnerMode: 'spec',
    filename: 'product-list-prices.spec.ts',
    concept:
      'When testing a whole list, start with a web-first count assertion like `await expect(cards).toHaveCount(5)`, which automatically retries until all five elements appear. Once the list is ready, you can iterate safely over every matched item using `for (const card of await cards.all())` — which returns an array of individual locators — or with `await cards.count()` and `.nth(i)`. Crucial rule: neither `.all()` nor `.count()` waits for items to render; both snapshot whatever is on screen right now. Always assert `toHaveCount(...)` (or wait for an item) before looping so an empty list can never slip past your checks.',
    commonMistake: {
      title: 'Calling locator.all() or locator.count() without waiting for the list to appear first',
      detail:
        '`locator.all()` and `locator.count()` resolve immediately without waiting. On an asynchronously loaded list, `await cards.all()` can return `[]`, causing your `for` loop to run zero iterations and falsely pass! Always pair them with `await expect(cards).toHaveCount(...)` first.',
    },
    workedExample: {
      filename: 'list-loop-example.spec.ts',
      code: `import { test, expect } from '@playwright/test';

test('every to-do item shows a checkbox and delete button', async ({ page }) => {
  await page.goto('/practice/todo');

  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(3);

  for (const item of await items.all()) {
    await expect(item.getByRole('checkbox')).toBeVisible();
    await expect(item.getByRole('button', { name: /Delete/ })).toBeVisible();
  }
});`,
      lineNotes: [
        {
          code: 'await expect(items).toHaveCount(3);',
          explanation: 'Waits for and verifies all 3 list items are present before iterating.',
        },
        {
          code: 'for (const item of await items.all()) {',
          explanation: 'Converts the multi-element locator into an array of individual item locators.',
        },
        {
          code: "await expect(item.getByRole('checkbox')).toBeVisible();",
          explanation: 'Runs a scoped assertion inside each item in the list.',
        },
      ],
    },
    exercisePrompt:
      'Build a complete test from scratch for `/practice/shop` that: (1) visits `/practice/shop`, (2) asserts that 5 product cards render (`toHaveCount(5)`), and (3) loops through every product card using `await cards.all()` (or `await cards.count()` with `.nth(i)`) and asserts each card displays a formatted dollar price (for example `toHaveText(/\\$\\d+\\.\\d{2}/)` on `card.getByTestId(\'product-price\')`).',
    starterCode: `import { test, expect } from '@playwright/test';

// TODO: Write a test for /practice/shop that:
// 1. Navigates to /practice/shop
// 2. Asserts there are 5 product cards (toHaveCount(5))
// 3. Loops over every card with await cards.all() (or count() + nth())
//    and asserts each card's price matches a dollar amount like /\\$\\d+\\.\\d{2}/
`,
    hint: "Locate the cards with `const cards = page.getByTestId('product-card');`, assert `await expect(cards).toHaveCount(5);`, then loop `for (const card of await cards.all())` and assert `await expect(card.getByTestId('product-price')).toHaveText(/\\$\\d+\\.\\d{2}/);`.",
    solution: `import { test, expect } from '@playwright/test';

test('every product card displays a formatted price', async ({ page }) => {
  await page.goto('/practice/shop');

  const cards = page.getByTestId('product-card');
  await expect(cards).toHaveCount(5);

  for (const card of await cards.all()) {
    await expect(card.getByTestId('product-price')).toHaveText(/^\\$\\d+\\.\\d{2}$/);
  }
});
`,
    whySolutionWorks:
      'Asserting `toHaveCount(5)` ensures all five product cards are rendered before `await cards.all()` snapshots them, and the `for...of` loop verifies every card’s price element matches the `$0.00` currency format.',
    recap: [
      'Use `await expect(locator).toHaveCount(n)` to wait for and verify list length before iterating.',
      'Use `await locator.all()` (or `count()` + `.nth(i)`) to loop over each matched element safely.',
      'Never call `.all()` alone on a dynamic list without first asserting that items are present.',
    ],
    checkSpec: {
      exactPassedTests: 1,
      codeChecks: [
        {
          id: 'visits-shop-page',
          kind: 'must-match',
          pattern: '/practice/shop',
          failureMessage: "Navigate to `/practice/shop` with `await page.goto('/practice/shop')`.",
        },
        {
          id: 'asserts-five-cards',
          kind: 'must-match',
          pattern: 'toHaveCount\\s*\\(\\s*5\\s*\\)',
          failureMessage: 'Assert that all 5 product cards are rendered with `await expect(cards).toHaveCount(5)`.',
        },
        {
          id: 'uses-all-or-count',
          kind: 'must-match',
          pattern: '\\.(all|count)\\s*\\(',
          failureMessage: 'Iterate over the cards using `await cards.all()` (or `await cards.count()` with `.nth(i)`).',
        },
        {
          id: 'uses-for-loop',
          kind: 'must-match',
          pattern: '\\bfor\\s*\\(',
          failureMessage: 'Write a `for` loop to assert on every product card in the list.',
        },
        {
          id: 'asserts-price-text',
          kind: 'must-match',
          pattern: '(toHaveText|toContainText)\\s*\\(',
          failureMessage: 'Assert each card displays a dollar price using `toHaveText(...)` or `toContainText(...)`.',
        },
        {
          id: 'multiple-expectations',
          kind: 'must-match',
          pattern: 'expect\\s*\\(',
          minMatches: 2,
          failureMessage: 'Include both the card-count `expect(...)` and a per-card price `expect(...)` inside the loop.',
        },
      ],
      successMessage:
        'Awesome Level 2 finale! You verified the list length and checked every product card’s price safely.',
      playwrightFailureHint:
        'Make sure you define a `test(...)` block, visit `/practice/shop`, check `toHaveCount(5)`, and assert each card’s `product-price` text inside a `for` loop.',
    },
  },
];

export const LEVEL_2_QUIZ: LevelQuiz = {
  level: 2,
  title: 'Level 2 Check — Locators in depth',
  passingScore: 4,
  questions: [
    {
      id: 'q2-1',
      sourceLessonId: '2.1',
      prompt:
        'You declare `const item = page.getByText(\'Buy test data\')` before that item is added to the page, then add it and run `await expect(item).toBeVisible()`. What happens?',
      options: [
        {
          id: 'a',
          label: 'It throws immediately on the declaration line because the text is not in the DOM yet.',
        },
        {
          id: 'b',
          label: 'It passes because locators are lazy and re-query the live DOM whenever an action or assertion runs.',
        },
        {
          id: 'c',
          label: 'It fails at `toBeVisible()` because `item` froze an empty snapshot when it was created.',
        },
        {
          id: 'd',
          label: 'It passes only if you recreate the locator after the DOM updates.',
        },
      ],
      correctOptionId: 'b',
      explanation:
        'Playwright locators are lazy recipes, not captured DOM nodes. They re-resolve against the live DOM on every action and assertion.',
    },
    {
      id: 'q2-2',
      sourceLessonId: '2.2',
      prompt:
        'Following Playwright’s recommended locator priority order, which locator should you choose FIRST for a visible "Launch Demo" button?',
      options: [
        { id: 'a', label: "page.locator('.btn-v2-action')" },
        { id: 'b', label: "page.getByTestId('launch-demo')" },
        { id: 'c', label: "page.getByRole('button', { name: 'Launch Demo' })" },
        { id: 'd', label: "page.locator('xpath=//button[text()=\"Launch Demo\"]')" },
      ],
      correctOptionId: 'c',
      explanation:
        'Playwright’s priority order puts `getByRole` first because it mirrors how users and screen readers interact with the page and catches accessibility regressions while surviving CSS refactors.',
    },
    {
      id: 'q2-3',
      sourceLessonId: '2.3',
      prompt:
        'Why can `page.getByText(\'Country\')` fail with a strict-mode violation on a form that also contains an option reading "Select a country"?',
      options: [
        { id: 'a', label: '`getByText()` cannot match `<label>` elements inside a `<form>`.' },
        {
          id: 'b',
          label: '`getByText()` performs case-insensitive substring matching by default unless you pass `{ exact: true }`.',
        },
        { id: 'c', label: '`getByText()` ignores case only on headings, not on labels.' },
        { id: 'd', label: '`getByText()` always requires a regular expression instead of a string.' },
      ],
      correctOptionId: 'b',
      explanation:
        'By default `getByText(\'Country\')` matches any element containing "country" regardless of case, hitting both "Country" and "Select a country". Passing `{ exact: true }` restricts it to the exact full text.',
    },
    {
      id: 'q2-4',
      sourceLessonId: '2.6',
      prompt:
        '`page.getByRole(\'button\', { name: \'Add to Cart\' }).click()` fails with a strict-mode violation because five product cards share that button. What is the best way to click "Playwright Handbook"’s button?',
      options: [
        { id: 'a', label: 'Chain `.nth(3)` onto the button locator to click the fourth card.' },
        { id: 'b', label: 'Chain `.first()` onto the button locator to silence the strict-mode error.' },
        {
          id: 'c',
          label: 'Filter the product card container with `.filter({ hasText: \'Playwright Handbook\' })` and chain `.getByRole(\'button\', { name: \'Add to Cart\' })`.',
        },
        { id: 'd', label: 'Switch to `page.locator(\'.btn-add-to-cart\')` so Playwright ignores duplicates.' },
      ],
      correctOptionId: 'c',
      explanation:
        'Scoping to the named card with `.filter()` satisfies strict mode AND remains accurate even if the product list is reordered or new products are inserted.',
    },
    {
      id: 'q2-5',
      sourceLessonId: '2.9',
      prompt:
        'Why can this loop silently pass without checking a single card if the product list loads asynchronously?',
      codeSnippet: `const cards = page.getByTestId('product-card');
for (const card of await cards.all()) {
  await expect(card.getByTestId('product-price')).toBeVisible();
}`,
      options: [
        {
          id: 'a',
          label: '`cards.all()` does not wait for elements to appear; if zero cards exist yet, it returns `[]` and the loop runs zero times.',
        },
        { id: 'b', label: '`cards.all()` always skips the first element in a list.' },
        { id: 'c', label: '`await expect(...)` does not execute inside a `for...of` loop.' },
        { id: 'd', label: '`getByTestId()` cannot match multiple elements.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Unlike `await expect(cards).toHaveCount(5)`, `cards.all()` snapshots the DOM immediately without waiting. Always assert the expected count before looping over `.all()`.',
    },
  ],
};
