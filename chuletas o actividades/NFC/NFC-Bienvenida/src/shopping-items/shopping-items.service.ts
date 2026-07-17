import { Injectable, NotFoundException } from '@nestjs/common';
import type { ShoppingItem, User } from '@prisma/client';
import { ShoppingItemsRepository } from './shopping-items.repository';
import { CreateShoppingItemDto } from './dto/create-shopping-item.dto';
import { UpdateShoppingItemDto } from './dto/update-shopping-item.dto';
import { ShoppingItemResponseDto } from './dto/shopping-item-response.dto';

@Injectable()
export class ShoppingItemsService {
  constructor(private readonly shoppingItemsRepository: ShoppingItemsRepository) {}

  async createItem(addedBy: User, dto: CreateShoppingItemDto): Promise<ShoppingItemResponseDto> {
    const item = await this.shoppingItemsRepository.create({
      item: dto.item,
      quantity: dto.quantity ?? 1,
      addedByUserId: addedBy.id,
    });
    return this.toResponseDto(item);
  }

  async findAll(): Promise<ShoppingItemResponseDto[]> {
    const items = await this.shoppingItemsRepository.findAll();
    return items.map((item) => this.toResponseDto(item));
  }

  async updateChecked(id: number, dto: UpdateShoppingItemDto): Promise<ShoppingItemResponseDto> {
    const existing = await this.shoppingItemsRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Shopping item ${id} not found`);
    }

    const updated = await this.shoppingItemsRepository.updateChecked(id, dto.checked);
    return this.toResponseDto(updated);
  }

  private toResponseDto(item: ShoppingItem): ShoppingItemResponseDto {
    return new ShoppingItemResponseDto({
      id: item.id,
      item: item.item,
      quantity: item.quantity,
      added_by_user_id: item.addedByUserId,
      checked: item.checked,
      created_at: item.createdAt,
    });
  }
}
