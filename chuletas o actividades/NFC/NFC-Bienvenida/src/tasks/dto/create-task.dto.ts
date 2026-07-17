import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  assigned_to_user_id?: number;

  // Opcional: si la petición viene del portal web (identidad ya resuelta por cookie),
  // no hace falta mandar el token en el formulario.
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  device_token?: string;
}
