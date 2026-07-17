import { Module } from '@nestjs/common';
import { NfcScanController } from './nfc-scan.controller';
import { EventsController } from './events.controller';
import { NfcEventsService } from './nfc-events.service';
import { NfcEventsRepository } from './nfc-events.repository';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [UsersModule],
  controllers: [NfcScanController, EventsController],
  providers: [NfcEventsService, NfcEventsRepository],
  exports: [NfcEventsService],
})
export class NfcEventsModule {}
