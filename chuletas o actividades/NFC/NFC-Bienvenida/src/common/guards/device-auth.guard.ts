import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NFC_DEVICE_TOKEN_COOKIE } from '../constants';

// Autenticación simple basada en device_token (sin JWT), tal y como pide el sistema doméstico.
// Fuentes aceptadas, en orden: header "x-device-token", body "device_token", query string
// (?device_token=... — tags NFC escritos como URL vía NFC Tools), o la cookie que deja el
// selector "quién eres" del portal (ver PortalController) tras elegir usuario. La cookie es lo
// que permite que una única etiqueta NFC compartida muestre un saludo distinto por persona: cada
// móvil ya "dice quién es" sin que la URL de la etiqueta lleve ningún token.
@Injectable()
export class DeviceAuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const headerToken = request.headers['x-device-token'];
    const bodyToken = request.body?.device_token;
    const queryToken = request.query?.device_token;
    const cookieToken = request.cookies?.[NFC_DEVICE_TOKEN_COOKIE];
    const deviceToken: string | undefined = headerToken ?? bodyToken ?? queryToken ?? cookieToken;

    if (!deviceToken || typeof deviceToken !== 'string') {
      throw new UnauthorizedException('device_token is required (header, body, query or nfc_device_token cookie)');
    }

    const user = await this.prisma.user.findUnique({ where: { deviceToken } });
    if (!user) {
      throw new UnauthorizedException('Invalid device_token');
    }

    request.user = user;
    return true;
  }
}
