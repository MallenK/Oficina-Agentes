import { EventType } from '@prisma/client';

export class EventResponseDto {
  id: number;
  user_id: number;
  tag_id: string;
  event_type: EventType;
  created_at: Date;

  constructor(partial: Partial<EventResponseDto>) {
    Object.assign(this, partial);
  }
}
