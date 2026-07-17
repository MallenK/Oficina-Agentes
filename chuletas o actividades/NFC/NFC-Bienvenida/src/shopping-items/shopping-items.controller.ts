import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import type { User } from '@prisma/client';
import { ShoppingItemsService } from './shopping-items.service';
import { CreateShoppingItemDto } from './dto/create-shopping-item.dto';
import { UpdateShoppingItemDto } from './dto/update-shopping-item.dto';
import { DeviceAuthGuard } from '../common/guards/device-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('shopping-items')
export class ShoppingItemsController {
  constructor(private readonly shoppingItemsService: ShoppingItemsService) {}

  @Post()
  @UseGuards(DeviceAuthGuard)
  create(@CurrentUser() user: User, @Body() dto: CreateShoppingItemDto) {
    return this.shoppingItemsService.createItem(user, dto);
  }

  @Get()
  findAll() {
    return this.shoppingItemsService.findAll();
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateShoppingItemDto) {
    return this.shoppingItemsService.updateChecked(id, dto);
  }
}
