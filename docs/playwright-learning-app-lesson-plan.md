# Playwright Learning App — Lesson Plan

A W3Schools-style, exercise-first curriculum for learning Playwright Test with TypeScript — starting from basic syntax and concepts and building, lesson by lesson, to the most advanced Playwright work: fixtures, authentication reuse, API and network control, visual testing, and sharded CI runs.

**Who it is for:** Testers and QA engineers at work who know some JavaScript or TypeScript basics (variables, functions, `async`/`await` at a reading level) and want to learn Playwright by doing, not just by reading.

**How to use this document:** Feed it whole into Antigravity as the build spec. It contains three things together, on purpose:

1. The lesson curriculum — every level, lesson, concept, and exercise.
2. The exercise system — the repeatable lesson format every lesson must follow.
3. The app requirements — the practice pages, code runner, and progress features the lessons depend on.

**Language choice:** TypeScript throughout, using `@playwright/test`. It is the most common Playwright setup in professional QA teams, and its types catch beginner mistakes early. Do not mix languages inside a lesson.

## The learning model

Every lesson follows the same loop, modeled on how W3Schools teaches HTML and JavaScript. Consistency is the point: once a learner knows the format, all attention goes to the new skill.

1. **Concept in plain English** — 150 words or fewer. One idea only.
2. **Worked example** — short, complete, runnable code with a one-line explanation of each key line.
3. **Try It exercise** — the learner edits real code in an in-browser editor and runs it against a hosted practice page.
4. **Automatic check** — the run passes or fails against a hidden assertion. The learner sees a specific message, not just "wrong."
5. **Hint, then solution** — one hint on demand, then a full solution with a short "why this works" note.
6. **Quick recap** — two or three bullet points naming exactly what was just learned.

### Exercise types to build

Use all five types across the curriculum. Early levels lean on the first three; later levels lean on the last two.

| Exercise type | What the learner does | Best for |
|---|---|---|
| Edit and run | Change values or lines in starter code, then run it | Syntax, locators, actions |
| Fill in the blank | Complete a missing method, locator, or assertion | Recall of exact API names |
| Fix the broken test | Diagnose and repair a test that fails on purpose | Auto-waiting, strictness, flakiness |
| Predict, then run | Choose what a test will do, then run to confirm | Mental model, assertions |
| Build from scratch | Write a whole test from a written scenario | Integration, capstones |

### Rules for every exercise

- One new skill per exercise. Never test two new ideas at once.
- Starter code always runs — or fails in exactly the one way the lesson is teaching.
- Exercises run against the app's own hosted practice pages, never live third-party sites. External sites change and break lessons.
- Every exercise has a time estimate. Most should take 3–8 minutes.
- A "Common mistake" note appears wherever beginners predictably go wrong, such as using a fixed `waitForTimeout()` sleep instead of an assertion.

## App requirements for the builder

Build these alongside the lessons. Without them, the curriculum is just text.

### Practice pages the app must host

Each page is a small, stable, self-contained web page with predictable behavior and resettable state.

| Practice page | Used for | Must include |
|---|---|---|
| Home / sandbox index | Navigation, titles, links | Heading, links, buttons with clear names |
| Login form | Forms, auth, validation errors | Valid and invalid logins, error messages |
| To-do list | Lists, counts, filtering, chaining | Add, check, delete, filter items |
| Shop / product list | Filtering, carts, tables | Product cards, prices, add-to-cart, cart total |
| Registration form | All form controls | Text, checkbox, radio, select, file upload |
| Delayed / dynamic page | Auto-waiting, assertions | Elements that appear after a delay, loading spinners |
| Frames and popups page | Frames, new pages, dialogs | An iframe, a popup link, alert/confirm dialogs |
| Download / upload page | Files | A download button, an upload input |
| API-backed list page | API testing, network mocking | A list loaded from a JSON endpoint the app controls |

### Runner, editor, and progress

- **Code editor:** Editable code pane beside the practice-page preview, with a Run button, console/test output pane, and pass/fail result.
- **Safe runner:** Learner code runs in an isolated backend/container session against the practice pages only. Set a per-run timeout (30 seconds is a sensible default) and reset practice-page state before each run.
- **Progress:** A level map showing completed lessons, a per-lesson check mark, and resume-where-you-left-off. No account should be required for the first version; local progress storage is enough.
- **Hints and solutions:** Hidden until requested. Viewing a solution still marks the lesson complete, but flags it as "completed with solution."
- **Reference panel:** A searchable cheat-sheet sidebar (locators, actions, assertions) that grows as levels unlock — only show methods the learner has already met.

### Suggested build order

1. App shell, lesson template, editor, and runner working end to end with one lesson.
2. All practice pages.
3. Levels 0–4 loaded and checked — this is the minimum viable product.
4. Levels 5–9, then 10–13, then 14–16 and the capstones.
5. Progress tracking, reference panel, and polish last.

## Curriculum map

| Level | Title | Lessons | Learner can do afterwards |
|---|---|---:|---|
| 0 | Getting set up | 5 | Install, run, and read a test run |
| 1 | First tests and basic syntax | 7 | Write a complete navigate-act-assert test |
| 2 | Locators in depth | 9 | Find any element the user-facing way |
| 3 | Actions and forms | 8 | Drive any common form or control |
| 4 | Assertions and auto-waiting | 7 | Write non-flaky, retrying checks |
| 5 | Organizing tests | 6 | Group, hook, tag, and annotate a suite |
| 6 | Configuration and browsers | 6 | Control browsers, devices, and environments |
| 7 | Debugging and tooling | 6 | Record tests and diagnose any failure |
| 8 | Fixtures | 6 | Share setup cleanly with custom fixtures |
| 9 | Page objects and architecture | 5 | Structure a maintainable real-world suite |
| 10 | Authentication and state | 5 | Log in once and reuse state safely |
| 11 | API testing | 6 | Test APIs and combine API + UI flows |
| 12 | Network control and mocking | 6 | Intercept, mock, and replay traffic |
| 13 | Advanced interactions | 7 | Handle files, frames, dialogs, and popups |
| 14 | Visual and accessibility testing | 5 | Catch visual regressions and a11y faults |
| 15 | Parallelism, CI, and reliability | 6 | Shard, retry, and run a suite in CI |
| 16 | Extending Playwright | 6 | Build custom matchers, reporters, and control time |
| — | Capstone projects | 3 | Prove all of it on realistic projects |

Total: 106 lessons plus 3 capstones.

## Level 0 — Getting set up

Goal: go from nothing installed to understanding what a Playwright test run actually is.

- **0.1 What Playwright is** — Concept only: a test runner plus browser automation for Chromium, Firefox, and WebKit through one API. Exercise: predict-then-run — pick which browsers a sample run uses.
- **0.2 Installing Playwright** — `npm init playwright@latest`, what the scaffolding creates, and installing browser builds with `npx playwright install`. Exercise: edit and run — change the example test's page title expectation.
- **0.3 Anatomy of a project** — `playwright.config.ts`, the `tests` folder, and the `*.spec.ts` naming rule. Exercise: fill in the blank — complete a minimal config with a `baseURL`.
- **0.4 Running tests** — `npx playwright test`, headed vs. headless, running one file and one test by name. Exercise: edit and run — use a title filter to run only one of three tests.
- **0.5 Reading results** — Terminal output, the HTML report (`npx playwright show-report`), and what a failure message is telling you. Exercise: fix the broken test — read a failure and correct the expected title.

## Level 1 — First tests and basic syntax

Goal: write a complete test from a blank file, and understand every line in it.

- **1.1 The shape of a test** — `import { test, expect } from '@playwright/test'`, `test('name', async ({ page }) => { ... })`, and why nearly everything is `await`ed. Exercise: fill in the blank — assemble a test skeleton in the right order.
- **1.2 Navigating** — `page.goto()`, relative URLs with `baseURL`, and load states. Exercise: edit and run — navigate the sandbox index and assert the URL.
- **1.3 Your first click** — Locating a link with `getByRole` and calling `.click()`. Exercise: edit and run — click through to the to-do page and assert the heading.
- **1.4 Your first assertion** — `await expect(page).toHaveTitle()` and `toHaveURL()`. Exercise: edit and run — assert title and URL after navigation.
- **1.5 Test isolation** — Each test gets a fresh browser context, like a clean incognito window, so cookies and storage never leak between tests. Exercise: predict, then run — will the second test still be logged in?
- **1.6 Steps and readability** — `test.step()` to label phases of a longer test in reports. Exercise: build from scratch — a three-step "arrive, act, verify" test.
- **1.7 Async without fear** — A short, practical lesson on promises and the most common missing-`await` bug, and what its confusing error looks like. Exercise: fix the broken test — find the missing `await`.

## Level 2 — Locators in depth

Goal: find any element reliably, the way a user or a screen reader perceives the page. This is the single most important level in the course.

Teach this priority order and return to it constantly: `getByRole` first, then `getByLabel`, `getByText`, `getByPlaceholder`, `getByAltText`, `getByTitle`, then `getByTestId`, and CSS/XPath only as a last resort.

- **2.1 What a locator is** — A lazy description of an element, re-resolved at every use — not a captured element. Exercise: predict, then run — a locator created before an item is added still finds it afterwards.
- **2.2 Locating by role** — `getByRole('button', { name: 'Submit' })`, accessible names, and common roles (button, link, textbox, checkbox, heading, listitem). Exercise: edit and run — locate four different roles on one page.
- **2.3 Locating by label, placeholder, and text** — `getByLabel` for form fields, `getByPlaceholder`, `getByText` with `exact: true`. Exercise: fill in the blank — choose the right locator family for six described elements.
- **2.4 Locating by test id and alt text** — `getByTestId`, configuring a custom test-id attribute, and `getByAltText` for images. Exercise: edit and run — use a test id where no user-facing locator fits.
- **2.5 CSS and XPath, honestly** — `page.locator()` with CSS/XPath, why they are brittle, and when they are genuinely the only option. Exercise: fix the broken test — replace a class-based CSS selector that broke after a redesign with a role locator.
- **2.6 Strictness** — An action on a locator matching two elements throws instead of guessing. Exercise: fix the broken test — resolve a strict-mode violation by making the locator specific.
- **2.7 Chaining and filtering** — Narrowing with chained locators and `.filter({ hasText })` / `.filter({ has: ... })`. Exercise: edit and run — find the "Add" button inside the one product card named in the scenario.
- **2.8 First, last, and nth** — `.first()`, `.last()`, `.nth()`, and why reaching for them is often a sign the locator needs to be more specific. Exercise: edit and run — complete a task using `.first()`, then rewrite it with a filter.
- **2.9 Lists of elements** — `count()`, `all()`, and looping over matched elements safely. Exercise: build from scratch — assert every item in the product list has a price.

## Level 3 — Actions and forms

Goal: drive any common control a real application puts in front of a user.

- **3.1 Clicking well** — `click()`, double-click, right-click, modifier clicks, and `force` — and why needing `force` usually means the test or the page has a problem. Exercise: edit and run — three click variants on the sandbox page.
- **3.2 Typing and filling** — `fill()` vs. `pressSequentially()`, clearing a field, and pressing keys with `press()`. Exercise: edit and run — fill a field instantly, then type into one that reacts per keystroke.
- **3.3 Checkboxes and radios** — `check()`, `uncheck()`, `setChecked()`. Exercise: build from scratch — complete the preferences section of the registration form.
- **3.4 Selects and dropdowns** — `selectOption()` by value, label, and index, including multi-selects. Exercise: edit and run — choose a country and a size, then assert both.
- **3.5 Keyboard and focus** — Tab order, `keyboard.press` / `insertText`, shortcuts, and asserting focus. Exercise: edit and run — submit a form using only the keyboard.
- **3.6 Mouse work** — `hover()`, drag and drop, and scrolling an element into view. Exercise: edit and run — reveal a hover menu and click its item.
- **3.7 A full form, end to end** — Combining every control type on the registration form with a success assertion. Exercise: build from scratch — register a user from a written scenario.
- **3.8 Login, the canonical flow** — The login practice page with valid, invalid, and empty submissions. Exercise: build from scratch — three tests, one per outcome.

## Level 4 — Assertions and auto-waiting

Goal: understand why Playwright tests do not need sleeps, and write checks that retry until they pass or time out.

- **4.1 Web-first assertions** — `await expect(locator).toBeVisible()`, `toHaveText()`, `toContainText()`, `toHaveCount()`. Exercise: edit and run — assert on the delayed page, where the element is not there yet.
- **4.2 Page and value assertions** — `toHaveTitle()`, `toHaveURL()`, and generic `expect(value).toBe()` / `toEqual()` — and the crucial difference in retry behavior between them. Exercise: fix the broken test — replace a one-shot `expect(await locator.isVisible()).toBe(true)` with the retrying form.
- **4.3 State assertions** — `toBeEnabled()`, `toBeDisabled()`, `toBeChecked()`, `toBeEditable()`, `toBeEmpty()`, `toBeFocused()`. Exercise: fill in the blank — match six page states to their assertions.
- **4.4 Attribute, class, and value assertions** — `toHaveAttribute()`, `toHaveClass()`, `toHaveValue()` / `toHaveValues()`, `toHaveCSS()`. Exercise: edit and run — verify a field's value and a button's attribute after an action.
- **4.5 How auto-waiting works** — Actionability checks before actions: visible, stable, enabled, and receiving events. Exercise: predict, then run — a click on a button that is briefly covered by a spinner still succeeds.
- **4.6 Timeouts, without sleeps** — Test timeout vs. expect timeout, where each is set, and why `waitForTimeout()` is an anti-pattern to remove, not a tool to use. Exercise: fix the broken test — delete the sleeps from a flaky test and make it pass reliably three runs in a row.
- **4.7 Soft assertions and negation** — `expect.soft()` to collect several failures in one run, and `.not` to assert absence correctly. Exercise: edit and run — check a whole page with soft assertions so one failure does not hide the rest.

## Level 5 — Organizing tests

Goal: turn a pile of tests into a suite someone else can read and run selectively.

- **5.1 Grouping with describe** — `test.describe()` for related tests and shared context. Exercise: edit and run — reorganize five loose tests into two groups.
- **5.2 Hooks** — `beforeEach` / `afterEach` and `beforeAll` / `afterAll`, what belongs in each, and the isolation warning about `beforeAll`. Exercise: fix the broken test — move repeated navigation into a hook without breaking isolation.
- **5.3 Skipping, fixing, and only** — `test.skip()`, `test.fixme()`, conditional skips, and `test.only()` for local focus (and why it must never be committed). Exercise: edit and run — skip a test only in one browser.
- **5.4 Tags** — `@smoke`, `@regression`, and running a subset with `--grep` / `--grep-invert`. Exercise: edit and run — tag a suite, then run only the smoke tests.
- **5.5 Annotations** — `test.info().annotations` to record issue links, owners, and slow-test markers in reports. Exercise: fill in the blank — annotate a known-failure test with its ticket.
- **5.6 Test data basics** — Constants, small builder helpers, and keeping test data out of the assertions so scenarios stay readable. Exercise: build from scratch — refactor three hard-coded tests to share one data helper.

## Level 6 — Configuration and browsers

Goal: control where, how, and on what a suite runs, from `playwright.config.ts`.

- **6.1 Reading the config file** — `defineConfig`, `testDir`, `timeout`, `expect.timeout`, `reporter`, and `use`. Exercise: fill in the blank — complete a config from a requirements list.
- **6.2 Projects** — One project per browser, plus projects as environments or personas. Exercise: edit and run — add a Firefox project and run the same test in both.
- **6.3 Base URL and shared `use` options** — `baseURL`, `trace`, `screenshot`, `video`, locale, and timezone defaults. Exercise: edit and run — set defaults once and remove the repetition from three tests.
- **6.4 Device emulation** — Built-in device descriptors, viewport, touch, and mobile projects. Exercise: edit and run — run the shop flow under a phone device project.
- **6.5 Multiple environments** — Environment variables for staging vs. production, and keeping secrets out of committed config. Exercise: fix the broken test — a suite pointing at the wrong environment because the variable was read in the wrong place.
- **6.6 Web server startup** — The `webServer` config so tests start the app themselves. Exercise: edit and run — configure the app under test to start automatically before the run.

## Level 7 — Debugging and tooling

Goal: when a test fails, find out why in minutes instead of guessing.

- **7.1 Codegen** — `npx playwright codegen` to record a test, then cleaning the recording into a maintainable test. Exercise: build from scratch — record a flow, then refactor its locators by hand.
- **7.2 Picking locators** — Using codegen and the inspector to generate and test a locator against a live page. Exercise: edit and run — find a resilient locator for five tricky elements.
- **7.3 UI mode** — `npx playwright test --ui`: watch mode, time travel through a run, and filtering. Exercise: fix the broken test — diagnose a failure from a provided UI-mode-style run timeline.
- **7.4 The trace viewer** — What a trace contains (DOM snapshots before and after each action, network, console, source) and opening one with `show-trace`. Exercise: fix the broken test — given a trace summary of a failed run, identify the exact step and cause.
- **7.5 Screenshots and video on failure** — Configuring capture, attaching artifacts to a test, and reading them in the report. Exercise: edit and run — make a failing test produce a screenshot you then use to fix it.
- **7.6 Console and page errors** — Listening for `console` and `pageerror` events and failing a test on real application errors. Exercise: build from scratch — a test that fails if the page logs an error.

## Level 8 — Fixtures

Goal: Playwright's signature idea — share setup and teardown by injecting values into tests instead of repeating code.

- **8.1 What a fixture really is** — Built-in fixtures (`page`, `context`, `browser`, `request`), when each is created, and its scope. Exercise: predict, then run — which fixtures are shared between two tests in one file?
- **8.2 Your first custom fixture** — `test.extend()`, the `use()` call, and teardown code after `use()`. Exercise: build from scratch — a fixture that provides a logged-in page.
- **8.3 Fixture options** — Parameterized fixtures configured per project or per file with `test.use()`. Exercise: edit and run — one fixture that behaves differently for two user roles.
- **8.4 Worker-scoped fixtures** — Expensive setup done once per worker, and the isolation trade-offs that come with it. Exercise: fix the broken test — a worker fixture leaking state between tests.
- **8.5 Auto fixtures** — Fixtures that run for every test without being named, for logging, timing, or cleanup. Exercise: build from scratch — an auto fixture that reports each test's duration.
- **8.6 Composing fixtures** — Fixtures that depend on other fixtures, building a small fixture library for a suite. Exercise: build from scratch — account, data, and page fixtures composed into one scenario.

## Level 9 — Page objects and architecture

Goal: structure a suite the way a real team does, so a UI change breaks one file, not fifty tests.

- **9.1 Why page objects** — The duplication problem, in a concrete before/after. Exercise: fix the broken test — one renamed button, six failing tests, then the page-object version where only one line changes.
- **9.2 Writing a page object** — A class holding locators and actions for one page, with assertions kept in tests. Exercise: build from scratch — a `LoginPage` for the practice login page.
- **9.3 Page objects through fixtures** — Injecting page objects as fixtures so tests never construct them by hand. Exercise: edit and run — convert three tests to use an injected `loginPage` fixture.
- **9.4 Components, not just pages** — Reusable objects for headers, nav, and dialogs that appear on many pages. Exercise: build from scratch — a shared nav component used by two page objects.
- **9.5 Architecture judgment** — When a page object is overkill, avoiding "god objects," and keeping tests readable for the next tester. Exercise: predict, then run — choose the better of two structures for a described team and defend it in the recap.

## Level 10 — Authentication and state

Goal: stop logging in through the UI in every test.

- **10.1 The cost of repeated logins** — Time, flakiness, and rate limits. Exercise: predict, then run — estimate, then measure, a suite's login overhead.
- **10.2 Saving storage state** — Logging in once and saving cookies and local storage with `storageState` to a JSON file. Exercise: edit and run — save state after a UI login.
- **10.3 Setup projects** — An `auth.setup.ts` setup project that other projects depend on, so tests start already signed in. Exercise: build from scratch — wire a setup project into the config.
- **10.4 Multiple roles and accounts** — Separate state files and projects for admin and regular users, including per-worker accounts for parallel runs. Exercise: build from scratch — the same flow tested as both roles.
- **10.5 Staying safe with state** — Keeping auth files out of version control, expiring sessions, and logging in through the API instead of the UI where possible. Exercise: fix the broken test — a suite failing in CI because it reused an expired, committed state file.

## Level 11 — API testing

Goal: use Playwright's `request` fixture to test APIs directly, and to set up UI tests the fast way.

- **11.1 First API test** — `GET` with the `request` fixture, asserting status, headers, and JSON body. Exercise: edit and run — verify the practice app's product endpoint.
- **11.2 Creating and changing data** — `POST`, `PUT`/`PATCH`, and `DELETE`, with data created per test. Exercise: build from scratch — create, read, update, and delete one resource.
- **11.3 API authentication** — Tokens and headers, and sharing the browser context's cookies with API calls. Exercise: edit and run — call an authenticated endpoint using the logged-in context.
- **11.4 Seeding through the API** — Creating test data via API before a UI test instead of clicking through setup screens. Exercise: build from scratch — seed a cart through the API, then verify it in the UI.
- **11.5 Hybrid flows** — UI action, API verification — and the reverse. Exercise: build from scratch — place an order in the UI and confirm it through the API.
- **11.6 API test organization** — Base URLs, shared request helpers, and response-shape assertions that fail helpfully. Exercise: fix the broken test — an assertion that passes on the wrong data because it never checked the shape.

## Level 12 — Network control and mocking

Goal: control what the browser asks for and gets back, so edge cases become testable on demand.

- **12.1 Intercepting requests** — `page.route()` and its URL patterns: continue, abort, and fulfill. Exercise: edit and run — block analytics-style requests and confirm the page still works.
- **12.2 Mocking a response** — Fulfilling a request with your own JSON to test empty, single-item, and huge-list states. Exercise: build from scratch — one test per state, all from one real page.
- **12.3 Simulating failure** — 500 responses, slow responses, and aborted requests, and asserting the page's error handling. Exercise: build from scratch — prove the product list shows its error message, not a blank page.
- **12.4 Modifying real traffic** — Fetching the real response, changing it, and fulfilling with the modified version. Exercise: edit and run — inject one extra product into a real response and see it rendered.
- **12.5 Waiting for and asserting on traffic** — `waitForRequest` / `waitForResponse`, and checking payloads the UI sent. Exercise: edit and run — assert the exact payload a form submission sends.
- **12.6 HAR recording and replay** — Recording a HAR file and replaying it with `routeFromHAR` for offline, deterministic runs — and when mocks are the wrong tool and the real stack should be tested instead. Exercise: fix the broken test — a suite that mocks everything and passes while the real integration is broken; add the one real-stack smoke test that catches it.

## Level 13 — Advanced interactions

Goal: handle everything that is not a simple click or fill.

- **13.1 Dialogs** — Handling `alert`, `confirm`, and `prompt` with the `dialog` event, including the test that hangs because nobody listened. Exercise: fix the broken test — accept a confirm dialog so the deletion actually happens.
- **13.2 New pages and popups** — Waiting for a popup with the `page` event and asserting on the new tab. Exercise: edit and run — open the popup from the practice page and verify its content.
- **13.3 Frames and iframes** — `frameLocator`, nested frames, and why frame locators chain like page locators. Exercise: edit and run — complete the form inside the practice iframe.
- **13.4 File uploads** — `setInputFiles`, the file-chooser event, and uploading generated in-memory files. Exercise: build from scratch — upload a file and assert its name appears.
- **13.5 Downloads** — Waiting for the `download` event, saving the file, and checking its contents. Exercise: edit and run — download the practice file and verify what is inside it.
- **13.6 Multiple contexts and users** — Two isolated contexts in one test, for admin-and-user or chat-between-two-users scenarios, plus clipboard, drag and drop, and shadow DOM (which Playwright locators pierce by default). Exercise: build from scratch — a two-user scenario where one user's action appears for the other.
- **13.7 Evaluating JavaScript** — `page.evaluate()` as a precise tool and an escape hatch: when it is right, and why tests built on it are brittle. Exercise: fix the broken test — replace an `evaluate`-based DOM hack with a locator and an assertion.

## Level 14 — Visual and accessibility testing

Goal: catch the failures functional assertions cannot see.

- **14.1 First screenshot assertion** — `await expect(page).toHaveScreenshot()`, baselines, and how the first run creates them. Exercise: edit and run — create a baseline, change the page, and read the diff.
- **14.2 Element screenshots and masking** — Capturing one component, and masking dynamic regions such as timestamps and ads. Exercise: edit and run — stabilize a screenshot that keeps failing on a clock.
- **14.3 Thresholds and stability** — Diff thresholds, disabling animations, and why baselines should be generated in the same environment (ideally CI) that compares them. Exercise: fix the broken test — a visual test that passes locally and fails in CI for an environment reason, not a design reason.
- **14.4 Accessibility checks** — Running an automated accessibility scan (for example with an axe-based integration), reading violations, and asserting on the serious ones. Exercise: edit and run — scan the practice page, then fix the test to fail only on critical violations.
- **14.5 What visual and a11y tests cannot do** — Their limits, and pairing them with functional tests instead of replacing them. Exercise: predict, then run — pick which of five described defects each technique catches.

## Level 15 — Parallelism, CI, and reliability

Goal: run a large suite fast, in CI, and trust its results.

- **15.1 How parallelism works** — Workers, fully parallel mode, and why test isolation is what makes it safe. Exercise: predict, then run — which of two suites can safely run in parallel, and what breaks in the other?
- **15.2 Controlling execution order and grouping** — Serial mode for genuinely dependent tests, and project dependencies beyond setup. Exercise: fix the broken test — a suite misusing serial mode to hide shared state.
- **15.3 Retries, used honestly** — Configuring retries, what a retry should trigger (a trace, an investigation), and why retries that just hide flakiness destroy trust. Exercise: edit and run — enable retries with trace-on-first-retry and read the retried run's trace.
- **15.4 Sharding** — Splitting a suite across machines with `--shard`, balancing shards, and merging reports. Exercise: fill in the blank — write the CI commands to split a suite across three machines.
- **15.5 Playwright in CI** — A complete GitHub Actions workflow: install, browser caching or the Playwright container, running tests, and uploading the HTML report and traces as artifacts. Exercise: build from scratch — complete a workflow file from a requirements list.
- **15.6 Hunting flaky tests** — Reproducing with repeated runs, reading traces from CI failures, and the usual root causes: timing, shared state, test data collisions, and real product races. Exercise: fix the broken test — a provided flaky test with one planted root cause to find and remove.

## Level 16 — Extending Playwright

Goal: bend Playwright to a team's own domain, environment, and reporting needs.

- **16.1 Controlling time** — The clock API: installing a fake clock, fast-forwarding timers, and testing time-dependent UI deterministically. Exercise: edit and run — test a countdown/expiry banner without waiting real minutes.
- **16.2 Geolocation, permissions, and locale** — Granting permissions, setting geolocation, and emulating locale and timezone per context or project. Exercise: build from scratch — verify a location-aware page at two different locations.
- **16.3 Custom matchers** — `expect.extend()` to add domain assertions such as "is a valid order," so tests read in the team's language. Exercise: build from scratch — write and use a custom matcher with a helpful failure message.
- **16.4 Custom reporters** — Reading test results programmatically and emitting a team-specific format or posting a summary. Exercise: edit and run — extend a starter reporter to include duration and retry counts.
- **16.5 Browser-level control** — Working below the test runner with the library API: launching browsers and contexts directly, connecting to a remote browser, and when a team actually needs this. Exercise: edit and run — a small standalone script (not a test) that opens two contexts at once.
- **16.6 Where Playwright is heading** — A short, clearly-labeled overview lesson on newer tooling in the Playwright ecosystem, including component testing and AI-assisted test generation/healing tools such as Playwright's MCP-based tooling. Mark this lesson as updateable content: review it before each new cohort, because this area changes fastest. Exercise: predict, then run — evaluate a generated test and improve its locators by hand.

## Capstone projects

Each capstone is a scenario, a set of hosted practice pages, and a checklist of required techniques. No starter code beyond the project scaffold. Learners can compare against a model solution only after submitting.

### Capstone 1 — The shop suite (after Level 9 recommended)

Build a suite for the practice shop: browsing, filtering, cart math, and checkout, organized with page objects and fixtures. Required: role-based locators only, at least one list assertion, one data-driven scenario set, and a smoke tag on the critical path.

### Capstone 2 — The resilient suite (after Level 13 recommended)

Take a provided suite with five planted problems — a sleep-based flake, a strict-mode violation, a repeated UI login, an unmocked third-party call, and a missing error-state test. Fix all five using hooks, storage state, and network mocking, and prove it with three consecutive green runs.

### Capstone 3 — Ship it in CI (final project)

Take Capstone 1 or 2 and make it production-shaped: multi-browser projects, an auth setup project, API-seeded data, one visual test, sharded CI with report and trace artifacts, and a short README explaining how a teammate runs it. This is the portfolio piece a learner can show at work.

## Completion and assessment

- A lesson is complete when its exercise passes. A level is complete when all its lessons pass and a short five-question check (drawn from that level's "Common mistake" notes) scores at least four out of five.
- Capstones are pass/fail against their technique checklists, not against matching a model solution line for line.
- Suggested pacing for a working tester: one level per week at roughly 30–45 minutes a day. Levels 0–4 (the MVP) are a solid, employable foundation on their own.

## Reference sources

- [Writing tests — Playwright documentation](https://playwright.dev/python/docs/writing-tests)
- [Locators — Playwright documentation](https://playwright.dev/python/docs/locators#strictness)

Use the official Playwright documentation for your chosen language binding as the authority whenever a lesson's API detail is in doubt; method names in this plan follow the TypeScript/JavaScript binding.
