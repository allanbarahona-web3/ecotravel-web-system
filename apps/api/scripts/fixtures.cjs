// Local-only synthetic bootstrap. Never point this script at QA or production.
const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync } = require('node:crypto');
const url = new URL(process.env.DATABASE_URL || '');
if (process.env.NODE_ENV === 'production' || !['localhost', '127.0.0.1', '::1', '[::1]'].includes(url.hostname) || url.pathname !== '/ecotravel_dev') throw new Error('Fixtures only allowed on local ecotravel_dev.');
const password = process.env.FIXTURE_PASSWORD;
if (!password || password.length < 14) throw new Error('FIXTURE_PASSWORD must contain at least 14 characters.');
const salt = randomBytes(16).toString('hex');
const passwordHash = `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;
const db = new PrismaClient();
(async () => {
  await db.$transaction(async tx => {
    const org = await tx.organization.create({ data: { id: 'fixture-eco-agency', name: 'Agencia de prueba' } });
    for (const [email, role, organizationId] of [
      ['support@example.invalid', 'SUPER_ADMIN', null],
      ['admin@example.invalid', 'AGENCY_ADMIN', org.id],
      ['agent@example.invalid', 'AGENT', org.id],
    ]) await tx.user.create({ data: { email, role, organizationId, passwordHash } });
  });
  console.log('Synthetic organization and three accounts created.');
})().catch(() => { console.error('Fixture creation failed; no existing records were overwritten.'); process.exitCode = 1; }).finally(() => db.$disconnect());
