import { Injectable } from '@nestjs/common';
import type { Note, User } from '@prisma/client';
import { NotesRepository } from './notes.repository';
import { UsersService } from '../users/users.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { NoteResponseDto } from './dto/note-response.dto';

@Injectable()
export class NotesService {
  constructor(
    private readonly notesRepository: NotesRepository,
    private readonly usersService: UsersService,
  ) {}

  async createNote(author: User, dto: CreateNoteDto): Promise<NoteResponseDto> {
    if (dto.to_user_id) {
      await this.usersService.findByIdOrThrow(dto.to_user_id);
    }

    const note = await this.notesRepository.create({
      fromUserId: author.id,
      toUserId: dto.to_user_id ?? null,
      message: dto.message,
    });

    return this.toResponseDto(note);
  }

  async getReceivedNotes(toUserId: number): Promise<NoteResponseDto[]> {
    await this.usersService.findByIdOrThrow(toUserId);
    const notes = await this.notesRepository.findAllByRecipient(toUserId);
    return notes.map((note) => this.toResponseDto(note));
  }

  private toResponseDto(note: Note): NoteResponseDto {
    return new NoteResponseDto({
      id: note.id,
      from_user_id: note.fromUserId,
      to_user_id: note.toUserId,
      message: note.message,
      read_at: note.readAt,
      created_at: note.createdAt,
    });
  }
}
