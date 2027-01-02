require('reflect-metadata');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Test } = require('@nestjs/testing');
const { AccessController } = require('../dist/access/access.controller');
const { AccessService } = require('../dist/access/access.service');
test('an agent calling the admin endpoint directly receives 403', async () => {
  const previous = process.env.PORTAL_ORIGIN;
  process.env.PORTAL_ORIGIN = 'http://localhost:3000';
  const agent = { id: 'agent', role: 'AGENT', organizationId: 'org-a' };
  const stub = Object.create(AccessService.prototype);
  stub.csrf = async () => ({ user: agent });
  stub.db = { $transaction: () => { throw new Error('An agent must not enter the admin transaction'); }, $disconnect: async () => {} };
  const module = await Test.createTestingModule({ controllers: [AccessController], providers: [{ provide: AccessService, useValue: stub }] }).compile();
  const app = module.createNestApplication();
  app.setGlobalPrefix('api');
  await app.listen(0, '127.0.0.1');
  try {
    const { port } = app.getHttpServer().address();
    const response = await fetch(`http://127.0.0.1:${port}/api/access/organizations/check`, { method: 'POST', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json', 'x-csrf-token': 'synthetic' }, body: JSON.stringify({ organizationId: 'org-a' }) });
    assert.equal(response.status, 403);
  } finally { await app.close(); if (previous === undefined) delete process.env.PORTAL_ORIGIN; else process.env.PORTAL_ORIGIN = previous; }
});
