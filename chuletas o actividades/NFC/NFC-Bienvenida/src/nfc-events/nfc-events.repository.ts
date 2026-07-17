import { Injectable } from '@nestjs/common';
import type { ArrivalEvent, EventType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NfcEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: { userId: number; tagId: string; eventType: EventType }): Promise<ArrivalEvent> {
    return this.prisma.arrivalEvent.create({
      data: { userId: data.userId, tagId: data.tagId, eventType: data.eventType },
    });
  }

  findLastByUser(userId: number): Promise<ArrivalEvent | null> {
    return this.prisma.arrivalEvent.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAllByUser(userId: number): Promise<ArrivalEvent[]> {
    return this.prisma.arrivalEvent.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
