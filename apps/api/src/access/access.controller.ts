import { Body, Controller, Get, Headers, HttpCode, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { AccessService } from './access.service';
import type { Request, Response } from 'express';

@Controller('access')
export class AccessController {
  constructor(private readonly access: AccessService) {}
  private checkOrigin(origin?: string) {
    if (!process.env.PORTAL_ORIGIN || origin !== process.env.PORTAL_ORIGIN) throw new UnauthorizedException();
  }
  @Post('login') @HttpCode(200)
  async login(@Headers('origin') origin: string, @Body() body: { email?: unknown; password?: unknown }, @Res({ passthrough: true }) res: Response) {
    this.checkOrigin(origin);
    const result = await this.access.login(body?.email, body?.password);
    res.setHeader('Set-Cookie', result.cookie);
    res.setHeader('Cache-Control', 'no-store');
    return { csrf: result.csrf };
  }
  @Get('session')
  async session(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const session = await this.access.session(req.headers.cookie);
    res.setHeader('Cache-Control', 'no-store');
    return { role: session.user.role, organizationId: session.user.organizationId };
  }
  @Post('logout') @HttpCode(200)
  async logout(@Headers('origin') origin: string, @Req() req: Request, @Headers('x-csrf-token') csrf: string, @Res({ passthrough: true }) res: Response) {
    this.checkOrigin(origin);
    res.setHeader('Set-Cookie', await this.access.logout(req.headers.cookie, csrf));
    return { ok: true };
  }
  @Post('organizations/check') @HttpCode(200)
  async organization(@Headers('origin') origin: string, @Req() req: Request, @Headers('x-csrf-token') csrf: string, @Body() body: { organizationId?: unknown }) {
    this.checkOrigin(origin);
    if (typeof body?.organizationId !== 'string' || body.organizationId.length > 100) throw new UnauthorizedException();
    return this.access.organization(req.headers.cookie, csrf, body.organizationId);
  }
}
