import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { UsersModule } from './users/users.module';
import { NfcEventsModule } from './nfc-events/nfc-events.module';
import { NotesModule } from './notes/notes.module';
import { ShoppingItemsModule } from './shopping-items/shopping-items.module';
import { TasksModule } from './tasks/tasks.module';
import { PortalModule } from './portal/portal.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    UsersModule,
    NfcEventsModule,
    NotesModule,
    ShoppingItemsModule,
    TasksModule,
    PortalModule,
  ],
})
export class AppModule {}
