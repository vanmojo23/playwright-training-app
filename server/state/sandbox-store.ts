import type { Request } from 'express';

export interface SandboxProduct {
  id: string;
  name: string;
  price: number;
  category: 'Hardware' | 'Accessories' | 'Books' | 'Audio';
  description: string;
}

export interface SandboxCartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface SandboxOrder {
  id: string;
  items: SandboxCartItem[];
  total: number;
  createdAt: string;
}

export interface SandboxTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface SandboxUser {
  username: string;
  password: string;
  role: 'qa' | 'admin';
}

export interface SandboxState {
  sessionId: string;
  products: SandboxProduct[];
  cart: SandboxCartItem[];
  orders: SandboxOrder[];
  tasks: SandboxTask[];
  nextTaskId: number;
  nextOrderId: number;
  updatedAt: number;
}

export const DEFAULT_SESSION_ID = 'preview';
const MAX_SESSION_ID_LENGTH = 128;
const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour for non-preview ephemeral sessions

export const SANDBOX_USERS: readonly SandboxUser[] = [
  { username: 'qa.engineer', password: 'playwright123', role: 'qa' },
  { username: 'admin', password: 'admin123', role: 'admin' },
];

export const DEFAULT_PRODUCTS: readonly SandboxProduct[] = [
  {
    id: 'prod-keyboard',
    name: 'Mechanical Keyboard',
    price: 120,
    category: 'Hardware',
    description: 'Tactile hot-swappable mechanical keyboard built for fast test authoring.',
  },
  {
    id: 'prod-mouse',
    name: 'Ergonomic Mouse',
    price: 65,
    category: 'Hardware',
    description: 'Contoured precision wireless mouse for comfortable QA sessions.',
  },
  {
    id: 'prod-hub',
    name: 'USB-C Hub',
    price: 45,
    category: 'Accessories',
    description: 'Compact 7-in-1 aluminum hub with HDMI, Ethernet, and power delivery.',
  },
  {
    id: 'prod-handbook',
    name: 'Playwright Handbook',
    price: 35,
    category: 'Books',
    description: 'Field guide to resilient locators, auto-waiting assertions, and fixtures.',
  },
  {
    id: 'prod-headset',
    name: 'Noise-Canceling Headset',
    price: 180,
    category: 'Audio',
    description: 'Studio-grade wireless headset with active noise cancellation.',
  },
];

export const DEFAULT_TASKS: readonly SandboxTask[] = [
  { id: 'task-1', title: 'Verify login flow', completed: false },
  { id: 'task-2', title: 'Audit shop cart math', completed: false },
  { id: 'task-3', title: 'Add API smoke test', completed: false },
];

const sessions = new Map<string, SandboxState>();

function normalizeSessionId(raw: unknown): string {
  if (typeof raw !== 'string') {
    return DEFAULT_SESSION_ID;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return DEFAULT_SESSION_ID;
  }
  return trimmed.slice(0, MAX_SESSION_ID_LENGTH);
}

function createFreshState(sessionId: string): SandboxState {
  return {
    sessionId,
    products: DEFAULT_PRODUCTS.map((product) => ({ ...product })),
    cart: [],
    orders: [],
    tasks: DEFAULT_TASKS.map((task) => ({ ...task })),
    nextTaskId: DEFAULT_TASKS.length + 1,
    nextOrderId: 1,
    updatedAt: Date.now(),
  };
}

function pruneExpiredSessions(): void {
  if (sessions.size < 64) {
    return;
  }
  const now = Date.now();
  for (const [id, state] of sessions.entries()) {
    if (id !== DEFAULT_SESSION_ID && now - state.updatedAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}

export function getSessionIdFromRequest(req: Request): string {
  const headerValue = req.header('x-sandbox-session');
  if (typeof headerValue === 'string' && headerValue.trim().length > 0) {
    return normalizeSessionId(headerValue);
  }
  const queryValue = req.query.session;
  if (typeof queryValue === 'string' && queryValue.trim().length > 0) {
    return normalizeSessionId(queryValue);
  }
  if (Array.isArray(queryValue) && typeof queryValue[0] === 'string' && queryValue[0].trim().length > 0) {
    return normalizeSessionId(queryValue[0]);
  }
  return DEFAULT_SESSION_ID;
}

export function getSandboxSession(sessionId: string): SandboxState {
  const id = normalizeSessionId(sessionId);
  const existing = sessions.get(id);
  if (existing) {
    existing.updatedAt = Date.now();
    return existing;
  }
  pruneExpiredSessions();
  const created = createFreshState(id);
  sessions.set(id, created);
  return created;
}

export function resetSandboxSession(sessionId: string): SandboxState {
  const id = normalizeSessionId(sessionId);
  pruneExpiredSessions();
  const fresh = createFreshState(id);
  sessions.set(id, fresh);
  return fresh;
}

export function deleteSandboxSession(sessionId: string): void {
  const id = normalizeSessionId(sessionId);
  sessions.delete(id);
}

export function calculateCartSummary(cart: SandboxCartItem[]): {
  items: SandboxCartItem[];
  count: number;
  total: number;
} {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const rawTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = Number(rawTotal.toFixed(2));
  return {
    items: cart.map((item) => ({ ...item })),
    count,
    total,
  };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
