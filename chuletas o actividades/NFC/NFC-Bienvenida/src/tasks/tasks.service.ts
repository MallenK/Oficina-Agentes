import { Injectable, NotFoundException } from '@nestjs/common';
import type { Task, User } from '@prisma/client';
import { TasksRepository } from './tasks.repository';
import { UsersService } from '../users/users.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';

@Injectable()
export class TasksService {
  constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly usersService: UsersService,
  ) {}

  async createTask(addedBy: User, dto: CreateTaskDto): Promise<TaskResponseDto> {
    if (dto.assigned_to_user_id) {
      await this.usersService.findByIdOrThrow(dto.assigned_to_user_id);
    }

    const task = await this.tasksRepository.create({
      title: dto.title,
      addedByUserId: addedBy.id,
      assignedToUserId: dto.assigned_to_user_id ?? null,
    });

    return this.toResponseDto(task);
  }

  async findAll(): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.findAll();
    return tasks.map((task) => this.toResponseDto(task));
  }

  async updateCompleted(id: number, dto: UpdateTaskDto): Promise<TaskResponseDto> {
    const existing = await this.tasksRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    const updated = await this.tasksRepository.updateCompleted(id, dto.completed);
    return this.toResponseDto(updated);
  }

  private toResponseDto(task: Task): TaskResponseDto {
    return new TaskResponseDto({
      id: task.id,
      title: task.title,
      added_by_user_id: task.addedByUserId,
      assigned_to_user_id: task.assignedToUserId,
      completed: task.completed,
      created_at: task.createdAt,
    });
  }
}
