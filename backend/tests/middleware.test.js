import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticateOrganization } from '../src/middleware/auth.middleware.js';
import { authenticateAdmin } from '../src/middleware/adminAuth.middleware.js';
import errorMiddleware from '../src/middleware/error.middleware.js';
import { validateRequestQuery } from '../src/validators/index.js';
import { listEventRegistrationsQuerySchema } from '../src/validators/event.validator.js';
import { BadRequestError, ForbiddenError, UnauthorizedError } from '../src/utils/errors/app.error.js';
import { signAuthToken } from '../src/utils/helper/jwt.helper.js';

const createMockRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (payload) => {
    res.body = payload;
    return res;
  };
  return res;
};

test('authenticateOrganization rejects missing or invalid token', async () => {
  await assert.rejects(
    () => authenticateOrganization({ cookies: {}, headers: {} }, {}, () => {}),
    UnauthorizedError
  );

  await assert.rejects(
    () =>
      authenticateOrganization(
        { cookies: { token: 'invalid.jwt.token' }, headers: {} },
        {},
        () => {}
      ),
    UnauthorizedError
  );
});

test('authenticateAdmin enforces admin role and attaches req.admin', () => {
  assert.throws(
    () => authenticateAdmin({ cookies: {}, headers: {} }, {}, () => {}),
    UnauthorizedError
  );

  const orgToken = signAuthToken({ organizationId: 1, email: 'org@test.com' });
  assert.throws(
    () =>
      authenticateAdmin(
        { cookies: { admin_token: orgToken }, headers: {} },
        {},
        () => {}
      ),
    ForbiddenError
  );

  const adminToken = signAuthToken({ role: 'admin', email: 'admin@addonevents.local' });
  const req = { cookies: { admin_token: adminToken }, headers: {} };
  let nextCalled = false;
  authenticateAdmin(req, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.admin.role, 'admin');

  const bearerReq = {
    cookies: {},
    headers: { authorization: `Bearer ${adminToken}` },
  };
  let bearerNext = false;
  authenticateAdmin(bearerReq, {}, () => {
    bearerNext = true;
  });
  assert.equal(bearerNext, true);
});

test('errorMiddleware formats AppError and generic errors cleanly', () => {
  const res1 = createMockRes();
  errorMiddleware(new BadRequestError('Invalid payload'), {}, res1, () => {});
  assert.equal(res1.statusCode, 400);
  assert.equal(res1.body.status, 'fail');
  assert.equal(res1.body.message, 'Invalid payload');

  const res2 = createMockRes();
  errorMiddleware(new Error('Unexpected crash'), {}, res2, () => {});
  assert.equal(res2.statusCode, 500);
  assert.equal(res2.body.status, 'error');
});

test('validateRequestQuery works with Express 5 read-only req.query getter', async () => {
  const req = {};
  Object.defineProperty(req, 'query', {
    get() {
      return { search: 'rahul' };
    },
  });
  const res = createMockRes();
  let nextCalled = false;
  await validateRequestQuery(listEventRegistrationsQuerySchema)(req, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
});
