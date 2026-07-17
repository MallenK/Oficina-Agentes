import { Injectable } from '@nestjs/common';
import type { ShoppingItem } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ShoppingItemsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: { item: string; quantity: number; addedByUserId: number }): Promise<ShoppingItem> {
    return this.prisma.shoppingItem.create({
      data: { item: data.item, quantity: data.quantity, addedByUserId: data.addedByUserId },
    });
  }

  findAll(): Promise<ShoppingItem[]> {
    return this.prisma.shoppingItem.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findById(id: number): Promise<ShoppingItem | null> {
    return this.prisma.shoppingItem.findUnique({ where: { id } });
  }

  updateChecked(id: number, checked: boolean): Promise<ShoppingItem> {
    return this.prisma.shoppingItem.update({ where: { id }, data: { checked } });
  }
}
