import { Injectable } from '@nestjs/common';
import { EventType, type User } from '@prisma/client';
import { NfcEventsRepository } from './nfc-events.repository';
import { UsersService } from '../users/users.service';
import { ScanNfcDto } from './dto/scan-nfc.dto';
import { EventResponseDto } from './dto/event-response.dto';

@Injectable()
export class NfcEventsService {
  constructor(
    private readonly nfcEventsRepository: NfcEventsRepository,
    private readonly usersService: UsersService,
  ) {}

  async registerScan(user: User, dto: ScanNfcDto): Promise<EventResponseDto> {
    const eventType = dto.event_type ?? (await this.resolveToggleEventType(user.id));

    const event = await this.nfcEventsRepository.create({
      userId: user.id,
      tagId: dto.tag_id,
      eventType,
    });

    return this.toResponseDto(event);
  }

  async getHistory(userId: number): Promise<EventResponseDto[]> {
    await this.usersService.findByIdOrThrow(userId);
    const events = await this.nfcEventsRepository.findAllByUser(userId);
    return events.map((event) => this.toResponseDto(event));
  }

  // Sin event_type explícito, alterna respecto al último evento registrado del usuario.
  private async resolveToggleEventType(userId: number): Promise<EventType> {
    const lastEvent = await this.nfcEventsRepository.findLastByUser(userId);
    if (!lastEvent || lastEvent.eventType === EventType.departure) {
      return EventType.arrival;
    }
    return EventType.departure;
  }

  private toResponseDto(event: {
    id: number;
    userId: number;
    tagId: string;
    eventType: EventType;
    createdAt: Date;
  }): EventResponseDto {
    return new EventResponseDto({
      id: event.id,
      user_id: event.userId,
      tag_id: event.tagId,
      event_type: event.eventType,
      created_at: event.createdAt,
    });
  }
}
