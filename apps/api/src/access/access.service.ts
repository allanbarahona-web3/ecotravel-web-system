import { BadRequestException, ForbiddenException, Injectable, OnModuleDestroy, UnauthorizedException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { canManageOrganization } from './authorization';

const scrypt = promisify(scryptCallback);
const hash = (value: string): string => createHash('sha256').update(value).digest('hex');
const cookieName = 'eco_session';
const ttl = 8 * 60 * 60;
const dummy = 'scrypt$00000000000000000000000000000000$' + '00'.repeat(64);

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [kind, salt, expected] = stored.split('$');
  if (kind !== 'scrypt' || !/^[a-f0-9]{32}$/.test(salt || '') || !/^[a-f0-9]{128}$/.test(expected || '')) return false;
  const derived = await scrypt(password, salt, 64) as Buffer;
  return timingSafeEqual(derived, Buffer.from(expected, 'hex'));
}

@Injectable()
export class AccessService implements OnModuleDestroy {
  private readonly db = new PrismaClient();
  async onModuleDestroy() { await this.db.$disconnect(); }
  private token(cookie?: string): string {
    const item = cookie?.split(';').map(x => x.trim()).find(x => x.startsWith(`${cookieName}=`));
    return item?.slice(cookieName.length + 1) ?? '';
  }
  private cookie(token: string, maxAge: number): string {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
  }
  async login(email: unknown, password: unknown) {
    if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length > 256) throw new BadRequestException();
    const user = await this.db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    const valid = await verifyPassword(password, user?.passwordHash ?? dummy);
    if (!user || !user.active || !valid) throw new UnauthorizedException('Credenciales inválidas');
    const token = randomBytes(32).toString('hex');
    const csrf = randomBytes(32).toString('hex');
    await this.db.session.create({ data: { tokenHash: hash(token), csrfHash: hash(csrf), userId: user.id, expiresAt: new Date(Date.now() + ttl * 1000) } });
    return { cookie: this.cookie(token, ttl), csrf };
  }
  async session(cookie?: string) {
    const token = this.token(cookie);
    if (!/^[a-f0-9]{64}$/.test(token)) throw new UnauthorizedException();
    const session = await this.db.session.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
    if (!session || !session.user.active || session.expiresAt <= new Date()) throw new UnauthorizedException();
    return session;
  }
  async csrf(cookie: string | undefined, csrf: string | undefined) {
    const session = await this.session(cookie);
    if (!csrf || !/^[a-f0-9]{64}$/.test(csrf) || !timingSafeEqual(Buffer.from(session.csrfHash, 'hex'), Buffer.from(hash(csrf), 'hex'))) throw new ForbiddenException();
    return session;
  }
  async logout(cookie: string | undefined, csrf?: string) {
    const session = await this.csrf(cookie, csrf);
    await this.db.session.deleteMany({ where: { id: session.id } });
    return this.cookie('', 0);
  }
  async organization(cookie: string | undefined, csrf: string | undefined, organizationId: string) {
    const session = await this.csrf(cookie, csrf);
    if (!canManageOrganization(session.user, organizationId)) throw new ForbiddenException();
    return this.db.$transaction(async tx => {
      const organization = await tx.organization.findUnique({ where: { id: organizationId }, select: { id: true, name: true } });
      if (!organization) throw new ForbiddenException();
      await tx.auditLog.create({ data: { actorId: session.user.id, organizationId, action: 'ORGANIZATION_ADMIN_ACCESS' } });
      return organization;
    });
  }
}
