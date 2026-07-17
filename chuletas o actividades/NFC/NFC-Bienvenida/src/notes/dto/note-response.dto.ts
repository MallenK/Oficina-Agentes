export class NoteResponseDto {
  id: number;
  from_user_id: number;
  to_user_id: number | null;
  message: string;
  read_at: Date | null;
  created_at: Date;

  constructor(partial: Partial<NoteResponseDto>) {
    Object.assign(this, partial);
  }
}
