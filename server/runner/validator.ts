import type { RunnerMode } from '../../shared/types';

export type CodeValidationResult =
  | { ok: true }
  | { ok: false; reason: string };

export type CliArgsValidationResult =
  | { ok: true; args: string[] }
  | { ok: false; reason: string };

const MAX_CODE_BYTES = 50 * 1024; // 50 KB
const MAX_CLI_ARGS_LENGTH = 200;
const MAX_PATTERN_LENGTH = 120;

const ALLOWED_IMPORTS = new Set(['@playwright/test']);
const ALLOWED_LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

const EXTERNAL_URL_MESSAGE =
  "External websites are blocked in this sandbox. Use relative URLs like '/practice/' or 'http://127.0.0.1:3001/practice/'.";

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'case',
  'throw',
  'in',
  'of',
  'typeof',
  'void',
  'delete',
  'await',
  'yield',
  'else',
  'do',
  'new',
  'instanceof',
]);

const REGEX_PRECEDING_PUNCTUATION = new Set([
  '(',
  '[',
  '{',
  ',',
  ';',
  ':',
  '=',
  '!',
  '?',
  '&',
  '|',
  '^',
  '~',
  '+',
  '-',
  '*',
  '%',
  '<',
  '>',
]);

export interface LexedCode {
  /** Original code with single-line and multi-line comments replaced by spaces (preserving newlines). */
  codeWithoutComments: string;
  /** Code with comments AND string/template/regex contents masked so syntax scans don't hit string text. */
  codeMasked: string;
  /** Extracted literal string/template values (with ${...} replaced by a placeholder). */
  stringLiterals: string[];
}

/**
 * Lightweight JS/TS lexer that separates comments, strings, template literals, and regex literals.
 * Preserves newlines so line offsets remain intuitive and avoids mangling URLs like 'http://...'.
 */
export function lexJsCode(code: string): LexedCode {
  const noComments: string[] = [];
  const masked: string[] = [];
  const stringLiterals: string[] = [];

  let i = 0;
  const len = code.length;
  let lastSignificantToken = '';
  let lastSignificantChar = '';

  const templateBraceDepthStack: number[] = [];

  const canStartRegex = (): boolean => {
    if (!lastSignificantChar) return true;
    if (REGEX_PRECEDING_PUNCTUATION.has(lastSignificantChar)) return true;
    if (REGEX_PRECEDING_KEYWORDS.has(lastSignificantToken)) return true;
    return false;
  };

  const readTemplateChunk = (startIdx: number): number => {
    let idx = startIdx;
    let literalBuf = '';
    while (idx < len) {
      const ch = code[idx];
      if (ch === '\\' && idx + 1 < len) {
        noComments.push(ch, code[idx + 1]);
        masked.push(' ', ' ');
        literalBuf += ch + code[idx + 1];
        idx += 2;
        continue;
      }
      if (ch === '`') {
        noComments.push('`');
        masked.push('`');
        stringLiterals.push(literalBuf);
        lastSignificantChar = '`';
        lastSignificantToken = '';
        return idx + 1;
      }
      if (ch === '$' && code[idx + 1] === '{') {
        noComments.push('$', '{');
        masked.push('$', '{');
        literalBuf += 'TEMPLATE_EXPR_PLACEHOLDER';
        stringLiterals.push(literalBuf);
        literalBuf = '';
        templateBraceDepthStack.push(0);
        lastSignificantChar = '{';
        lastSignificantToken = '';
        return idx + 2;
      }
      noComments.push(ch);
      masked.push(ch === '\n' ? '\n' : ' ');
      literalBuf += ch;
      idx++;
    }
    stringLiterals.push(literalBuf);
    return idx;
  };

  while (i < len) {
    const ch = code[i];
    const next = i + 1 < len ? code[i + 1] : '';

    // Single-line comment
    if (ch === '/' && next === '/') {
      noComments.push(' ', ' ');
      masked.push(' ', ' ');
      i += 2;
      while (i < len && code[i] !== '\n') {
        noComments.push(' ');
        masked.push(' ');
        i++;
      }
      continue;
    }

    // Multi-line comment
    if (ch === '/' && next === '*') {
      noComments.push(' ', ' ');
      masked.push(' ', ' ');
      i += 2;
      while (i < len) {
        if (code[i] === '*' && code[i + 1] === '/') {
          noComments.push(' ', ' ');
          masked.push(' ', ' ');
          i += 2;
          break;
        }
        const c = code[i] === '\n' ? '\n' : ' ';
        noComments.push(c);
        masked.push(c);
        i++;
      }
      continue;
    }

    // Single or double quoted string
    if (ch === "'" || ch === '"') {
      const quote = ch;
      noComments.push(quote);
      masked.push(quote);
      i++;
      let literalBuf = '';
      while (i < len) {
        const c = code[i];
        if (c === '\\' && i + 1 < len) {
          noComments.push(c, code[i + 1]);
          masked.push(' ', ' ');
          literalBuf += c + code[i + 1];
          i += 2;
          continue;
        }
        if (c === quote) {
          noComments.push(quote);
          masked.push(quote);
          i++;
          break;
        }
        noComments.push(c);
        masked.push(c === '\n' ? '\n' : ' ');
        literalBuf += c;
        i++;
      }
      stringLiterals.push(literalBuf);
      lastSignificantChar = quote;
      lastSignificantToken = '';
      continue;
    }

    // Template literal start
    if (ch === '`') {
      noComments.push('`');
      masked.push('`');
      i = readTemplateChunk(i + 1);
      continue;
    }

    // Track braces inside template literal expressions ${ ... }
    if (templateBraceDepthStack.length > 0) {
      if (ch === '{') {
        templateBraceDepthStack[templateBraceDepthStack.length - 1]++;
      } else if (ch === '}') {
        const top = templateBraceDepthStack[templateBraceDepthStack.length - 1];
        if (top === 0) {
          templateBraceDepthStack.pop();
          noComments.push('}');
          masked.push('}');
          i = readTemplateChunk(i + 1);
          continue;
        } else {
          templateBraceDepthStack[templateBraceDepthStack.length - 1]--;
        }
      }
    }

    // Regex literal
    if (ch === '/' && canStartRegex()) {
      noComments.push('/');
      masked.push('/');
      i++;
      let inCharClass = false;
      while (i < len) {
        const c = code[i];
        if (c === '\\' && i + 1 < len) {
          noComments.push(c, code[i + 1]);
          masked.push(' ', ' ');
          i += 2;
          continue;
        }
        if (c === '\n') {
          // Malformed / unclosed regex, break out cleanly
          noComments.push('\n');
          masked.push('\n');
          i++;
          break;
        }
        if (c === '[') inCharClass = true;
        else if (c === ']') inCharClass = false;
        else if (c === '/' && !inCharClass) {
          noComments.push('/');
          masked.push('/');
          i++;
          while (i < len && /[a-zA-Z]/.test(code[i])) {
            noComments.push(code[i]);
            masked.push(code[i]);
            i++;
          }
          break;
        }
        noComments.push(c);
        masked.push(' ');
        i++;
      }
      lastSignificantChar = '/';
      lastSignificantToken = '';
      continue;
    }

    // Identifier / keyword tracking for regex disambiguation
    if (/[a-zA-Z_$]/.test(ch)) {
      let ident = ch;
      noComments.push(ch);
      masked.push(ch);
      i++;
      while (i < len && /[a-zA-Z0-9_$]/.test(code[i])) {
        ident += code[i];
        noComments.push(code[i]);
        masked.push(code[i]);
        i++;
      }
      lastSignificantToken = ident;
      lastSignificantChar = ident[ident.length - 1];
      continue;
    }

    noComments.push(ch);
    masked.push(ch);
    if (!/\s/.test(ch)) {
      lastSignificantChar = ch;
      lastSignificantToken = '';
    }
    i++;
  }

  return {
    codeWithoutComments: noComments.join(''),
    codeMasked: masked.join(''),
    stringLiterals,
  };
}

/**
 * Strips single-line and multi-line JS/TS comments while preserving strings, template literals, and regexes.
 */
export function stripJsComments(code: string): string {
  return lexJsCode(code).codeWithoutComments;
}

const DANGEROUS_PATTERNS: Array<{ pattern: RegExp; reason: string; scanOn: 'masked' | 'noComments' }> = [
  {
    pattern: /\brequire\s*(?:\(|\.)/,
    reason: "Using require() is blocked in this sandbox. Use static import from '@playwright/test'.",
    scanOn: 'masked',
  },
  {
    pattern: /\bimport\s*\(/,
    reason: "Dynamic import() is blocked in this sandbox. Use static import from '@playwright/test'.",
    scanOn: 'masked',
  },
  {
    pattern: /(?:^|[^.\w$])eval\s*\(|\(\s*0\s*,\s*eval\s*\)/,
    reason: 'eval() is blocked in this sandbox for security reasons.',
    scanOn: 'masked',
  },
  {
    pattern: /\bnew\s+Function\b|(?:^|[^.\w$])Function\s*\(/,
    reason: 'Dynamic Function construction is blocked in this sandbox.',
    scanOn: 'masked',
  },
  {
    pattern: /\.\s*constructor\s*\(/,
    reason: 'Indirect constructor invocation is blocked in this sandbox.',
    scanOn: 'masked',
  },
  {
    pattern: /\bprocess\s*\.\s*(?:env|exit|kill|binding|dlopen|getBuiltinModule|mainModule|cwd|chdir|setuid|setgid|umask)\b|\bprocess\s*\[/,
    reason: 'Accessing Node process APIs (such as process.env, process.exit, or process.kill) is blocked in this sandbox.',
    scanOn: 'masked',
  },
  {
    pattern: /\b(?:globalThis|global)\s*\.\s*process\b|\b(?:globalThis|global)\s*\[\s*['"]process['"]\s*\]/,
    reason: 'Accessing globalThis.process is blocked in this sandbox.',
    scanOn: 'noComments',
  },
  {
    pattern: /\b(?:execSync|spawnSync|execFileSync|execFile|createRequire)\b/,
    reason: 'Spawning system processes or Node loaders is blocked in this sandbox.',
    scanOn: 'masked',
  },
  {
    pattern: /\bnode:(?:child_process|fs|os|net|tls|dgram|http|https|worker_threads|vm|cluster|module|process|inspector|v8)\b/,
    reason: "Node built-in modules are blocked in this sandbox. Only '@playwright/test' may be imported.",
    scanOn: 'noComments',
  },
  {
    pattern: /\b(?:child_process|worker_threads)\b/,
    reason: 'Node child_process and worker_threads APIs are blocked in this sandbox.',
    scanOn: 'masked',
  },
];

const DANGEROUS_NODE_MODULES = new Set([
  'child_process',
  'node:child_process',
  'fs',
  'fs/promises',
  'node:fs',
  'node:fs/promises',
  'os',
  'node:os',
  'net',
  'node:net',
  'tls',
  'node:tls',
  'dgram',
  'node:dgram',
  'http',
  'node:http',
  'https',
  'node:https',
  'worker_threads',
  'node:worker_threads',
  'vm',
  'node:vm',
  'cluster',
  'node:cluster',
]);

function checkStaticImports(codeWithoutComments: string): CodeValidationResult {
  // Match `import ... from '...'` and `export ... from '...'` without crossing statement/expression boundaries
  const fromImportRegex =
    /(?:^|[;\n])\s*(?:import|export)\s+(?:type\s+)?(?:[^;='"`()]*?)\s+from\s+(['"])([^'"\n]+)\1/g;

  for (const match of codeWithoutComments.matchAll(fromImportRegex)) {
    const specifier = match[2].trim();
    if (!ALLOWED_IMPORTS.has(specifier)) {
      if (DANGEROUS_NODE_MODULES.has(specifier)) {
        return {
          ok: false,
          reason: `Importing Node module "${specifier}" is blocked in this sandbox. Only '@playwright/test' is allowed.`,
        };
      }
      return {
        ok: false,
        reason: `Importing "${specifier}" is not allowed in this sandbox. Only static imports from '@playwright/test' are permitted.`,
      };
    }
  }

  // Match bare side-effect imports: `import '...'`
  const sideEffectImportRegex = /(?:^|[;\n])\s*import\s+(['"])([^'"\n]+)\1/g;
  for (const match of codeWithoutComments.matchAll(sideEffectImportRegex)) {
    const specifier = match[2].trim();
    if (!ALLOWED_IMPORTS.has(specifier)) {
      return {
        ok: false,
        reason: `Importing "${specifier}" is not allowed in this sandbox. Only static imports from '@playwright/test' are permitted.`,
      };
    }
  }

  return { ok: true };
}

function checkExternalUrls(stringLiterals: string[]): CodeValidationResult {
  const urlPattern = /https?:\/\/[^\s'"`<>)\]}]+/gi;

  for (const literal of stringLiterals) {
    // Also check if literal starts/contains http(s):// immediately followed by nothing or invalid host
    for (const match of literal.matchAll(urlPattern)) {
      const candidate = match[0];
      try {
        const parsed = new URL(candidate);
        if (!ALLOWED_LOCAL_HOSTS.has(parsed.hostname.toLowerCase())) {
          return { ok: false, reason: EXTERNAL_URL_MESSAGE };
        }
      } catch {
        return { ok: false, reason: EXTERNAL_URL_MESSAGE };
      }
    }

    // Catch incomplete dynamic host like `https://` at end of template prefix before `${...}`
    if (/https?:\/\/\s*$/i.test(literal)) {
      return { ok: false, reason: EXTERNAL_URL_MESSAGE };
    }
  }

  return { ok: true };
}

export function validateLearnerCode(code: string, runnerMode: RunnerMode): CodeValidationResult {
  if (typeof code !== 'string' || code.trim().length === 0) {
    return { ok: false, reason: 'Please write some code in the editor before clicking Run.' };
  }

  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
    return {
      ok: false,
      reason: 'Code exceeds the 50 KB sandbox limit. Please keep your solution concise.',
    };
  }

  const lexed = lexJsCode(code);

  // 1. Validate static imports (only '@playwright/test' allowed)
  const importCheck = checkStaticImports(lexed.codeWithoutComments);
  if (!importCheck.ok) {
    return importCheck;
  }

  // 2. Check dangerous APIs / built-ins
  for (const rule of DANGEROUS_PATTERNS) {
    const target = rule.scanOn === 'masked' ? lexed.codeMasked : lexed.codeWithoutComments;
    if (rule.pattern.test(target)) {
      return { ok: false, reason: rule.reason };
    }
  }

  // 3. In config mode, disallow shell-executing or file-loading config hooks
  if (runnerMode === 'config') {
    if (/\b(?:webServer|globalSetup|globalTeardown)\s*:/.test(lexed.codeMasked)) {
      return {
        ok: false,
        reason:
          'webServer, globalSetup, and globalTeardown are disabled in this sandbox because they execute external commands or scripts.',
      };
    }
  }

  // 4. Block external URLs in string/template literals
  const urlCheck = checkExternalUrls(lexed.stringLiterals);
  if (!urlCheck.ok) {
    return urlCheck;
  }

  return { ok: true };
}

/**
 * Safely tokenizes and validates Playwright CLI filter arguments for `spec-with-grep` mode.
 * Only `-g`, `--grep`, and `--grep-invert` with title patterns are permitted.
 */
export function validateCliArgs(cliArgs: string): CliArgsValidationResult {
  if (typeof cliArgs !== 'string') {
    return { ok: false, reason: 'CLI arguments must be a text string.' };
  }

  const trimmed = cliArgs.trim();
  if (trimmed.length === 0) {
    return { ok: true, args: [] };
  }

  if (trimmed.length > MAX_CLI_ARGS_LENGTH) {
    return {
      ok: false,
      reason: `CLI arguments are too long (max ${MAX_CLI_ARGS_LENGTH} characters).`,
    };
  }

  // Reject shell metacharacters and control characters immediately
  if (/[;|&`$><\r\n\0]/.test(trimmed)) {
    return {
      ok: false,
      reason:
        'Shell metacharacters (;, |, &, `, $, >, <, newlines) are not allowed in CLI arguments. Use only -g, --grep, or --grep-invert with a test title.',
    };
  }

  // Tokenize respecting single and double quotes without invoking any shell
  const tokens: string[] = [];
  let i = 0;
  while (i < trimmed.length) {
    while (i < trimmed.length && /\s/.test(trimmed[i])) {
      i++;
    }
    if (i >= trimmed.length) break;

    let current = '';
    let hasToken = false;

    while (i < trimmed.length && !/\s/.test(trimmed[i])) {
      const ch = trimmed[i];
      if (ch === "'" || ch === '"') {
        const quote = ch;
        hasToken = true;
        i++;
        let closed = false;
        while (i < trimmed.length) {
          const inner = trimmed[i];
          if (quote === '"' && inner === '\\' && i + 1 < trimmed.length) {
            current += trimmed[i + 1];
            i += 2;
            continue;
          }
          if (inner === quote) {
            closed = true;
            i++;
            break;
          }
          current += inner;
          i++;
        }
        if (!closed) {
          return {
            ok: false,
            reason: `Unclosed ${quote === '"' ? 'double' : 'single'} quote in CLI arguments.`,
          };
        }
      } else {
        hasToken = true;
        current += ch;
        i++;
      }
    }

    if (hasToken) {
      tokens.push(current);
    }
  }

  const allowedFlags = new Set(['-g', '--grep', '--grep-invert']);
  const validatedArgs: string[] = [];

  for (let idx = 0; idx < tokens.length; idx++) {
    const token = tokens[idx];

    if (allowedFlags.has(token)) {
      const next = tokens[idx + 1];
      if (next === undefined || next.trim().length === 0) {
        return {
          ok: false,
          reason: `Flag "${token}" requires a title pattern after it (for example: -g "my test").`,
        };
      }
      if (next.startsWith('--')) {
        return {
          ok: false,
          reason: `Expected a title pattern after "${token}", not another flag ("${next}").`,
        };
      }
      const patternCheck = validateGrepPattern(next);
      if (!patternCheck.ok) {
        return patternCheck;
      }
      validatedArgs.push(token, next);
      idx++;
      continue;
    }

    if (token.startsWith('--grep=') || token.startsWith('--grep-invert=')) {
      const eqIdx = token.indexOf('=');
      const flag = token.slice(0, eqIdx);
      const pattern = token.slice(eqIdx + 1);
      if (pattern.trim().length === 0) {
        return {
          ok: false,
          reason: `Flag "${flag}=" requires a non-empty title pattern.`,
        };
      }
      const patternCheck = validateGrepPattern(pattern);
      if (!patternCheck.ok) {
        return patternCheck;
      }
      validatedArgs.push(flag, pattern);
      continue;
    }

    if (token.startsWith('-')) {
      return {
        ok: false,
        reason: `Flag "${token}" is not allowed in this sandbox. Only -g, --grep, and --grep-invert are supported.`,
      };
    }

    return {
      ok: false,
      reason: `Unexpected argument "${token}". Pass a title filter using -g "test name" or --grep "test name" (no need to include "npx playwright test").`,
    };
  }

  return { ok: true, args: validatedArgs };
}

function validateGrepPattern(pattern: string): { ok: true } | { ok: false; reason: string } {
  if (pattern.length > MAX_PATTERN_LENGTH) {
    return {
      ok: false,
      reason: `Filter pattern is too long (max ${MAX_PATTERN_LENGTH} characters).`,
    };
  }
  try {
    new RegExp(pattern);
  } catch {
    return {
      ok: false,
      reason: `Filter pattern "${pattern}" is not a valid regular expression. Check for unclosed parentheses or brackets.`,
    };
  }
  return { ok: true };
}
