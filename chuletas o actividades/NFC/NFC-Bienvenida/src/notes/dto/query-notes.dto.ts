import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class QueryNotesDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  to_user_id: number;
}
