import { Body, Controller, Get, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { User } from '@prisma/client';
import { NfcEventsService } from './nfc-events.service';
import { ScanNfcDto } from './dto/scan-nfc.dto';
import { DeviceAuthGuard } from '../common/guards/device-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from '../users/users.service';
import { NFC_DEVICE_TOKEN_COOKIE } from '../common/constants';

@Controller('nfc')
export class NfcScanController {
  constructor(
    private readonly nfcEventsService: NfcEventsService,
    private readonly usersService: UsersService,
  ) {}

  // API JSON explícita, para futuros clientes propios: exige device_token.
  @Post('scan')
  @UseGuards(DeviceAuthGuard)
  scan(@CurrentUser() user: User, @Body() dto: ScanNfcDto) {
    return this.nfcEventsService.registerScan(user, dto);
  }

  // Punto de entrada al tocar la etiqueta NFC compartida (misma URL para toda la familia).
  // Si el móvil ya está identificado (cookie o ?device_token=), registra el evento y va
  // directo al portal. Si no lo está, manda al selector "¿quién eres?" del portal, que es
  // quien fija la cookie — así la identificación y el escaneo ocurren siempre en el mismo
  // navegador, sin depender de enlaces abiertos desde otras apps.
  @Get('scan')
  async scanFromUrl(@Req() req: Request, @Res() res: Response, @Query() dto: ScanNfcDto): Promise<void> {
    const cookieToken = req.cookies?.[NFC_DEVICE_TOKEN_COOKIE];
    const token = dto.device_token ?? cookieToken;
    const user = token ? await this.usersService.findByDeviceToken(token) : null;

    if (!user) {
      res.redirect(`/portal/select?tag_id=${encodeURIComponent(dto.tag_id)}`);
      return;
    }

    await this.nfcEventsService.registerScan(user, dto);
    res.redirect('/portal');
  }
}
