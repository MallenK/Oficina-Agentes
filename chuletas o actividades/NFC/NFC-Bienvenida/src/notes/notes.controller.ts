import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import type { User } from '@prisma/client';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { QueryNotesDto } from './dto/query-notes.dto';
import { DeviceAuthGuard } from '../common/guards/device-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @UseGuards(DeviceAuthGuard)
  create(@CurrentUser() user: User, @Body() dto: CreateNoteDto) {
    return this.notesService.createNote(user, dto);
  }

  @Get()
  findReceived(@Query() query: QueryNotesDto) {
    return this.notesService.getReceivedNotes(query.to_user_id);
  }
}
