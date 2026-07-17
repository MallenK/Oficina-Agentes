import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { EventType } from '@prisma/client';

export class ScanNfcDto {
  // Opcional: si el móvil ya está vinculado (ver /nfc/claim), la identidad llega por cookie
  // y la URL de la etiqueta compartida no necesita llevar ningún token.
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  device_token?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  tag_id: string;

  // Si no se indica, el sistema alterna automáticamente entre llegada y salida.
  @IsOptional()
  @IsEnum(EventType)
  event_type?: EventType;
}
