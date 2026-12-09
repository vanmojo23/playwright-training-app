import express, { type Request, type Router } from 'express';
import {
  DEFAULT_PRODUCTS,
  SANDBOX_USERS,
  calculateCartSummary,
  getSandboxSession,
  getSessionIdFromRequest,
  resetSandboxSession,
  type SandboxCartItem,
  type SandboxOrder,
  type SandboxTask,
  type SandboxUser,
} from '../state/sandbox-store.ts';

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) {
    return result;
  }
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) {
      continue;
    }
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) {
      continue;
    }
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function resolveAuthenticatedUser(req: Request): SandboxUser | null {
  const cookies = parseCookieHeader(req.headers.cookie);
  if (cookies.pw_auth) {
    const byCookie = SANDBOX_USERS.find((user) => user.username === cookies.pw_auth);
    if (byCookie) {
      return byCookie;
    }
  }

  const authHeader = req.header('authorization');
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match) {
      const token = match[1].trim();
      const byDirectUsername = SANDBOX_USERS.find(
        (user) =>
          token === user.username ||
          token === `token-${user.username}` ||
          token === `demo-${user.role}-token`,
      );
      if (byDirectUsername) {
        return byDirectUsername;
      }
      const colonIdx = token.indexOf(':');
      if (colonIdx > 0) {
        const username = token.slice(0, colonIdx);
        const password = token.slice(colonIdx + 1);
        const byCreds = SANDBOX_USERS.find(
          (user) => user.username === username && user.password === password,
        );
        if (byCreds) {
          return byCreds;
        }
      }
    }
  }

  return null;
}

const SAMPLE_REPORT_TEXT = [
  'Playwright Practice Sandbox — Test Execution Report',
  'Version: 2.4.0-sandbox',
  'Environment: Staging',
  'Status: PASSED',
  'Total Checks: 9',
  'Passed: 9',
  'Failed: 0',
  '',
].join('\n');

function buildProductsCsv(): string {
  const header = 'id,name,category,price';
  const rows = DEFAULT_PRODUCTS.map(
    (product) =>
      `${product.id},"${product.name.replace(/"/g, '""')}",${product.category},${product.price.toFixed(2)}`,
  );
  return `${[header, ...rows].join('\n')}\n`;
}

export function createPracticeApiRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '100kb' }));

  router.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Reset session sandbox state
  router.post('/reset', (req, res) => {
    const sessionId = getSessionIdFromRequest(req);
    resetSandboxSession(sessionId);
    res.json({ ok: true });
  });

  // Products catalog
  router.get('/products', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    res.json(session.products);
  });

  // Shopping cart
  router.get('/cart', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    res.json(calculateCartSummary(session.cart));
  });

  router.post('/cart', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    const body = (req.body ?? {}) as { productId?: unknown; quantity?: unknown };

    if (typeof body.productId !== 'string' || !body.productId.trim()) {
      res.status(400).json({ error: 'productId is required.' });
      return;
    }

    const quantity = body.quantity === undefined ? 1 : Number(body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      res.status(400).json({ error: 'quantity must be an integer between 1 and 99.' });
      return;
    }

    const product = session.products.find((item) => item.id === body.productId);
    if (!product) {
      res.status(404).json({ error: `Product "${body.productId}" not found.` });
      return;
    }

    const existing = session.cart.find((item) => item.productId === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      session.cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
      });
    }
    session.updatedAt = Date.now();
    res.json(calculateCartSummary(session.cart));
  });

  router.delete('/cart/:productId', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    const { productId } = req.params;
    session.cart = session.cart.filter((item) => item.productId !== productId);
    session.updatedAt = Date.now();
    res.json(calculateCartSummary(session.cart));
  });

  router.delete('/cart', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    session.cart = [];
    session.updatedAt = Date.now();
    res.json(calculateCartSummary(session.cart));
  });

  // Orders
  router.get('/orders', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    res.json(session.orders);
  });

  router.post('/orders', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    const body = (req.body ?? {}) as {
      items?: Array<{ productId?: unknown; quantity?: unknown }>;
    };

    let orderItems: SandboxCartItem[] = [];

    if (Array.isArray(body.items)) {
      for (const rawItem of body.items) {
        if (typeof rawItem?.productId !== 'string') {
          res.status(400).json({ error: 'Each order item must specify a productId.' });
          return;
        }
        const product = session.products.find((p) => p.id === rawItem.productId);
        if (!product) {
          res.status(404).json({ error: `Product "${rawItem.productId}" not found.` });
          return;
        }
        const qty = rawItem.quantity === undefined ? 1 : Number(rawItem.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
          res.status(400).json({ error: 'Item quantity must be an integer between 1 and 99.' });
          return;
        }
        orderItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: qty,
        });
      }
    } else {
      orderItems = session.cart.map((item) => ({ ...item }));
    }

    if (orderItems.length === 0) {
      res.status(400).json({ error: 'Cannot place an order with an empty cart.' });
      return;
    }

    const total = Number(
      orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2),
    );
    const order: SandboxOrder = {
      id: `order-${session.nextOrderId++}`,
      items: orderItems,
      total,
      createdAt: new Date().toISOString(),
    };

    session.orders.push(order);
    session.cart = [];
    session.updatedAt = Date.now();
    res.status(201).json(order);
  });

  // Tasks CRUD
  router.get('/tasks', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    res.json(session.tasks);
  });

  router.post('/tasks', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    const body = (req.body ?? {}) as { title?: unknown; completed?: unknown };

    if (typeof body.title !== 'string' || !body.title.trim()) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }

    const task: SandboxTask = {
      id: `task-${session.nextTaskId++}`,
      title: body.title.trim().slice(0, 200),
      completed: Boolean(body.completed),
    };

    session.tasks.push(task);
    session.updatedAt = Date.now();
    res.status(201).json(task);
  });

  router.patch('/tasks/:id', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    const task = session.tasks.find((item) => item.id === req.params.id);
    if (!task) {
      res.status(404).json({ error: `Task "${req.params.id}" not found.` });
      return;
    }

    const body = (req.body ?? {}) as { title?: unknown; completed?: unknown };
    if (body.title !== undefined) {
      if (typeof body.title !== 'string' || !body.title.trim()) {
        res.status(400).json({ error: 'Task title cannot be empty.' });
        return;
      }
      task.title = body.title.trim().slice(0, 200);
    }
    if (body.completed !== undefined) {
      if (typeof body.completed !== 'boolean') {
        res.status(400).json({ error: 'completed must be a boolean.' });
        return;
      }
      task.completed = body.completed;
    }

    session.updatedAt = Date.now();
    res.json({ ...task });
  });

  router.delete('/tasks/:id', (req, res) => {
    const session = getSandboxSession(getSessionIdFromRequest(req));
    const index = session.tasks.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: `Task "${req.params.id}" not found.` });
      return;
    }

    const [removed] = session.tasks.splice(index, 1);
    session.updatedAt = Date.now();
    res.json({ ok: true, id: removed.id });
  });

  // Auth inspection & API login helper
  router.get('/me', (req, res) => {
    const user = resolveAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({ username: user.username, role: user.role });
  });

  router.post('/login', (req, res) => {
    const body = (req.body ?? {}) as { username?: unknown; password?: unknown };
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const user = SANDBOX_USERS.find(
      (candidate) => candidate.username === username && candidate.password === password,
    );
    if (!user) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    res.setHeader(
      'Set-Cookie',
      `pw_auth=${encodeURIComponent(user.username)}; Path=/; SameSite=Lax`,
    );
    res.json({
      username: user.username,
      role: user.role,
      token: `token-${user.username}`,
    });
  });

  // Non-blocking analytics sink (used for network interception demos)
  router.post('/analytics', (_req, res) => {
    res.status(204).end();
  });

  // Deterministic file downloads
  router.get('/download/sample-report.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="sample-report.txt"');
    res.send(SAMPLE_REPORT_TEXT);
  });

  router.get('/download/products.csv', (_req, res) => {
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
    res.send(buildProductsCsv());
  });

  return router;
}
