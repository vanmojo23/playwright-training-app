export interface PracticeNavItem {
  id: string;
  label: string;
  href: string;
}

export const PRACTICE_NAV_ITEMS: readonly PracticeNavItem[] = [
  { id: 'home', label: 'Home', href: '/practice/' },
  { id: 'login', label: 'Login', href: '/practice/login' },
  { id: 'todo', label: 'To-Do List', href: '/practice/todo' },
  { id: 'shop', label: 'Shop', href: '/practice/shop' },
  { id: 'register', label: 'Registration', href: '/practice/register' },
  { id: 'delayed', label: 'Delayed Elements', href: '/practice/delayed' },
  { id: 'frames-popups', label: 'Frames & Popups', href: '/practice/frames-popups' },
  { id: 'files', label: 'Downloads & Uploads', href: '/practice/files' },
  { id: 'api-list', label: 'API List', href: '/practice/api-list' },
];

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function svgDataUri(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup.trim())}`;
}

const FAVICON_URI = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill="#0d9488"/>
    <path d="M9 11l6 5-6 5V11zm8 0l6 5-6 5V11z" fill="#ffffff"/>
  </svg>`,
);

const BASE_STYLES = `
:root {
  --bg: #f8faf9;
  --surface: #ffffff;
  --surface-muted: #f1f5f9;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --ink: #0f172a;
  --ink-secondary: #334155;
  --ink-muted: #64748b;
  --accent: #0d9488;
  --accent-hover: #0f766e;
  --accent-soft: #f0fdfa;
  --emerald: #059669;
  --emerald-soft: #ecfdf5;
  --danger: #dc2626;
  --danger-soft: #fef2f2;
  --amber: #d97706;
  --amber-soft: #fffbeb;
  --radius: 10px;
  --radius-sm: 7px;
  --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --font-mono: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
}

*, *::before, *::after {
  box-sizing: border-box;
}

[hidden] {
  display: none !important;
}

html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}

a {
  color: var(--accent-hover);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.sandbox-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.sandbox-header-inner {
  max-width: 1060px;
  margin: 0 auto;
  padding: 10px 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
}

.sandbox-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 14px;
  color: var(--ink);
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.sandbox-brand-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--accent);
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
}

.sandbox-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
}

.sandbox-nav a {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-secondary);
  text-decoration: none;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.sandbox-nav a:hover {
  background: var(--surface-muted);
  color: var(--ink);
  text-decoration: none;
}

.sandbox-nav a[aria-current="page"] {
  background: var(--accent-soft);
  color: var(--accent-hover);
  font-weight: 600;
}

.sandbox-main {
  max-width: 1060px;
  margin: 0 auto;
  padding: 24px 20px 48px;
}

.page-header {
  margin-bottom: 22px;
}

.page-header h1 {
  margin: 0 0 6px;
  font-size: 26px;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--ink);
}

.page-subtitle {
  margin: 0;
  color: var(--ink-muted);
  font-size: 14px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  margin-bottom: 18px;
}

.card h2 {
  margin: 0 0 10px;
  font-size: 17px;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--ink);
}

.card h3 {
  margin: 0 0 6px;
  font-size: 15px;
  line-height: 1.35;
  color: var(--ink);
}

.section-desc {
  margin: 0 0 14px;
  color: var(--ink-muted);
  font-size: 13.5px;
}

.btn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

button, .btn-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--ink);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  text-decoration: none;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}

button:hover:not(:disabled), .btn-link:hover {
  background: var(--surface-muted);
  border-color: #94a3b8;
  text-decoration: none;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.btn-primary, .btn-link.btn-primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #ffffff;
}

button.btn-primary:hover:not(:disabled), .btn-link.btn-primary:hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
}

button.btn-danger {
  background: var(--danger-soft);
  border-color: #fecaca;
  color: var(--danger);
}

button.btn-danger:hover:not(:disabled) {
  background: #fee2e2;
  border-color: #fca5a5;
}

button.btn-sm {
  padding: 5px 10px;
  font-size: 12.5px;
}

button[aria-pressed="true"] {
  background: var(--accent);
  border-color: var(--accent);
  color: #ffffff;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 14px;
}

.field label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-secondary);
}

input[type="text"],
input[type="email"],
input[type="password"],
input[type="search"],
textarea,
select {
  width: 100%;
  padding: 8px 11px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--ink);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.4;
}

input[readonly] {
  background: var(--surface-muted);
  color: var(--ink-muted);
  cursor: default;
}

input[type="file"] {
  font-size: 13.5px;
  color: var(--ink-secondary);
}

fieldset {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  margin: 0 0 14px;
}

legend {
  padding: 0 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-secondary);
}

.option-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.option-list.inline {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16px;
}

.option-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--ink);
  cursor: pointer;
}

.status-banner {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid #99f6e4;
  background: var(--accent-soft);
  color: #115e59;
  font-size: 13.5px;
  font-weight: 500;
}

.status-banner.success {
  border-color: #a7f3d0;
  background: var(--emerald-soft);
  color: #065f46;
}

.alert-banner {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid #fecaca;
  background: var(--danger-soft);
  color: #991b1b;
  font-size: 13.5px;
  font-weight: 500;
}

.progress-banner {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid #fde68a;
  background: var(--amber-soft);
  color: #92400e;
  font-size: 13.5px;
  font-weight: 500;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  color: var(--ink-secondary);
  font-size: 12px;
  font-weight: 600;
  font-family: var(--font-mono);
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 760px) {
  .grid-2, .grid-3 {
    grid-template-columns: 1fr;
  }
}

.muted {
  color: var(--ink-muted);
  font-size: 13px;
}

code {
  font-family: var(--font-mono);
  font-size: 12.5px;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface-muted);
  color: var(--ink);
}
`;

export interface PracticeLayoutOptions {
  activeNavId: string;
  title: string;
  body: string;
  extraCss?: string;
  script?: string;
}

export function renderPracticeLayout(options: PracticeLayoutOptions): string {
  const navHtml = PRACTICE_NAV_ITEMS.map((item) => {
    const isCurrent = item.id === options.activeNavId;
    const ariaCurrent = isCurrent ? ' aria-current="page"' : '';
    return `<a href="${item.href}"${ariaCurrent}>${escapeHtml(item.label)}</a>`;
  }).join('\n          ');

  const scriptBlock = options.script
    ? `<script>\n${options.script}\n</script>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(options.title)}</title>
  <link rel="icon" href="${FAVICON_URI}">
  <style>
${BASE_STYLES}
${options.extraCss ?? ''}
  </style>
</head>
<body>
  <header class="sandbox-header">
    <div class="sandbox-header-inner">
      <span class="sandbox-brand">
        <span class="sandbox-brand-badge" aria-hidden="true">PW</span>
        <span>Practice Sandbox</span>
      </span>
      <nav aria-label="Sandbox navigation" class="sandbox-nav">
        ${navHtml}
      </nav>
    </div>
  </header>
  <main class="sandbox-main">
${options.body}
  </main>
  <script>
    window.__sandboxFetch = function sandboxFetch(url, options) {
      var params = new URLSearchParams(window.location.search);
      var session = params.get('session');
      var opts = Object.assign({}, options || {});
      if (session) {
        opts.headers = Object.assign({}, opts.headers || {}, { 'x-sandbox-session': session });
      }
      return fetch(url, opts);
    };
  </script>
  ${scriptBlock}
</body>
</html>`;
}

export function renderMinimalPage(options: {
  title: string;
  body: string;
  extraCss?: string;
  script?: string;
}): string {
  const scriptBlock = options.script
    ? `<script>\n${options.script}\n</script>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(options.title)}</title>
  <link rel="icon" href="${FAVICON_URI}">
  <style>
${BASE_STYLES}
body {
  padding: 16px;
  background: var(--surface);
}
${options.extraCss ?? ''}
  </style>
</head>
<body>
${options.body}
${scriptBlock}
</body>
</html>`;
}
