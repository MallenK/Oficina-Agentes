import { Injectable } from '@nestjs/common';
import type { Task } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: { title: string; addedByUserId: number; assignedToUserId: number | null }): Promise<Task> {
    return this.prisma.task.create({
      data: {
        title: data.title,
        addedByUserId: data.addedByUserId,
        assignedToUserId: data.assignedToUserId,
      },
    });
  }

  findAll(): Promise<Task[]> {
    return this.prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findById(id: number): Promise<Task | null> {
    return this.prisma.task.findUnique({ where: { id } });
  }

  updateCompleted(id: number, completed: boolean): Promise<Task> {
    return this.prisma.task.update({ where: { id }, data: { completed } });
  }
}
