import express, { type Router } from 'express';
import {
  SANDBOX_USERS,
  calculateCartSummary,
  formatCurrency,
  getSandboxSession,
  getSessionIdFromRequest,
  type SandboxProduct,
} from '../state/sandbox-store.ts';
import { resolveAuthenticatedUser } from './api.ts';
import {
  escapeHtml,
  renderMinimalPage,
  renderPracticeLayout,
  svgDataUri,
} from './layout.ts';

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

const SANDBOX_LOGO_URI = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
    <rect width="64" height="64" rx="14" fill="#0d9488"/>
    <circle cx="24" cy="28" r="8" fill="#ffffff" fill-opacity="0.92"/>
    <circle cx="42" cy="24" r="6" fill="#99f6e4"/>
    <path d="M16 44c5-7 11-10 16-10s11 3 16 10" stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none"/>
  </svg>`,
);

const PRODUCT_IMAGE_URIS: Record<string, string> = {
  'prod-keyboard': svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
      <rect width="240" height="120" rx="8" fill="#f1f5f9"/>
      <rect x="26" y="34" width="188" height="54" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <g fill="#0d9488" fill-opacity="0.85">
        <rect x="38" y="45" width="18" height="12" rx="2"/>
        <rect x="60" y="45" width="18" height="12" rx="2"/>
        <rect x="82" y="45" width="18" height="12" rx="2"/>
        <rect x="104" y="45" width="18" height="12" rx="2"/>
        <rect x="126" y="45" width="18" height="12" rx="2"/>
        <rect x="148" y="45" width="18" height="12" rx="2"/>
        <rect x="170" y="45" width="32" height="12" rx="2"/>
      </g>
      <rect x="66" y="65" width="108" height="12" rx="2" fill="#334155"/>
    </svg>`,
  ),
  'prod-mouse': svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
      <rect width="240" height="120" rx="8" fill="#f1f5f9"/>
      <rect x="92" y="22" width="56" height="76" rx="28" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <line x1="120" y1="22" x2="120" y2="54" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="116" y="34" width="8" height="16" rx="4" fill="#0d9488"/>
    </svg>`,
  ),
  'prod-hub': svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
      <rect width="240" height="120" rx="8" fill="#f1f5f9"/>
      <rect x="44" y="44" width="152" height="34" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="60" y="55" width="18" height="12" rx="2" fill="#0d9488"/>
      <rect x="86" y="55" width="18" height="12" rx="2" fill="#0d9488"/>
      <rect x="112" y="55" width="18" height="12" rx="2" fill="#0d9488"/>
      <rect x="142" y="56" width="38" height="10" rx="5" fill="#334155"/>
    </svg>`,
  ),
  'prod-handbook': svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
      <rect width="240" height="120" rx="8" fill="#f1f5f9"/>
      <rect x="78" y="18" width="84" height="84" rx="6" fill="#0d9488"/>
      <rect x="86" y="18" width="76" height="84" rx="4" fill="#ffffff" stroke="#0d9488" stroke-width="2"/>
      <line x1="98" y1="42" x2="150" y2="42" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
      <line x1="98" y1="56" x2="142" y2="56" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <line x1="98" y1="68" x2="136" y2="68" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
  ),
  'prod-headset': svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
      <rect width="240" height="120" rx="8" fill="#f1f5f9"/>
      <path d="M74 64a46 46 0 0 1 92 0" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
      <rect x="64" y="58" width="20" height="36" rx="9" fill="#0d9488"/>
      <rect x="156" y="58" width="20" height="36" rx="9" fill="#0d9488"/>
    </svg>`,
  ),
};

const FALLBACK_PRODUCT_URI = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
    <rect width="240" height="120" rx="8" fill="#f1f5f9"/>
    <rect x="84" y="34" width="72" height="52" rx="8" fill="#0d9488" fill-opacity="0.2" stroke="#0d9488" stroke-width="2"/>
  </svg>`,
);

function getProductImageUri(productId: string): string {
  return PRODUCT_IMAGE_URIS[productId] ?? FALLBACK_PRODUCT_URI;
}

// ---------------------------------------------------------------------------
// 1. GET /practice/ — Home / Sandbox Index
// ---------------------------------------------------------------------------
function renderHomePage(): string {
  const directoryCards = [
    {
      title: 'Login Form',
      href: '/practice/login',
      desc: 'Valid and invalid sign-ins, empty validation alerts, and cookie-backed session persistence.',
    },
    {
      title: 'To-Do List',
      href: '/practice/todo',
      desc: 'Add, check, delete, and filter tasks with localStorage seeding and live item counts.',
    },
    {
      title: 'Test Gear Shop',
      href: '/practice/shop',
      desc: 'Product cards, category filters, search, API-synced cart totals, and checkout.',
    },
    {
      title: 'Registration Form',
      href: '/practice/register',
      desc: 'Text inputs, checkboxes, radio buttons, single and multi-selects, readonly fields, and file input.',
    },
    {
      title: 'Delayed & Dynamic',
      href: '/practice/delayed',
      desc: 'Delayed DOM updates, loading spinners, pointer-blocking overlays, and state/CSS assertions.',
    },
    {
      title: 'Frames & Popups',
      href: '/practice/frames-popups',
      desc: 'Embedded and nested iframes, popup tabs, and native alert/confirm/prompt dialogs.',
    },
    {
      title: 'Downloads & Uploads',
      href: '/practice/files',
      desc: 'Downloadable text/CSV fixtures and file upload handling via input or file chooser dialog.',
    },
    {
      title: 'API-Backed Tasks',
      href: '/practice/api-list',
      desc: 'Tasks backed by the resettable JSON REST API with non-blocking analytics and error states.',
    },
  ];

  const cardsHtml = directoryCards
    .map(
      (card) => `
      <article class="sandbox-card">
        <h3>${escapeHtml(card.title)}</h3>
        <p>${escapeHtml(card.desc)}</p>
        <a class="card-link" href="${card.href}">Open page &rarr;</a>
      </article>`,
    )
    .join('');

  const body = `
    <div class="page-header">
      <h1>Playwright Practice Sandbox</h1>
      <p class="page-subtitle">Self-contained, offline-ready web targets for practicing Playwright locators, actions, assertions, and workflows.</p>
    </div>

    <section class="card" aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading">Quick Actions</h2>
      <p class="section-desc">Trigger immediate UI updates and inspect status banners.</p>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-get-started">Get Started</button>
        <button type="button" id="btn-check-status">Check Status</button>
      </div>
      <div id="home-status" role="status" data-testid="home-status" class="status-banner">Sandbox ready — select an action or practice page.</div>
    </section>

    <section class="card" aria-labelledby="locator-demo-heading">
      <h2 id="locator-demo-heading">Resilient Locators &amp; Strictness Demo</h2>
      <p class="section-desc">Practice alt text, test IDs, role locators resilient to CSS class renames, and scoping duplicate buttons.</p>
      <div class="demo-brand-row">
        <img src="${SANDBOX_LOGO_URI}" alt="Playwright Sandbox Logo" width="52" height="52" class="demo-logo">
        <div class="demo-meta">
          <div>Build version: <span class="badge" data-testid="build-version">v2.4.0-sandbox</span></div>
          <div class="muted">Button below uses renamed class <code>.btn-v2-action</code> (not <code>.legacy-cta-btn</code>).</div>
        </div>
        <button type="button" class="btn-v2-action btn-primary" id="btn-launch-demo">Launch Demo</button>
      </div>
      <div class="grid-2 plan-grid">
        <article class="plan-card" data-testid="starter-plan-card">
          <h3>Starter Plan</h3>
          <p class="muted">Single browser runner with local practice targets.</p>
          <button type="button" data-plan="Starter Plan">Learn More</button>
        </article>
        <article class="plan-card" data-testid="team-plan-card">
          <h3>Team Plan</h3>
          <p class="muted">Cross-browser projects, sharded CI runs, and trace artifacts.</p>
          <button type="button" data-plan="Team Plan">Learn More</button>
        </article>
      </div>
    </section>

    <section class="card" aria-labelledby="click-variants-heading">
      <h2 id="click-variants-heading">Click Variants</h2>
      <p class="section-desc">Test double-clicks, context-menu right-clicks, and Shift-modified clicks.</p>
      <div class="btn-row">
        <button type="button" id="dblclick-box">Double-Click Box</button>
        <button type="button" id="contextmenu-box">Context Menu Box</button>
        <button type="button" id="shiftclick-btn">Shift-Click Button</button>
      </div>
      <div id="click-status" role="status" data-testid="click-status" class="status-banner">Waiting for click interaction...</div>
    </section>

    <section class="card" aria-labelledby="keystroke-filter-heading">
      <h2 id="keystroke-filter-heading">Typing &amp; Live Keystroke Filter</h2>
      <p class="section-desc">Compare instant <code>fill()</code> with per-character <code>pressSequentially()</code>.</p>
      <div class="grid-2">
        <div class="field">
          <label for="quick-note">Quick Note</label>
          <input id="quick-note" type="text" placeholder="Type a quick note">
        </div>
        <div class="field">
          <label for="live-search">Live Keystroke Search</label>
          <input id="live-search" type="text" placeholder="Type character by character">
          <div class="keystroke-meta">
            <span class="badge" data-testid="keystroke-count" id="keystroke-count">0 keystrokes</span>
          </div>
        </div>
      </div>
      <ul aria-label="Search results" data-testid="search-results" id="search-results" class="chip-list">
        <li>Playwright</li>
        <li>TypeScript</li>
        <li>Chromium</li>
        <li>Firefox</li>
        <li>WebKit</li>
      </ul>
    </section>

    <section class="card" aria-labelledby="directory-heading">
      <h2 id="directory-heading">Practice Pages Directory</h2>
      <p class="section-desc">Use the top navigation bar or choose any target below.</p>
      <div class="grid-2">
        ${cardsHtml}
      </div>
    </section>

    <section class="card" aria-labelledby="mouse-work-heading">
      <h2 id="mouse-work-heading">Mouse Work: Hover Menu &amp; Drag-and-Drop</h2>
      <p class="section-desc">Practice <code>hover()</code> menus and HTML5 <code>dragTo()</code> interactions.</p>
      <div class="mouse-grid">
        <div class="mouse-col">
          <h3>Hover Menu</h3>
          <div class="hover-menu-container" id="hover-menu-container">
            <button type="button" id="more-actions-btn" aria-haspopup="menu" aria-expanded="false">More Actions</button>
            <div role="menu" class="hover-menu" id="more-actions-menu">
              <button type="button" role="menuitem" id="export-report-item">Export Report</button>
              <button type="button" role="menuitem" id="share-link-item">Share Link</button>
            </div>
          </div>
          <div id="mouse-status" role="status" data-testid="mouse-status" class="status-banner">Hover over More Actions to reveal menu items.</div>
        </div>

        <div class="mouse-col">
          <h3>Drag &amp; Drop</h3>
          <div class="drag-arena">
            <div id="drag-source" class="drag-source" draggable="true">Drag Me</div>
            <div id="drop-target" class="drop-target">Drop Zone</div>
          </div>
          <div id="drag-status" role="status" data-testid="drag-status" class="status-banner">Waiting for drop...</div>
        </div>
      </div>
    </section>

    <footer class="card sandbox-footer" aria-label="Sandbox footer controls">
      <h2>Lower Footer Controls</h2>
      <p class="section-desc">Located near the bottom of the page for scroll-into-view practice.</p>
      <button type="button" id="scroll-target-btn" class="btn-primary">Scroll Target</button>
      <div id="scroll-status" role="status" data-testid="scroll-status" class="status-banner">Scroll to the footer and click Scroll Target.</div>
    </footer>
  `;

  const extraCss = `
    .demo-brand-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      background: var(--bg);
      border: 1px solid var(--border);
      margin-bottom: 14px;
    }
    .demo-logo {
      border-radius: 10px;
      flex-shrink: 0;
    }
    .demo-meta {
      flex: 1 1 220px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .plan-grid {
      margin-top: 8px;
    }
    .plan-card, .sandbox-card {
      padding: 14px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .plan-card button, .sandbox-card .card-link {
      align-self: flex-start;
      margin-top: auto;
    }
    .sandbox-card p {
      margin: 0;
      font-size: 13px;
      color: var(--ink-muted);
    }
    .card-link {
      font-size: 13px;
      font-weight: 600;
      color: var(--accent-hover);
    }
    .keystroke-meta {
      margin-top: 4px;
    }
    .chip-list {
      list-style: none;
      padding: 0;
      margin: 6px 0 0;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .chip-list li {
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg);
      font-size: 13px;
      font-weight: 500;
    }
    .mouse-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }
    @media (max-width: 720px) {
      .mouse-grid {
        grid-template-columns: 1fr;
      }
    }
    .hover-menu-container {
      position: relative;
      display: inline-block;
      padding-bottom: 4px;
    }
    .hover-menu {
      display: none;
      position: absolute;
      top: 100%;
      left: 0;
      min-width: 170px;
      flex-direction: column;
      gap: 4px;
      padding: 6px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      z-index: 20;
    }
    .hover-menu-container:hover .hover-menu,
    .hover-menu-container.is-open .hover-menu {
      display: flex;
    }
    .hover-menu [role="menuitem"] {
      width: 100%;
      justify-content: flex-start;
      border: none;
      background: transparent;
      text-align: left;
    }
    .hover-menu [role="menuitem"]:hover {
      background: var(--accent-soft);
      color: var(--accent-hover);
    }
    .drag-arena {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
    }
    .drag-source {
      padding: 12px 18px;
      border-radius: var(--radius-sm);
      background: var(--accent);
      color: #ffffff;
      font-weight: 600;
      font-size: 13.5px;
      cursor: grab;
      user-select: none;
    }
    .drop-target {
      min-width: 150px;
      padding: 14px 20px;
      border-radius: var(--radius-sm);
      border: 2px dashed var(--border-strong);
      background: var(--bg);
      color: var(--ink-secondary);
      font-weight: 600;
      font-size: 13.5px;
      text-align: center;
      transition: border-color 0.12s ease, background-color 0.12s ease;
    }
    .drop-target.is-over {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .drop-target.is-dropped {
      border-style: solid;
      border-color: var(--emerald);
      background: var(--emerald-soft);
      color: #065f46;
    }
    .sandbox-footer {
      margin-top: 120px;
    }
  `;

  const script = `
    (function () {
      var homeStatus = document.getElementById('home-status');
      document.getElementById('btn-get-started').addEventListener('click', function () {
        homeStatus.textContent = 'Ready to test!';
      });
      document.getElementById('btn-check-status').addEventListener('click', function () {
        homeStatus.textContent = 'All 9 practice pages online';
      });
      document.getElementById('btn-launch-demo').addEventListener('click', function () {
        homeStatus.textContent = 'Demo launched!';
      });
      document.querySelectorAll('.plan-card button[data-plan]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          homeStatus.textContent = 'Selected ' + btn.getAttribute('data-plan');
        });
      });

      // Click variants
      var clickStatus = document.getElementById('click-status');
      document.getElementById('dblclick-box').addEventListener('dblclick', function () {
        clickStatus.textContent = 'Double-clicked!';
      });
      document.getElementById('contextmenu-box').addEventListener('contextmenu', function (e) {
        e.preventDefault();
        clickStatus.textContent = 'Right-clicked!';
      });
      document.getElementById('shiftclick-btn').addEventListener('click', function (e) {
        clickStatus.textContent = e.shiftKey ? 'Shift-clicked!' : 'Plain click — hold Shift!';
      });

      // Live keystroke search
      var searchItems = ['Playwright', 'TypeScript', 'Chromium', 'Firefox', 'WebKit'];
      var liveSearch = document.getElementById('live-search');
      var keystrokeCountEl = document.getElementById('keystroke-count');
      var searchResultsEl = document.getElementById('search-results');
      var keystrokeCount = 0;

      function updateKeystrokeLabel() {
        keystrokeCountEl.textContent =
          keystrokeCount === 1 ? '1 keystroke' : keystrokeCount + ' keystrokes';
      }

      function renderSearchItems(query) {
        var normalized = query.trim().toLowerCase();
        var filtered = searchItems.filter(function (item) {
          return item.toLowerCase().indexOf(normalized) !== -1;
        });
        searchResultsEl.innerHTML = '';
        filtered.forEach(function (item) {
          var li = document.createElement('li');
          li.textContent = item;
          searchResultsEl.appendChild(li);
        });
      }

      liveSearch.addEventListener('keydown', function (e) {
        if (e.key && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete')) {
          keystrokeCount += 1;
          updateKeystrokeLabel();
        }
      });

      liveSearch.addEventListener('input', function () {
        if (liveSearch.value === '') {
          keystrokeCount = 0;
          updateKeystrokeLabel();
        }
        renderSearchItems(liveSearch.value);
      });

      // Hover menu
      var hoverContainer = document.getElementById('hover-menu-container');
      var moreActionsBtn = document.getElementById('more-actions-btn');
      var mouseStatus = document.getElementById('mouse-status');

      hoverContainer.addEventListener('mouseenter', function () {
        hoverContainer.classList.add('is-open');
        moreActionsBtn.setAttribute('aria-expanded', 'true');
      });
      hoverContainer.addEventListener('mouseleave', function () {
        hoverContainer.classList.remove('is-open');
        moreActionsBtn.setAttribute('aria-expanded', 'false');
      });
      document.getElementById('export-report-item').addEventListener('click', function () {
        mouseStatus.textContent = 'Report exported';
      });
      document.getElementById('share-link-item').addEventListener('click', function () {
        mouseStatus.textContent = 'Link copied';
      });

      // Drag and drop
      var dragSource = document.getElementById('drag-source');
      var dropTarget = document.getElementById('drop-target');
      var dragStatus = document.getElementById('drag-status');

      dragSource.addEventListener('dragstart', function (e) {
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', 'drag-source');
          e.dataTransfer.effectAllowed = 'move';
        }
      });
      dropTarget.addEventListener('dragenter', function (e) {
        e.preventDefault();
        dropTarget.classList.add('is-over');
      });
      dropTarget.addEventListener('dragover', function (e) {
        e.preventDefault();
        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = 'move';
        }
        dropTarget.classList.add('is-over');
      });
      dropTarget.addEventListener('dragleave', function () {
        dropTarget.classList.remove('is-over');
      });
      dropTarget.addEventListener('drop', function (e) {
        e.preventDefault();
        dropTarget.classList.remove('is-over');
        dropTarget.classList.add('is-dropped');
        dropTarget.textContent = 'Dropped: Drag Me';
        dragStatus.textContent = 'Dropped!';
      });

      // Footer scroll target
      var scrollStatus = document.getElementById('scroll-status');
      document.getElementById('scroll-target-btn').addEventListener('click', function () {
        scrollStatus.textContent = 'Scrolled and clicked!';
      });
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'home',
    title: 'Practice Sandbox — Home',
    body,
    extraCss,
    script,
  });
}

// ---------------------------------------------------------------------------
// 2. GET /practice/login — Login Form
// ---------------------------------------------------------------------------
function renderLoginPage(authenticatedUsername: string | null, authenticatedRole: string | null): string {
  const isSignedIn = Boolean(authenticatedUsername);
  const safeUser = authenticatedUsername ? escapeHtml(authenticatedUsername) : '';
  const safeRole = authenticatedRole ? escapeHtml(authenticatedRole) : '';

  const usersJson = safeJsonForScript(
    SANDBOX_USERS.map((u) => ({ username: u.username, password: u.password, role: u.role })),
  );

  const body = `
    <div id="login-view"${isSignedIn ? ' hidden' : ''}>
      <div class="page-header">
        <h1>Sign In</h1>
        <p class="page-subtitle">Practice valid login, invalid credentials, empty-field validation, and cookie isolation.</p>
      </div>

      <div class="login-grid">
        <section class="card" aria-labelledby="login-form-heading">
          <h2 id="login-form-heading">Account Credentials</h2>
          <form id="login-form" novalidate>
            <div class="field">
              <label for="username">Username</label>
              <input id="username" name="username" type="text" autocomplete="username" placeholder="Enter your username">
            </div>
            <div class="field">
              <label for="password">Password</label>
              <input id="password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password">
            </div>
            <button type="submit" class="btn-primary">Sign In</button>
            <div id="login-feedback" aria-live="assertive"></div>
          </form>
        </section>

        <aside class="card" aria-label="Test Credentials">
          <h2>Test Accounts</h2>
          <p class="section-desc">Use either sandbox account below:</p>
          <div class="cred-card">
            <div><strong>QA Engineer</strong> <span class="badge">qa</span></div>
            <div class="muted">Username: <code>qa.engineer</code></div>
            <div class="muted">Password: <code>playwright123</code></div>
          </div>
          <div class="cred-card">
            <div><strong>Administrator</strong> <span class="badge">admin</span></div>
            <div class="muted">Username: <code>admin</code></div>
            <div class="muted">Password: <code>admin123</code></div>
          </div>
        </aside>
      </div>
    </div>

    <div id="dashboard-view"${isSignedIn ? '' : ' hidden'}>
      <div class="page-header">
        <h1 id="welcome-heading">Welcome, ${safeUser}</h1>
        <p class="page-subtitle">Your session is stored in the <code>pw_auth</code> cookie and survives page reloads within the same browser context.</p>
      </div>
      <section class="card" aria-label="Authenticated Dashboard">
        <div role="status" data-testid="auth-status" class="status-banner success">Signed in successfully</div>
        <p class="dashboard-meta">Signed in as <strong id="auth-username">${safeUser}</strong> &middot; Role: <span class="badge" id="auth-role">${safeRole}</span></p>
        <div class="btn-row">
          <button type="button" id="sign-out-btn">Sign Out</button>
        </div>
      </section>
    </div>
  `;

  const extraCss = `
    .login-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
      gap: 18px;
      align-items: start;
    }
    @media (max-width: 720px) {
      .login-grid {
        grid-template-columns: 1fr;
      }
    }
    .cred-card {
      padding: 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--bg);
      margin-bottom: 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .dashboard-meta {
      margin: 14px 0;
      font-size: 14px;
    }
  `;

  const script = `
    (function () {
      var USERS = ${usersJson};
      var loginView = document.getElementById('login-view');
      var dashboardView = document.getElementById('dashboard-view');
      var loginForm = document.getElementById('login-form');
      var usernameInput = document.getElementById('username');
      var passwordInput = document.getElementById('password');
      var feedbackEl = document.getElementById('login-feedback');
      var welcomeHeading = document.getElementById('welcome-heading');
      var authUsernameEl = document.getElementById('auth-username');
      var authRoleEl = document.getElementById('auth-role');
      var signOutBtn = document.getElementById('sign-out-btn');

      function getCookieValue(name) {
        var pairs = document.cookie ? document.cookie.split(';') : [];
        for (var i = 0; i < pairs.length; i += 1) {
          var part = pairs[i].trim();
          var idx = part.indexOf('=');
          if (idx !== -1 && part.slice(0, idx) === name) {
            try {
              return decodeURIComponent(part.slice(idx + 1));
            } catch (err) {
              return part.slice(idx + 1);
            }
          }
        }
        return null;
      }

      function findUserByName(name) {
        for (var i = 0; i < USERS.length; i += 1) {
          if (USERS[i].username === name) {
            return USERS[i];
          }
        }
        return null;
      }

      function showError(message) {
        feedbackEl.innerHTML = '';
        var alertDiv = document.createElement('div');
        alertDiv.setAttribute('role', 'alert');
        alertDiv.className = 'alert-banner';
        alertDiv.textContent = message;
        feedbackEl.appendChild(alertDiv);
      }

      function showDashboard(user) {
        feedbackEl.innerHTML = '';
        welcomeHeading.textContent = 'Welcome, ' + user.username;
        authUsernameEl.textContent = user.username;
        authRoleEl.textContent = user.role;
        loginView.hidden = true;
        dashboardView.hidden = false;
      }

      function showLoginForm() {
        feedbackEl.innerHTML = '';
        usernameInput.value = '';
        passwordInput.value = '';
        dashboardView.hidden = true;
        loginView.hidden = false;
      }

      function syncFromCookie() {
        var params = new URLSearchParams(window.location.search);
        if (params.get('reset') === '1') {
          document.cookie = 'pw_auth=; Path=/; Max-Age=0; SameSite=Lax';
          try {
            localStorage.removeItem('pw_user');
          } catch (err) {}
          showLoginForm();
          return;
        }
        var cookieUser = getCookieValue('pw_auth');
        if (cookieUser) {
          var matched = findUserByName(cookieUser);
          if (matched) {
            showDashboard(matched);
            return;
          }
        }
        showLoginForm();
      }

      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var username = usernameInput.value.trim();
        var password = passwordInput.value;

        if (!username || !password) {
          showError('Username and password are required.');
          return;
        }

        var matched = null;
        for (var i = 0; i < USERS.length; i += 1) {
          if (USERS[i].username === username && USERS[i].password === password) {
            matched = USERS[i];
            break;
          }
        }

        if (!matched) {
          showError('Invalid username or password.');
          return;
        }

        document.cookie = 'pw_auth=' + encodeURIComponent(matched.username) + '; Path=/; SameSite=Lax';
        try {
          localStorage.setItem('pw_user', matched.username);
        } catch (err) {}
        showDashboard(matched);
      });

      signOutBtn.addEventListener('click', function () {
        document.cookie = 'pw_auth=; Path=/; Max-Age=0; SameSite=Lax';
        try {
          localStorage.removeItem('pw_user');
        } catch (err) {}
        showLoginForm();
      });

      syncFromCookie();
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'login',
    title: 'Practice Sandbox — Login',
    body,
    extraCss,
    script,
  });
}

// ---------------------------------------------------------------------------
// 3. GET /practice/todo — To-Do List
// ---------------------------------------------------------------------------
function renderTodoPage(): string {
  const body = `
    <div class="page-header">
      <h1>To-Do List</h1>
      <p class="page-subtitle">Add, toggle, filter, and delete tasks. Seeds 3 default items in a fresh BrowserContext.</p>
    </div>

    <section class="card" aria-label="To-do manager">
      <form id="todo-form" class="todo-form">
        <div class="field todo-input-field">
          <label for="new-todo">New to-do</label>
          <input id="new-todo" type="text" placeholder="What needs to be tested?">
        </div>
        <button type="submit" class="btn-primary todo-add-btn">Add</button>
      </form>

      <div class="todo-toolbar">
        <div class="btn-row" role="group" aria-label="Filter to-do items">
          <button type="button" class="btn-sm" data-filter="all" aria-pressed="true">All</button>
          <button type="button" class="btn-sm" data-filter="active" aria-pressed="false">Active</button>
          <button type="button" class="btn-sm" data-filter="completed" aria-pressed="false">Completed</button>
        </div>
        <div class="todo-toolbar-right">
          <p data-testid="todo-count" id="todo-count" class="todo-count">2 items left</p>
          <button type="button" class="btn-sm" id="clear-completed-btn">Clear completed</button>
        </div>
      </div>

      <ul aria-label="To-do items" id="todo-list" class="todo-list"></ul>
    </section>
  `;

  const extraCss = `
    .todo-form {
      display: flex;
      align-items: flex-end;
      gap: 10px;
      margin-bottom: 16px;
    }
    .todo-input-field {
      flex: 1;
      margin-bottom: 0;
    }
    .todo-add-btn {
      height: 38px;
    }
    .todo-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0 14px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 12px;
    }
    .todo-toolbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .todo-count {
      margin: 0;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--ink-secondary);
    }
    .todo-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .todo-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg);
    }
    .todo-item input[type="checkbox"] {
      width: 17px;
      height: 17px;
      accent-color: var(--accent);
      cursor: pointer;
    }
    .todo-item span {
      flex: 1;
      font-size: 14.5px;
      color: var(--ink);
    }
    .todo-item.is-completed span {
      text-decoration: line-through;
      color: var(--ink-muted);
    }
  `;

  const script = `
    (function () {
      var STORAGE_KEY = 'pw_practice_todos_v1';
      var DEFAULT_TODOS = [
        { id: 'todo-1', title: 'Write first Playwright test', completed: false },
        { id: 'todo-2', title: 'Learn role locators', completed: false },
        { id: 'todo-3', title: 'Install browsers', completed: true }
      ];

      var activeFilter = 'all';
      var todoListEl = document.getElementById('todo-list');
      var todoCountEl = document.getElementById('todo-count');
      var todoForm = document.getElementById('todo-form');
      var newTodoInput = document.getElementById('new-todo');
      var filterButtons = document.querySelectorAll('button[data-filter]');
      var clearCompletedBtn = document.getElementById('clear-completed-btn');

      function loadTodos() {
        var params = new URLSearchParams(window.location.search);
        if (params.get('reset') === '1') {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch (err) {}
        }
        try {
          var raw = localStorage.getItem(STORAGE_KEY);
          if (raw === null) {
            var seeded = DEFAULT_TODOS.map(function (t) { return Object.assign({}, t); });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
            return seeded;
          }
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        } catch (err) {}
        return DEFAULT_TODOS.map(function (t) { return Object.assign({}, t); });
      }

      var todos = loadTodos();

      function saveTodos() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
        } catch (err) {}
      }

      function render() {
        var remaining = todos.filter(function (t) { return !t.completed; }).length;
        todoCountEl.textContent = remaining === 1 ? '1 item left' : remaining + ' items left';

        filterButtons.forEach(function (btn) {
          var isActive = btn.getAttribute('data-filter') === activeFilter;
          btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        var visible = todos.filter(function (t) {
          if (activeFilter === 'active') return !t.completed;
          if (activeFilter === 'completed') return t.completed;
          return true;
        });

        todoListEl.innerHTML = '';
        visible.forEach(function (todo) {
          var li = document.createElement('li');
          li.className = 'todo-item' + (todo.completed ? ' is-completed' : '');
          li.setAttribute('data-todo-id', todo.id);

          var checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.checked = Boolean(todo.completed);
          checkbox.setAttribute('aria-label', 'Toggle ' + todo.title);
          checkbox.addEventListener('change', function () {
            todo.completed = checkbox.checked;
            saveTodos();
            render();
          });

          var titleSpan = document.createElement('span');
          titleSpan.textContent = todo.title;

          var deleteBtn = document.createElement('button');
          deleteBtn.type = 'button';
          deleteBtn.className = 'btn-sm btn-danger';
          deleteBtn.setAttribute('aria-label', 'Delete ' + todo.title);
          deleteBtn.textContent = 'Delete';
          deleteBtn.addEventListener('click', function () {
            todos = todos.filter(function (item) { return item.id !== todo.id; });
            saveTodos();
            render();
          });

          li.appendChild(checkbox);
          li.appendChild(titleSpan);
          li.appendChild(deleteBtn);
          todoListEl.appendChild(li);
        });
      }

      todoForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var title = newTodoInput.value.trim();
        if (!title) {
          return;
        }
        todos.push({
          id: 'todo-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          title: title,
          completed: false
        });
        newTodoInput.value = '';
        saveTodos();
        render();
      });

      filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeFilter = btn.getAttribute('data-filter') || 'all';
          render();
        });
      });

      clearCompletedBtn.addEventListener('click', function () {
        todos = todos.filter(function (t) { return !t.completed; });
        saveTodos();
        render();
      });

      render();
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'todo',
    title: 'Practice Sandbox — To-Do List',
    body,
    extraCss,
    script,
  });
}

// ---------------------------------------------------------------------------
// 4. GET /practice/shop — Shop / Product List
// ---------------------------------------------------------------------------
function renderProductCardHtml(product: SandboxProduct): string {
  const imgUri = getProductImageUri(product.id);
  return `
    <article class="product-card" data-testid="product-card" data-product-id="${escapeHtml(product.id)}" data-category="${escapeHtml(product.category)}">
      <img src="${imgUri}" alt="${escapeHtml(product.name)}" width="240" height="120" class="product-img">
      <div class="product-body">
        <div class="product-top-row">
          <span class="category">${escapeHtml(product.category)}</span>
          <span data-testid="product-price" class="product-price">${formatCurrency(product.price)}</span>
        </div>
        <h3>${escapeHtml(product.name)}</h3>
        <p class="product-desc">${escapeHtml(product.description)}</p>
        <button type="button" class="btn-primary btn-add-to-cart" data-product-id="${escapeHtml(product.id)}">Add to Cart</button>
      </div>
    </article>`;
}

function renderShopPage(sessionId: string): string {
  const session = getSandboxSession(sessionId);
  const cartSummary = calculateCartSummary(session.cart);
  const productsHtml = session.products.map(renderProductCardHtml).join('');
  const initialProductsJson = safeJsonForScript(session.products);
  const imageMapJson = safeJsonForScript(PRODUCT_IMAGE_URIS);
  const fallbackUriJson = safeJsonForScript(FALLBACK_PRODUCT_URI);

  const initialCartRowsHtml = cartSummary.items
    .map(
      (item) => `
      <tr data-product-id="${escapeHtml(item.productId)}">
        <td>${escapeHtml(item.name)}</td>
        <td>${item.quantity}</td>
        <td>${formatCurrency(item.price * item.quantity)}</td>
        <td><button type="button" class="btn-sm btn-danger btn-remove-item" data-product-id="${escapeHtml(item.productId)}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button></td>
      </tr>`,
    )
    .join('');

  const body = `
    <div class="page-header">
      <h1>Test Gear Shop</h1>
      <p class="page-subtitle">Browse deterministic products, filter by category, manage the API-backed cart, and place orders.</p>
    </div>

    <section class="card shop-controls" aria-label="Product filters">
      <div class="shop-controls-row">
        <div class="btn-row" role="group" aria-label="Category filters">
          <button type="button" class="btn-sm" data-category-filter="All" aria-pressed="true">All</button>
          <button type="button" class="btn-sm" data-category-filter="Hardware" aria-pressed="false">Hardware</button>
          <button type="button" class="btn-sm" data-category-filter="Accessories" aria-pressed="false">Accessories</button>
          <button type="button" class="btn-sm" data-category-filter="Books" aria-pressed="false">Books</button>
          <button type="button" class="btn-sm" data-category-filter="Audio" aria-pressed="false">Audio</button>
        </div>
        <div class="field shop-search-field">
          <label for="shop-search">Search products</label>
          <input id="shop-search" type="search" placeholder="Search by name or category...">
        </div>
      </div>
      <div id="shop-error-slot"></div>
    </section>

    <div class="shop-layout">
      <section aria-label="Product catalog">
        <div id="product-grid" class="product-grid">
          ${productsHtml}
        </div>
      </section>

      <aside aria-label="Shopping Cart" class="card cart-panel">
        <div class="cart-header">
          <h2>Shopping Cart</h2>
          <span class="badge" data-testid="cart-count" id="cart-count">${cartSummary.count}</span>
        </div>
        <div id="cart-body">
          ${
            cartSummary.items.length === 0
              ? '<p class="muted" id="empty-cart-msg">Your cart is empty.</p>'
              : `<table aria-label="Cart items" class="cart-table">
                  <thead>
                    <tr><th>Item</th><th>Qty</th><th>Subtotal</th><th>Action</th></tr>
                  </thead>
                  <tbody>${initialCartRowsHtml}</tbody>
                </table>`
          }
        </div>
        <div class="cart-summary">
          <span>Total:</span>
          <strong data-testid="cart-total" id="cart-total">${formatCurrency(cartSummary.total)}</strong>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-primary" id="checkout-btn">Checkout</button>
        </div>
        <div id="order-feedback"></div>
      </aside>
    </div>
  `;

  const extraCss = `
    .shop-controls-row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 14px;
    }
    .shop-search-field {
      min-width: 240px;
      flex: 0 1 300px;
      margin-bottom: 0;
    }
    .shop-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.75fr) minmax(270px, 1fr);
      gap: 18px;
      align-items: start;
    }
    @media (max-width: 860px) {
      .shop-layout {
        grid-template-columns: 1fr;
      }
    }
    .product-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    @media (max-width: 580px) {
      .product-grid {
        grid-template-columns: 1fr;
      }
    }
    .product-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .product-img {
      width: 100%;
      height: 112px;
      object-fit: cover;
      background: var(--surface-muted);
      display: block;
    }
    .product-body {
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }
    .product-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .category {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--surface-muted);
      color: var(--ink-secondary);
      font-size: 11.5px;
      font-weight: 600;
    }
    .product-price {
      font-weight: 700;
      font-size: 15px;
      color: var(--ink);
    }
    .product-desc {
      margin: 0;
      font-size: 13px;
      color: var(--ink-muted);
      flex: 1;
    }
    .cart-panel {
      position: sticky;
      top: 72px;
    }
    .cart-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .cart-header h2 {
      margin: 0;
    }
    .cart-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      margin-bottom: 12px;
    }
    .cart-table th, .cart-table td {
      padding: 7px 6px;
      border-bottom: 1px solid var(--border);
      text-align: left;
    }
    .cart-table th {
      font-size: 11.5px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--ink-muted);
    }
    .cart-summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 0;
      border-top: 1px solid var(--border);
      font-size: 15px;
    }
  `;

  const script = `
    (function () {
      var products = ${initialProductsJson};
      var imageMap = ${imageMapJson};
      var fallbackImg = ${fallbackUriJson};
      var selectedCategory = 'All';
      var searchQuery = '';

      var productGrid = document.getElementById('product-grid');
      var shopErrorSlot = document.getElementById('shop-error-slot');
      var categoryButtons = document.querySelectorAll('button[data-category-filter]');
      var searchInput = document.getElementById('shop-search');
      var cartBody = document.getElementById('cart-body');
      var cartCountEl = document.getElementById('cart-count');
      var cartTotalEl = document.getElementById('cart-total');
      var checkoutBtn = document.getElementById('checkout-btn');
      var orderFeedback = document.getElementById('order-feedback');

      function formatUsd(amount) {
        return '$' + Number(amount || 0).toFixed(2);
      }

      function renderProducts() {
        var normalized = searchQuery.trim().toLowerCase();
        var visible = products.filter(function (p) {
          var matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
          var matchesQuery =
            !normalized ||
            p.name.toLowerCase().indexOf(normalized) !== -1 ||
            p.category.toLowerCase().indexOf(normalized) !== -1;
          return matchesCat && matchesQuery;
        });

        productGrid.innerHTML = '';
        if (visible.length === 0) {
          var empty = document.createElement('p');
          empty.className = 'muted';
          empty.setAttribute('data-testid', 'no-products');
          empty.textContent = 'No products match your filter.';
          productGrid.appendChild(empty);
          return;
        }

        visible.forEach(function (product) {
          var article = document.createElement('article');
          article.className = 'product-card';
          article.setAttribute('data-testid', 'product-card');
          article.setAttribute('data-product-id', product.id);
          article.setAttribute('data-category', product.category);

          var img = document.createElement('img');
          img.className = 'product-img';
          img.src = imageMap[product.id] || fallbackImg;
          img.alt = product.name;
          img.width = 240;
          img.height = 120;

          var bodyDiv = document.createElement('div');
          bodyDiv.className = 'product-body';

          var topRow = document.createElement('div');
          topRow.className = 'product-top-row';

          var catSpan = document.createElement('span');
          catSpan.className = 'category';
          catSpan.textContent = product.category;

          var priceSpan = document.createElement('span');
          priceSpan.className = 'product-price';
          priceSpan.setAttribute('data-testid', 'product-price');
          priceSpan.textContent = formatUsd(product.price);

          topRow.appendChild(catSpan);
          topRow.appendChild(priceSpan);

          var h3 = document.createElement('h3');
          h3.textContent = product.name;

          var desc = document.createElement('p');
          desc.className = 'product-desc';
          desc.textContent = product.description || '';

          var addBtn = document.createElement('button');
          addBtn.type = 'button';
          addBtn.className = 'btn-primary btn-add-to-cart';
          addBtn.setAttribute('data-product-id', product.id);
          addBtn.textContent = 'Add to Cart';

          bodyDiv.appendChild(topRow);
          bodyDiv.appendChild(h3);
          bodyDiv.appendChild(desc);
          bodyDiv.appendChild(addBtn);

          article.appendChild(img);
          article.appendChild(bodyDiv);
          productGrid.appendChild(article);
        });
      }

      function renderCart(cartData) {
        var items = Array.isArray(cartData.items) ? cartData.items : [];
        var count = typeof cartData.count === 'number' ? cartData.count : 0;
        var total = typeof cartData.total === 'number' ? cartData.total : 0;

        cartCountEl.textContent = String(count);
        cartTotalEl.textContent = formatUsd(total);
        cartBody.innerHTML = '';

        if (items.length === 0) {
          var p = document.createElement('p');
          p.className = 'muted';
          p.id = 'empty-cart-msg';
          p.textContent = 'Your cart is empty.';
          cartBody.appendChild(p);
          return;
        }

        var table = document.createElement('table');
        table.className = 'cart-table';
        table.setAttribute('aria-label', 'Cart items');
        table.innerHTML = '<thead><tr><th>Item</th><th>Qty</th><th>Subtotal</th><th>Action</th></tr></thead>';
        var tbody = document.createElement('tbody');

        items.forEach(function (item) {
          var tr = document.createElement('tr');
          tr.setAttribute('data-product-id', item.productId);

          var tdName = document.createElement('td');
          tdName.textContent = item.name;
          var tdQty = document.createElement('td');
          tdQty.textContent = String(item.quantity);
          var tdSub = document.createElement('td');
          tdSub.textContent = formatUsd(item.price * item.quantity);

          var tdAction = document.createElement('td');
          var removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'btn-sm btn-danger btn-remove-item';
          removeBtn.setAttribute('data-product-id', item.productId);
          removeBtn.setAttribute('aria-label', 'Remove ' + item.name);
          removeBtn.textContent = 'Remove';
          tdAction.appendChild(removeBtn);

          tr.appendChild(tdName);
          tr.appendChild(tdQty);
          tr.appendChild(tdSub);
          tr.appendChild(tdAction);
          tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        cartBody.appendChild(table);
      }

      async function addToCart(productId) {
        orderFeedback.innerHTML = '';
        var res = await window.__sandboxFetch('/practice/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: productId, quantity: 1 })
        });
        if (res.ok) {
          var cartData = await res.json();
          renderCart(cartData);
        }
      }

      async function removeFromCart(productId) {
        orderFeedback.innerHTML = '';
        var res = await window.__sandboxFetch('/practice/api/cart/' + encodeURIComponent(productId), {
          method: 'DELETE'
        });
        if (res.ok) {
          var cartData = await res.json();
          renderCart(cartData);
        }
      }

      productGrid.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.btn-add-to-cart') : null;
        if (btn) {
          var productId = btn.getAttribute('data-product-id');
          if (productId) {
            addToCart(productId);
          }
        }
      });

      cartBody.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.btn-remove-item') : null;
        if (btn) {
          var productId = btn.getAttribute('data-product-id');
          if (productId) {
            removeFromCart(productId);
          }
        }
      });

      categoryButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedCategory = btn.getAttribute('data-category-filter') || 'All';
          categoryButtons.forEach(function (other) {
            other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
          });
          renderProducts();
        });
      });

      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value;
        renderProducts();
      });

      checkoutBtn.addEventListener('click', async function () {
        orderFeedback.innerHTML = '';
        var res = await window.__sandboxFetch('/practice/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        if (!res.ok) {
          var errDiv = document.createElement('div');
          errDiv.setAttribute('role', 'alert');
          errDiv.className = 'alert-banner';
          errDiv.textContent = 'Your cart is empty. Add a product before checking out.';
          orderFeedback.appendChild(errDiv);
          return;
        }
        var order = await res.json();
        renderCart({ items: [], count: 0, total: 0 });
        var statusDiv = document.createElement('div');
        statusDiv.setAttribute('role', 'status');
        statusDiv.setAttribute('data-testid', 'order-status');
        statusDiv.className = 'status-banner success';
        statusDiv.textContent = 'Order placed! Total: ' + formatUsd(order.total);
        orderFeedback.appendChild(statusDiv);
      });

      // Hydrate cart from API so API-seeded carts appear automatically
      window.__sandboxFetch('/practice/api/cart')
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          if (data) {
            renderCart(data);
          }
        })
        .catch(function () {});

      // Sync products with API (supports network mocking/error simulation without disturbing unchanged SSR DOM)
      window.__sandboxFetch('/practice/api/products')
        .then(function (res) {
          if (!res.ok) {
            throw new Error('Failed to load products');
          }
          return res.json();
        })
        .then(function (data) {
          var list = Array.isArray(data) ? data : (Array.isArray(data.products) ? data.products : []);
          if (JSON.stringify(list) !== JSON.stringify(products)) {
            products = list;
            renderProducts();
          }
        })
        .catch(function () {
          shopErrorSlot.innerHTML = '';
          var alertDiv = document.createElement('div');
          alertDiv.setAttribute('role', 'alert');
          alertDiv.className = 'alert-banner';
          alertDiv.textContent = 'Failed to load products. Please try again.';
          shopErrorSlot.appendChild(alertDiv);
        });
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'shop',
    title: 'Practice Sandbox — Shop',
    body,
    extraCss,
    script,
  });
}

// ---------------------------------------------------------------------------
// 5. GET /practice/register — Registration Form
// ---------------------------------------------------------------------------
function renderRegisterPage(): string {
  const body = `
    <div class="page-header">
      <h1>Create Account</h1>
      <p class="page-subtitle">Complete form covering text inputs, keystroke tracking, readonly fields, checkboxes, radios, selects, and file upload.</p>
    </div>

    <section class="card" aria-label="Registration form">
      <form id="register-form" novalidate>
        <div class="grid-2">
          <div class="field">
            <label for="full-name">Full Name</label>
            <input id="full-name" name="fullName" type="text" placeholder="Ada Lovelace">
          </div>
          <div class="field">
            <label for="email">Email Address</label>
            <input id="email" name="email" type="email" placeholder="ada@example.com">
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label for="reg-username">Username</label>
            <input id="reg-username" name="username" type="text" placeholder="ada_qa">
            <span data-testid="username-feedback" id="username-feedback" class="muted"></span>
          </div>
          <div class="field">
            <label for="account-id">Account ID</label>
            <input id="account-id" name="accountId" type="text" value="ACC-2026" readonly>
          </div>
        </div>

        <div class="field">
          <label for="bio">Bio</label>
          <textarea id="bio" name="bio" rows="3" placeholder="Tell us about your QA background"></textarea>
        </div>

        <div class="grid-2">
          <fieldset>
            <legend>Preferences</legend>
            <div class="option-list">
              <label class="option-label">
                <input type="checkbox" id="pref-email" name="emailNotifications">
                <span>Email notifications</span>
              </label>
              <label class="option-label">
                <input type="checkbox" id="pref-digest" name="weeklyDigest" checked>
                <span>Weekly QA digest</span>
              </label>
              <label class="option-label">
                <input type="checkbox" id="pref-terms" name="acceptTerms">
                <span>Accept terms and conditions</span>
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Role</legend>
            <div class="option-list">
              <label class="option-label">
                <input type="radio" name="role" value="QA Engineer">
                <span>QA Engineer</span>
              </label>
              <label class="option-label">
                <input type="radio" name="role" value="SDET">
                <span>SDET</span>
              </label>
              <label class="option-label">
                <input type="radio" name="role" value="Developer">
                <span>Developer</span>
              </label>
            </div>
          </fieldset>
        </div>

        <div class="grid-2">
          <div class="field">
            <label for="country">Country</label>
            <select id="country" name="country">
              <option value="">Select a country</option>
              <option value="us">United States</option>
              <option value="uk">United Kingdom</option>
              <option value="ca">Canada</option>
              <option value="de">Germany</option>
              <option value="jp">Japan</option>
            </select>
          </div>

          <div class="field">
            <label for="shirt-size">T-Shirt Size</label>
            <select id="shirt-size" name="shirtSize">
              <option value="s">Small</option>
              <option value="m">Medium</option>
              <option value="l">Large</option>
              <option value="xl">XL</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label for="skills">Testing Skills</label>
            <select id="skills" name="skills" multiple size="5">
              <option value="playwright">Playwright</option>
              <option value="typescript">TypeScript</option>
              <option value="api">API Testing</option>
              <option value="ci">CI/CD</option>
              <option value="a11y">Accessibility</option>
            </select>
          </div>

          <div class="field">
            <label for="avatar">Profile Avatar</label>
            <input id="avatar" name="avatar" type="file">
            <span class="muted">Optional image or text fixture for upload testing.</span>
          </div>
        </div>

        <div class="btn-row">
          <button type="submit" class="btn-primary">Register</button>
          <button type="button" id="export-summary-btn" disabled>Export Summary</button>
        </div>
      </form>

      <div id="register-feedback" aria-live="polite"></div>
    </section>
  `;

  const script = `
    (function () {
      var form = document.getElementById('register-form');
      var fullNameInput = document.getElementById('full-name');
      var emailInput = document.getElementById('email');
      var usernameInput = document.getElementById('reg-username');
      var usernameFeedback = document.getElementById('username-feedback');
      var bioInput = document.getElementById('bio');
      var prefEmail = document.getElementById('pref-email');
      var prefDigest = document.getElementById('pref-digest');
      var prefTerms = document.getElementById('pref-terms');
      var countrySelect = document.getElementById('country');
      var shirtSelect = document.getElementById('shirt-size');
      var skillsSelect = document.getElementById('skills');
      var avatarInput = document.getElementById('avatar');
      var exportBtn = document.getElementById('export-summary-btn');
      var feedbackSlot = document.getElementById('register-feedback');

      var usernameKeystrokes = 0;

      function updateUsernameFeedback() {
        var val = usernameInput.value;
        if (!val) {
          usernameKeystrokes = 0;
          usernameFeedback.textContent = '';
          return;
        }
        usernameFeedback.textContent =
          'Available (' + val.length + ' chars, ' + usernameKeystrokes + ' keystrokes)';
      }

      usernameInput.addEventListener('keydown', function (e) {
        if (e.key && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete')) {
          usernameKeystrokes += 1;
        }
      });
      usernameInput.addEventListener('input', updateUsernameFeedback);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        feedbackSlot.innerHTML = '';

        var fullName = fullNameInput.value.trim();
        var email = emailInput.value.trim();
        var acceptedTerms = prefTerms.checked;

        var missing = [];
        if (!fullName) missing.push('Full Name');
        if (!email) missing.push('Email Address');
        if (!acceptedTerms) missing.push('Accept terms and conditions');

        if (missing.length > 0) {
          var alertDiv = document.createElement('div');
          alertDiv.setAttribute('role', 'alert');
          alertDiv.setAttribute('data-testid', 'registration-error');
          alertDiv.className = 'alert-banner';
          alertDiv.textContent = 'Please complete required fields: ' + missing.join(', ') + '.';
          feedbackSlot.appendChild(alertDiv);
          return;
        }

        var selectedRoleEl = form.querySelector('input[name="role"]:checked');
        var roleLabel = selectedRoleEl ? selectedRoleEl.value : 'Not selected';

        var countryOption = countrySelect.options[countrySelect.selectedIndex];
        var countryLabel = countrySelect.value ? countryOption.textContent : 'Not selected';

        var shirtOption = shirtSelect.options[shirtSelect.selectedIndex];
        var shirtLabel = shirtOption ? shirtOption.textContent : '';

        var prefs = [];
        if (prefEmail.checked) prefs.push('Email notifications');
        if (prefDigest.checked) prefs.push('Weekly QA digest');
        if (prefTerms.checked) prefs.push('Accept terms and conditions');

        var selectedSkills = [];
        for (var i = 0; i < skillsSelect.options.length; i += 1) {
          if (skillsSelect.options[i].selected) {
            selectedSkills.push(skillsSelect.options[i].textContent);
          }
        }

        var avatarFile = avatarInput.files && avatarInput.files.length > 0 ? avatarInput.files[0].name : 'None';

        exportBtn.disabled = false;

        var section = document.createElement('section');
        section.setAttribute('role', 'status');
        section.setAttribute('data-testid', 'registration-result');
        section.className = 'status-banner success';

        var heading = document.createElement('h2');
        heading.style.margin = '0 0 8px';
        heading.style.fontSize = '16px';
        heading.textContent = 'Registration complete for ' + fullName;

        var list = document.createElement('ul');
        list.style.margin = '0';
        list.style.paddingLeft = '18px';
        list.style.fontSize = '13.5px';

        var details = [
          'Email: ' + email,
          'Username: ' + (usernameInput.value.trim() || 'Not provided'),
          'Role: ' + roleLabel,
          'Country: ' + countryLabel,
          'T-Shirt Size: ' + shirtLabel,
          'Preferences: ' + prefs.join(', '),
          'Testing Skills: ' + (selectedSkills.length ? selectedSkills.join(', ') : 'None'),
          'Avatar: ' + avatarFile
        ];
        if (bioInput.value.trim()) {
          details.push('Bio: ' + bioInput.value.trim());
        }

        details.forEach(function (line) {
          var li = document.createElement('li');
          li.textContent = line;
          list.appendChild(li);
        });

        section.appendChild(heading);
        section.appendChild(list);
        feedbackSlot.appendChild(section);
      });

      exportBtn.addEventListener('click', function () {
        var existing = document.getElementById('export-notice');
        if (!existing) {
          existing = document.createElement('p');
          existing.id = 'export-notice';
          existing.className = 'muted';
          existing.style.marginTop = '8px';
          feedbackSlot.appendChild(existing);
        }
        existing.textContent = 'Summary exported for ' + (fullNameInput.value.trim() || 'account') + '.';
      });
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'register',
    title: 'Practice Sandbox — Registration',
    body,
    script,
  });
}

// ---------------------------------------------------------------------------
// 6. GET /practice/delayed — Delayed / Dynamic Page
// ---------------------------------------------------------------------------
function renderDelayedPage(): string {
  const body = `
    <div class="page-header">
      <h1>Delayed &amp; Dynamic Elements</h1>
      <p class="page-subtitle">Practice web-first assertions, actionability auto-waiting, state/attribute/CSS checks, soft assertions, and negation.</p>
    </div>

    <section class="card" aria-labelledby="delayed-banner-heading">
      <h2 id="delayed-banner-heading">Auto-Appearing Delayed Banner</h2>
      <p class="section-desc">Injected into the DOM 600ms after page load — no manual sleeps needed with web-first assertions.</p>
      <div id="delayed-banner-slot"></div>
    </section>

    <div class="grid-2">
      <section class="card" aria-labelledby="notifications-heading">
        <h2 id="notifications-heading">Async Notifications List</h2>
        <p class="section-desc">Shows a progress indicator for 500ms, then renders 3 notification items.</p>
        <button type="button" class="btn-primary" id="load-notifications-btn">Load Notifications</button>
        <div id="notifications-slot"></div>
      </section>

      <section class="card" aria-labelledby="overlay-heading">
        <h2 id="overlay-heading">Spinner-Covered Button (Auto-Waiting)</h2>
        <p class="section-desc">Covered by a pointer-blocking loading overlay for the first 700ms after load.</p>
        <div class="overlay-container">
          <button type="button" class="btn-primary" id="confirm-action-btn">Confirm Action</button>
          <div class="spinner-overlay" id="spinner-overlay" role="progressbar" aria-label="Preparing action">Loading...</div>
        </div>
        <div id="confirm-result" data-testid="confirm-result" role="status" class="status-banner success" hidden></div>
      </section>
    </div>

    <section class="card" aria-labelledby="report-heading">
      <h2 id="report-heading">Delayed Report Reveal</h2>
      <p class="section-desc">Fetches a report after 650ms — use retrying assertions instead of <code>waitForTimeout()</code>.</p>
      <button type="button" id="fetch-report-btn">Fetch Report</button>
      <div id="report-slot"></div>
    </section>

    <section class="card" aria-labelledby="state-playground-heading">
      <h2 id="state-playground-heading">State, Attribute, Class &amp; CSS Assertions Playground</h2>
      <p class="section-desc">Inspect enabled, disabled, checked, editable, empty, focusable, attribute, class, value, and CSS states.</p>

      <div class="btn-row playground-row">
        <button type="button" class="btn-primary" id="save-changes-btn">Save Changes</button>
        <button type="button" class="btn-danger" id="delete-workspace-btn" disabled>Delete Workspace</button>
        <label class="option-label">
          <input type="checkbox" id="auto-save-checkbox" checked>
          <span>Auto-save enabled</span>
        </label>
      </div>

      <div class="grid-2">
        <div class="field">
          <label for="display-name">Display Name</label>
          <input id="display-name" type="text" value="QA Lead">
        </div>
        <div class="field">
          <label for="quick-search">Quick Search</label>
          <input id="quick-search" type="text" placeholder="Press focus">
        </div>
      </div>

      <div class="field">
        <label for="notes">Notes</label>
        <textarea id="notes" rows="2"></textarea>
      </div>

      <div class="toggle-demo">
        <button type="button" id="toggle-active" data-state="idle" class="status-pill">Toggle Active</button>
        <div class="field status-value-field">
          <label for="status-value">Status Value</label>
          <input id="status-value" type="text" aria-label="Status Value" value="idle" readonly>
        </div>
      </div>
    </section>

    <section class="card" aria-labelledby="health-heading">
      <h2 id="health-heading">System Health Panel</h2>
      <p class="section-desc">Verify multiple fields with <code>expect.soft()</code> and confirm the error banner stays hidden.</p>
      <dl class="health-grid">
        <div class="health-item">
          <dt>Environment</dt>
          <dd data-testid="health-env">Staging</dd>
        </div>
        <div class="health-item">
          <dt>Version</dt>
          <dd data-testid="health-version">2.4.0</dd>
        </div>
        <div class="health-item">
          <dt>Status</dt>
          <dd data-testid="health-status">Healthy</dd>
        </div>
      </dl>
      <div role="alert" data-testid="error-banner" class="alert-banner" hidden>System error</div>
    </section>
  `;

  const extraCss = `
    .overlay-container {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 160px;
      min-height: 40px;
    }
    .spinner-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.94);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      color: var(--ink-secondary);
      font-size: 13px;
      font-weight: 600;
      z-index: 10;
      pointer-events: auto;
      cursor: wait;
    }
    .notification-list {
      margin: 12px 0 0;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 14px;
    }
    .playground-row {
      margin-bottom: 16px;
    }
    .toggle-demo {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 14px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }
    .status-value-field {
      margin-bottom: 0;
      min-width: 180px;
    }
    button.status-pill {
      background-color: #e2e8f0;
      border-color: #cbd5e1;
      color: #0f172a;
      height: 38px;
      transition: none;
    }
    button.status-pill:hover:not(:disabled) {
      background-color: #cbd5e1;
    }
    button.status-pill.is-active {
      background-color: rgb(5, 150, 105);
      border-color: rgb(5, 150, 105);
      color: #ffffff;
    }
    button.status-pill.is-active:hover:not(:disabled) {
      background-color: rgb(5, 150, 105);
      border-color: rgb(5, 150, 105);
    }
    .health-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin: 0;
    }
    @media (max-width: 600px) {
      .health-grid {
        grid-template-columns: 1fr;
      }
    }
    .health-item {
      padding: 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--bg);
    }
    .health-item dt {
      font-size: 12px;
      font-weight: 600;
      color: var(--ink-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .health-item dd {
      margin: 4px 0 0;
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
    }
  `;

  const script = `
    (function () {
      // 1. Auto-appearing Delayed Banner (600ms)
      var bannerSlot = document.getElementById('delayed-banner-slot');
      setTimeout(function () {
        var banner = document.createElement('div');
        banner.setAttribute('role', 'status');
        banner.setAttribute('data-testid', 'delayed-banner');
        banner.className = 'status-banner success';
        banner.textContent = 'Data loaded successfully';
        bannerSlot.appendChild(banner);
      }, 600);

      // 2. Load Notifications (500ms)
      var loadNotifBtn = document.getElementById('load-notifications-btn');
      var notifSlot = document.getElementById('notifications-slot');
      var notifTimer = null;
      loadNotifBtn.addEventListener('click', function () {
        if (notifTimer) clearTimeout(notifTimer);
        notifSlot.innerHTML = '';
        var prog = document.createElement('div');
        prog.setAttribute('role', 'progressbar');
        prog.setAttribute('aria-label', 'Loading notifications');
        prog.className = 'progress-banner';
        prog.textContent = 'Loading notifications...';
        notifSlot.appendChild(prog);

        notifTimer = setTimeout(function () {
          notifSlot.innerHTML = '';
          var ul = document.createElement('ul');
          ul.setAttribute('aria-label', 'Notifications');
          ul.className = 'notification-list';
          ['Build #42 passed', 'Deploy ready', 'All checks green'].forEach(function (text) {
            var li = document.createElement('li');
            li.textContent = text;
            ul.appendChild(li);
          });
          notifSlot.appendChild(ul);
        }, 500);
      });

      // 3. Spinner-Covered Button (700ms)
      var spinnerOverlay = document.getElementById('spinner-overlay');
      var confirmBtn = document.getElementById('confirm-action-btn');
      var confirmResult = document.getElementById('confirm-result');
      setTimeout(function () {
        if (spinnerOverlay && spinnerOverlay.parentNode) {
          spinnerOverlay.parentNode.removeChild(spinnerOverlay);
        }
      }, 700);
      confirmBtn.addEventListener('click', function () {
        confirmResult.textContent = 'Action confirmed!';
        confirmResult.hidden = false;
      });

      // 4. Flaky Report Reveal (650ms)
      var fetchReportBtn = document.getElementById('fetch-report-btn');
      var reportSlot = document.getElementById('report-slot');
      var reportTimer = null;
      fetchReportBtn.addEventListener('click', function () {
        if (reportTimer) clearTimeout(reportTimer);
        reportSlot.innerHTML = '';
        var loading = document.createElement('div');
        loading.setAttribute('role', 'progressbar');
        loading.setAttribute('aria-label', 'Fetching report');
        loading.className = 'progress-banner';
        loading.textContent = 'Fetching report...';
        reportSlot.appendChild(loading);

        reportTimer = setTimeout(function () {
          reportSlot.innerHTML = '';
          var ready = document.createElement('div');
          ready.setAttribute('data-testid', 'report-status');
          ready.setAttribute('role', 'status');
          ready.className = 'status-banner success';
          ready.textContent = 'Report ready: 100% passed';
          reportSlot.appendChild(ready);
        }, 650);
      });

      // 5. Attribute / Class / CSS toggle
      var toggleBtn = document.getElementById('toggle-active');
      var statusValueInput = document.getElementById('status-value');
      toggleBtn.addEventListener('click', function () {
        var nextActive = toggleBtn.getAttribute('data-state') !== 'active';
        if (nextActive) {
          toggleBtn.setAttribute('data-state', 'active');
          toggleBtn.classList.add('is-active');
          statusValueInput.value = 'active';
        } else {
          toggleBtn.setAttribute('data-state', 'idle');
          toggleBtn.classList.remove('is-active');
          statusValueInput.value = 'idle';
        }
      });
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'delayed',
    title: 'Practice Sandbox — Delayed & Dynamic',
    body,
    extraCss,
    script,
  });
}

// ---------------------------------------------------------------------------
// 7. GET /practice/frames-popups (+ iframe, nested-frame, popup-window)
// ---------------------------------------------------------------------------
function renderFramesPopupsPage(): string {
  const body = `
    <div class="page-header">
      <h1>Frames, Popups &amp; Dialogs</h1>
      <p class="page-subtitle">Practice <code>frameLocator()</code>, nested iframes, popup tab handling, and native browser dialogs.</p>
    </div>

    <section class="card" aria-labelledby="iframe-section-heading">
      <h2 id="iframe-section-heading">Embedded Feedback Frame</h2>
      <p class="section-desc">Interact with the form inside the iframe (and inspect the nested frame below it).</p>
      <iframe
        title="Feedback Frame"
        src="/practice/frames-popups/iframe-content"
        class="sandbox-iframe"
        width="100%"
        height="310"
      ></iframe>
    </section>

    <div class="grid-2">
      <section class="card" aria-labelledby="popup-section-heading">
        <h2 id="popup-section-heading">New Tab / Popup Window</h2>
        <p class="section-desc">Opens a separate sandbox page in a new tab using <code>target="_blank"</code>.</p>
        <a href="/practice/frames-popups/popup-window" target="_blank" rel="noopener" class="btn-link btn-primary">Open Release Notes</a>
      </section>

      <section class="card" aria-labelledby="dialogs-section-heading">
        <h2 id="dialogs-section-heading">Native Browser Dialogs</h2>
        <p class="section-desc">Attach a <code>page.on('dialog', ...)</code> listener before clicking.</p>
        <div class="btn-row">
          <button type="button" id="btn-alert">Show Alert</button>
          <button type="button" id="btn-confirm" class="btn-danger">Delete Item</button>
          <button type="button" id="btn-prompt">Rename Project</button>
        </div>
        <div id="dialog-result" role="status" data-testid="dialog-result" class="status-banner">No dialog triggered yet.</div>
      </section>
    </div>
  `;

  const extraCss = `
    .sandbox-iframe {
      width: 100%;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
    }
  `;

  const script = `
    (function () {
      var resultEl = document.getElementById('dialog-result');

      document.getElementById('btn-alert').addEventListener('click', function () {
        window.alert('Session saved!');
        resultEl.textContent = 'Alert acknowledged';
      });

      document.getElementById('btn-confirm').addEventListener('click', function () {
        var confirmed = window.confirm('Are you sure you want to delete this item?');
        resultEl.textContent = confirmed ? 'Item deleted' : 'Deletion canceled';
      });

      document.getElementById('btn-prompt').addEventListener('click', function () {
        var value = window.prompt('Enter new project name:');
        resultEl.textContent = value !== null ? 'Renamed to: ' + value : 'Rename canceled';
      });
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'frames-popups',
    title: 'Practice Sandbox — Frames & Popups',
    body,
    extraCss,
    script,
  });
}

function renderIframeContentPage(): string {
  const body = `
    <h2 style="margin-top:0; font-size:16px;">Feedback Form (Inside Iframe)</h2>
    <form id="frame-form">
      <div class="field">
        <label for="frame-msg">Feedback Message</label>
        <input id="frame-msg" type="text" placeholder="Share a short note">
      </div>
      <button type="submit" class="btn-primary">Send Feedback</button>
    </form>
    <div id="frame-feedback-slot"></div>
    <div style="margin-top:16px;">
      <iframe
        title="Nested Info Frame"
        src="/practice/frames-popups/nested-frame"
        style="width:100%; height:72px; border:1px solid #cbd5e1; border-radius:7px;"
      ></iframe>
    </div>
  `;

  const script = `
    (function () {
      var form = document.getElementById('frame-form');
      var input = document.getElementById('frame-msg');
      var slot = document.getElementById('frame-feedback-slot');

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = input.value.trim();
        slot.innerHTML = '';
        var status = document.createElement('div');
        status.setAttribute('role', 'status');
        status.className = 'status-banner success';
        status.textContent = 'Feedback received: ' + msg;
        slot.appendChild(status);
      });
    })();
  `;

  return renderMinimalPage({
    title: 'Feedback Frame',
    body,
    script,
  });
}

function renderNestedFramePage(): string {
  return renderMinimalPage({
    title: 'Nested Info Frame',
    body: `<p data-testid="nested-frame-text" style="margin:0; font-size:13.5px; font-weight:600; color:#0f766e;">Nested frame loaded</p>`,
  });
}

function renderPopupWindowPage(): string {
  const body = `
    <div class="card" style="max-width:640px; margin:20px auto;">
      <h1 style="margin:0 0 8px; font-size:24px;">Release Notes v2.4</h1>
      <p class="section-desc">Opened in a new browser tab from the Frames &amp; Popups practice page.</p>
      <ul style="padding-left:20px; margin:0 0 16px;">
        <li>Hosted 9 deterministic, offline-safe practice pages.</li>
        <li>Added per-session resettable API state for cart, orders, and tasks.</li>
        <li>Improved semantic landmarks, roles, and accessible names across all forms.</li>
      </ul>
      <button type="button" onclick="window.close()">Close Window</button>
    </div>
  `;

  return renderMinimalPage({
    title: 'Release Notes',
    body,
  });
}

// ---------------------------------------------------------------------------
// 8. GET /practice/files — Download / Upload Page
// ---------------------------------------------------------------------------
function renderFilesPage(): string {
  const body = `
    <div class="page-header">
      <h1>File Downloads &amp; Uploads</h1>
      <p class="page-subtitle">Practice Playwright's <code>download</code> event, <code>setInputFiles()</code>, and the <code>filechooser</code> event.</p>
    </div>

    <div class="grid-2">
      <section class="card" aria-labelledby="downloads-heading">
        <h2 id="downloads-heading">Download Sample Files</h2>
        <p class="section-desc">Deterministic files served with <code>Content-Disposition: attachment</code>.</p>
        <div class="btn-row">
          <a href="/practice/api/download/sample-report.txt" download="sample-report.txt" class="btn-link btn-primary">Download Sample Report</a>
          <a href="/practice/api/download/products.csv" download="products.csv" class="btn-link">Download Products CSV</a>
        </div>
      </section>

      <section class="card" aria-labelledby="uploads-heading">
        <h2 id="uploads-heading">Upload a File</h2>
        <p class="section-desc">Select a file directly via the file input or trigger the file chooser button.</p>
        <div class="field">
          <label for="file-upload">Upload File</label>
          <input id="file-upload" type="file">
        </div>
        <div class="btn-row">
          <button type="button" id="choose-file-btn">Choose File via Dialog</button>
        </div>
        <div id="upload-feedback-slot"></div>
      </section>
    </div>
  `;

  const script = `
    (function () {
      var fileInput = document.getElementById('file-upload');
      var chooseBtn = document.getElementById('choose-file-btn');
      var slot = document.getElementById('upload-feedback-slot');

      chooseBtn.addEventListener('click', function () {
        fileInput.click();
      });

      fileInput.addEventListener('change', function () {
        slot.innerHTML = '';
        if (!fileInput.files || fileInput.files.length === 0) {
          return;
        }
        var file = fileInput.files[0];
        var status = document.createElement('div');
        status.setAttribute('role', 'status');
        status.setAttribute('data-testid', 'upload-result');
        status.className = 'status-banner success';
        status.textContent = 'Uploaded: ' + file.name + ' (' + file.size + ' bytes)';
        slot.appendChild(status);
      });
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'files',
    title: 'Practice Sandbox — Downloads & Uploads',
    body,
    script,
  });
}

// ---------------------------------------------------------------------------
// 9. GET /practice/api-list — API-Backed List Page
// ---------------------------------------------------------------------------
function renderApiListPage(): string {
  const body = `
    <div class="page-header">
      <h1>API-Backed Tasks</h1>
      <p class="page-subtitle">Loaded from <code>GET /practice/api/tasks</code> and mutated via REST calls. Fires a non-blocking analytics ping on load.</p>
    </div>

    <section class="card" aria-label="API task manager">
      <form id="api-task-form" class="api-task-form">
        <div class="field api-task-input">
          <label for="task-title">Task title</label>
          <input id="task-title" type="text" placeholder="Add a new API task">
        </div>
        <button type="submit" class="btn-primary api-btn">Add Task</button>
        <button type="button" id="refresh-tasks-btn" class="api-btn">Refresh</button>
      </form>

      <div id="api-tasks-feedback"></div>
      <p id="empty-tasks" data-testid="empty-tasks" class="muted" hidden>No tasks available.</p>
      <ul aria-label="API tasks" id="api-task-list" class="api-task-list"></ul>
    </section>
  `;

  const extraCss = `
    .api-task-form {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 10px;
      margin-bottom: 16px;
    }
    .api-task-input {
      flex: 1 1 240px;
      margin-bottom: 0;
    }
    .api-btn {
      height: 38px;
    }
    .api-task-list {
      list-style: none;
      padding: 0;
      margin: 12px 0 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .api-task-item {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg);
    }
    .api-task-title {
      flex: 1;
      font-size: 14.5px;
      color: var(--ink);
    }
    .api-task-item.is-completed .api-task-title {
      text-decoration: line-through;
      color: var(--ink-muted);
    }
  `;

  const script = `
    (function () {
      var form = document.getElementById('api-task-form');
      var titleInput = document.getElementById('task-title');
      var refreshBtn = document.getElementById('refresh-tasks-btn');
      var listEl = document.getElementById('api-task-list');
      var emptyTasksEl = document.getElementById('empty-tasks');
      var feedbackEl = document.getElementById('api-tasks-feedback');

      function showError(message) {
        feedbackEl.innerHTML = '';
        var alertDiv = document.createElement('div');
        alertDiv.setAttribute('role', 'alert');
        alertDiv.setAttribute('data-testid', 'tasks-error');
        alertDiv.className = 'alert-banner';
        alertDiv.textContent = message;
        feedbackEl.appendChild(alertDiv);
      }

      function clearFeedback() {
        feedbackEl.innerHTML = '';
      }

      function renderTasks(tasks) {
        listEl.innerHTML = '';
        if (!tasks || tasks.length === 0) {
          emptyTasksEl.hidden = false;
          return;
        }
        emptyTasksEl.hidden = true;

        tasks.forEach(function (task) {
          var li = document.createElement('li');
          li.className = 'api-task-item' + (task.completed ? ' is-completed' : '');
          li.setAttribute('data-task-id', task.id);

          var titleSpan = document.createElement('span');
          titleSpan.className = 'api-task-title';
          titleSpan.textContent = task.title;

          var stateBadge = document.createElement('span');
          stateBadge.className = 'badge';
          stateBadge.textContent = task.completed ? 'Completed' : 'Open';

          var toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'btn-sm';
          toggleBtn.setAttribute('aria-label', 'Toggle ' + task.title);
          toggleBtn.textContent = task.completed ? 'Mark Open' : 'Mark Done';
          toggleBtn.addEventListener('click', async function () {
            try {
              var res = await window.__sandboxFetch('/practice/api/tasks/' + encodeURIComponent(task.id), {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: !task.completed })
              });
              if (!res.ok) throw new Error('Update failed');
              await loadTasks();
            } catch (err) {
              showError('Failed to update task. Please try again.');
            }
          });

          var deleteBtn = document.createElement('button');
          deleteBtn.type = 'button';
          deleteBtn.className = 'btn-sm btn-danger';
          deleteBtn.setAttribute('aria-label', 'Delete ' + task.title);
          deleteBtn.textContent = 'Delete';
          deleteBtn.addEventListener('click', async function () {
            try {
              var res = await window.__sandboxFetch('/practice/api/tasks/' + encodeURIComponent(task.id), {
                method: 'DELETE'
              });
              if (!res.ok) throw new Error('Delete failed');
              await loadTasks();
            } catch (err) {
              showError('Failed to delete task. Please try again.');
            }
          });

          li.appendChild(titleSpan);
          li.appendChild(stateBadge);
          li.appendChild(toggleBtn);
          li.appendChild(deleteBtn);
          listEl.appendChild(li);
        });
      }

      async function loadTasks() {
        clearFeedback();
        try {
          var res = await window.__sandboxFetch('/practice/api/tasks');
          if (!res.ok) {
            throw new Error('HTTP ' + res.status);
          }
          var data = await res.json();
          var tasks = Array.isArray(data) ? data : (Array.isArray(data.tasks) ? data.tasks : []);
          renderTasks(tasks);
        } catch (err) {
          listEl.innerHTML = '';
          emptyTasksEl.hidden = true;
          showError('Failed to load tasks. Please try again.');
        }
      }

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var title = titleInput.value.trim();
        if (!title) {
          return;
        }
        try {
          var res = await window.__sandboxFetch('/practice/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: title })
          });
          if (!res.ok) {
            throw new Error('Create failed');
          }
          titleInput.value = '';
          await loadTasks();
        } catch (err) {
          showError('Failed to create task. Please try again.');
        }
      });

      refreshBtn.addEventListener('click', function () {
        loadTasks();
      });

      // Fire non-blocking analytics ping on load
      window.__sandboxFetch('/practice/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: 'api-list', event: 'page_view' })
      }).catch(function () {});

      loadTasks();
    })();
  `;

  return renderPracticeLayout({
    activeNavId: 'api-list',
    title: 'Practice Sandbox — API Tasks',
    body,
    extraCss,
    script,
  });
}

// ---------------------------------------------------------------------------
// Router factory (mounted at /practice)
// ---------------------------------------------------------------------------
export function createPracticePagesRouter(): Router {
  const router = express.Router();

  router.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  router.get('/', (_req, res) => {
    res.type('html').send(renderHomePage());
  });

  router.get('/login', (req, res) => {
    const user = resolveAuthenticatedUser(req);
    res.type('html').send(renderLoginPage(user?.username ?? null, user?.role ?? null));
  });

  router.get('/todo', (_req, res) => {
    res.type('html').send(renderTodoPage());
  });

  router.get('/shop', (req, res) => {
    const sessionId = getSessionIdFromRequest(req);
    res.type('html').send(renderShopPage(sessionId));
  });

  router.get('/register', (_req, res) => {
    res.type('html').send(renderRegisterPage());
  });

  router.get('/delayed', (_req, res) => {
    res.type('html').send(renderDelayedPage());
  });

  router.get('/frames-popups', (_req, res) => {
    res.type('html').send(renderFramesPopupsPage());
  });

  router.get('/frames-popups/iframe-content', (_req, res) => {
    res.type('html').send(renderIframeContentPage());
  });

  router.get('/frames-popups/nested-frame', (_req, res) => {
    res.type('html').send(renderNestedFramePage());
  });

  router.get('/frames-popups/popup-window', (_req, res) => {
    res.type('html').send(renderPopupWindowPage());
  });

  router.get('/files', (_req, res) => {
    res.type('html').send(renderFilesPage());
  });

  router.get('/api-list', (_req, res) => {
    res.type('html').send(renderApiListPage());
  });

  return router;
}
