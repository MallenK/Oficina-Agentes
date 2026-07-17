import { Module } from '@nestjs/common';
import { PortalController } from './portal.controller';
import { UsersModule } from '../users/users.module';
import { NfcEventsModule } from '../nfc-events/nfc-events.module';
import { ShoppingItemsModule } from '../shopping-items/shopping-items.module';
import { TasksModule } from '../tasks/tasks.module';

@Module({
  imports: [UsersModule, NfcEventsModule, ShoppingItemsModule, TasksModule],
  controllers: [PortalController],
})
export class PortalModule {}
