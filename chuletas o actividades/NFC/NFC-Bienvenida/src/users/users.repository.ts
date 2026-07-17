import { Injectable } from '@nestjs/common';
import type { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: { name: string; deviceToken: string }): Promise<User> {
    return this.prisma.user.create({
      data: { name: data.name, deviceToken: data.deviceToken },
    });
  }

  findAll(): Promise<User[]> {
    return this.prisma.user.findMany({ orderBy: { id: 'asc' } });
  }

  findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByDeviceToken(deviceToken: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { deviceToken } });
  }
}
