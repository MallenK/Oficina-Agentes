export class TaskResponseDto {
  id: number;
  title: string;
  added_by_user_id: number;
  assigned_to_user_id: number | null;
  completed: boolean;
  created_at: Date;

  constructor(partial: Partial<TaskResponseDto>) {
    Object.assign(this, partial);
  }
}
