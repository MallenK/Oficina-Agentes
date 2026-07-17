import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateShoppingItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  item: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity?: number = 1;

  // Opcional: si la petición viene del portal web (identidad ya resuelta por cookie),
  // no hace falta mandar el token en el formulario.
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  device_token?: string;
}
