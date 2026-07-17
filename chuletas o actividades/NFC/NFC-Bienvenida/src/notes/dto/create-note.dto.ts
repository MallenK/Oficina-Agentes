import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateNoteDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  to_user_id?: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  message: string;

  @IsString()
  @IsNotEmpty()
  device_token: string;
}
