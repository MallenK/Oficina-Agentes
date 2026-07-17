import { Injectable } from '@nestjs/common';
import type { Note } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: { fromUserId: number; toUserId: number | null; message: string }): Promise<Note> {
    return this.prisma.note.create({
      data: { fromUserId: data.fromUserId, toUserId: data.toUserId, message: data.message },
    });
  }

  findAllByRecipient(toUserId: number): Promise<Note[]> {
    return this.prisma.note.findMany({
      where: { toUserId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
