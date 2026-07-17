import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class QueryEventsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  user_id: number;
}
