const assert = require('node:assert/strict');
const { test } = require('node:test');
const { canManageOrganization } = require('../dist/access/authorization');
test('agent cannot perform admin action even within own organization', () => {
  assert.equal(canManageOrganization({ id: 'agent', role: 'AGENT', organizationId: 'org-a' }, 'org-a'), false);
});
test('agency admin cannot manage another organization', () => {
  assert.equal(canManageOrganization({ id: 'admin', role: 'AGENCY_ADMIN', organizationId: 'org-a' }, 'org-b'), false);
});
test('support requires explicit organization', () => {
  const support = { id: 'support', role: 'SUPER_ADMIN', organizationId: null };
  assert.equal(canManageOrganization(support, ''), false);
  assert.equal(canManageOrganization(support, 'org-a'), true);
});
