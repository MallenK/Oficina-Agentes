import { Controller, Get, Query } from '@nestjs/common';
import { NfcEventsService } from './nfc-events.service';
import { QueryEventsDto } from './dto/query-events.dto';

@Controller('events')
export class EventsController {
  constructor(private readonly nfcEventsService: NfcEventsService) {}

  @Get()
  findHistory(@Query() query: QueryEventsDto) {
    return this.nfcEventsService.getHistory(query.user_id);
  }
}
