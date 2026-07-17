import { Module } from '@nestjs/common';
import { ShoppingItemsController } from './shopping-items.controller';
import { ShoppingItemsService } from './shopping-items.service';
import { ShoppingItemsRepository } from './shopping-items.repository';

@Module({
  controllers: [ShoppingItemsController],
  providers: [ShoppingItemsService, ShoppingItemsRepository],
  exports: [ShoppingItemsService],
})
export class ShoppingItemsModule {}
