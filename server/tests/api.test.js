process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../app');
const {
  isValidEmail,
  isValidPhone,
  validateProductPayload,
  validateOrderPayload,
} = require('../validators');
const { generateOtp, verifyOtp, clearOtp } = require('../utils/otpStore');
const { adminOnly } = require('../middleware/auth');
const { errorHandler } = require('../middleware/errorHandler');

describe('Validators', () => {
  it('validates email addresses accurately', () => {
    assert.equal(isValidEmail('user@example.com'), true);
    assert.equal(isValidEmail('bad-email'), false);
    assert.equal(isValidEmail(''), false);
  });

  it('validates phone numbers accurately', () => {
    assert.equal(isValidPhone('9876543210'), true);
    assert.equal(isValidPhone('+91 98765-43210'), true);
    assert.equal(isValidPhone('123'), false);
    assert.equal(isValidPhone('abcde'), false);
  });

  it('validates product payloads and catches invalid entries', () => {
    const good = validateProductPayload({
      name: 'Ortho Mattress',
      price: 10500,
      mrp: 15000,
      size: 'Queen',
      thicknessOptions: [{ name: '6 inch', mrp: 15000, price: 10500 }],
    });
    assert.equal(good.length, 0);

    const bad = validateProductPayload({
      name: 'A',
      price: -100,
      size: '',
      thicknessOptions: [{ name: '6 inch', mrp: 0, price: 500 }],
    });
    assert.ok(bad.length >= 3);
  });

  it('validates order payloads and requires UPI transactionId only for UPI', () => {
    const codOk = validateOrderPayload({
      name: 'Kishor',
      phone: '9876543210',
      address: '123 Main Street, Chennai',
      paymentMethod: 'COD',
      cartItems: [{ name: 'Mattress', quantity: 1 }],
    });
    assert.equal(codOk.length, 0);

    const upiMissingTx = validateOrderPayload({
      name: 'Kishor',
      phone: '9876543210',
      address: '123 Main Street, Chennai',
      paymentMethod: 'UPI',
      transactionId: '',
      cartItems: [{ name: 'Mattress', quantity: 1 }],
    });
    assert.ok(upiMissingTx.some((e) => e.toLowerCase().includes('transaction')));
  });
});

describe('OTP Store', () => {
  it('generates, verifies, rejects wrong code, and clears OTP', () => {
    const email = 'Test@Example.com';
    const otp = generateOtp(email);
    assert.match(otp, /^\d{6}$/);
    assert.equal(verifyOtp('test@example.com', otp), true);
    assert.equal(verifyOtp('test@example.com', '000000'), false);
    clearOtp(email);
    assert.equal(verifyOtp('test@example.com', otp), false);
  });
});

describe('Middleware', () => {
  it('adminOnly blocks non-admin users with 403 and allows admin', () => {
    let statusCode = null;
    let payload = null;
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        payload = body;
        return this;
      },
    };

    let nextCalled = false;
    adminOnly({ user: { role: 'user' } }, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(statusCode, 403);
    assert.match(payload.message, /admin/i);

    adminOnly({ user: { role: 'admin' } }, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
  });

  it('errorHandler maps Mongoose CastError and duplicate key error cleanly', () => {
    const makeRes = () => {
      const out = { code: 200, body: null };
      return {
        out,
        status(c) {
          out.code = c;
          return this;
        },
        json(b) {
          out.body = b;
          return this;
        },
      };
    };

    const r1 = makeRes();
    errorHandler({ name: 'CastError', kind: 'ObjectId' }, {}, r1, () => {});
    assert.equal(r1.out.code, 400);
    assert.match(r1.out.body.message, /invalid id/i);

    const r2 = makeRes();
    errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, r2, () => {});
    assert.equal(r2.out.code, 409);
    assert.match(r2.out.body.message, /email/i);
  });
});

describe('HTTP API routes', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /ping returns 200 health payload', async () => {
    const res = await fetch(`${baseUrl}/ping`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
  });

  it('GET /api/auth/config returns otpRequired boolean', async () => {
    const res = await fetch(`${baseUrl}/api/auth/config`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(typeof data.otpRequired, 'boolean');
  });

  it('returns 404 JSON for unknown API routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const data = await res.json();
    assert.match(data.message, /not found/i);
  });

  it('rejects unauthenticated requests to protected endpoints with 401', async () => {
    const endpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'POST', path: '/api/products' },
      { method: 'GET', path: '/api/orders' },
      { method: 'GET', path: '/api/myorders' },
      { method: 'POST', path: '/api/orders' },
      { method: 'GET', path: '/api/users/alice' },
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, {
        method: ep.method,
        headers: { 'Content-Type': 'application/json' },
      });
      assert.equal(res.status, 401, `${ep.method} ${ep.path} should return 401`);
    }
  });

  it('validates login payload before querying MongoDB', async () => {
    const res = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
    });
    assert.equal(res.status, 400);
  });

  it('validates signup payload before querying MongoDB', async () => {
    const res = await fetch(`${baseUrl}/api/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'A', email: 'bad', password: '123' }),
    });
    assert.equal(res.status, 400);
  });
});
