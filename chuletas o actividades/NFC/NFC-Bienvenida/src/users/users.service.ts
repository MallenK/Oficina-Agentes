import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '@prisma/client';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UserPublicResponseDto, UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async createUser(dto: CreateUserDto): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findByDeviceToken(dto.device_token);
    if (existing) {
      throw new ConflictException('device_token is already registered');
    }

    const user = await this.usersRepository.create({ name: dto.name, deviceToken: dto.device_token });
    return this.toResponseDto(user);
  }

  async findAll(): Promise<UserPublicResponseDto[]> {
    const users = await this.usersRepository.findAll();
    return users.map((user) => this.toPublicResponseDto(user));
  }

  async findOne(id: number): Promise<UserPublicResponseDto> {
    const user = await this.findByIdOrThrow(id);
    return this.toPublicResponseDto(user);
  }

  async findByIdOrThrow(id: number): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  findByDeviceToken(deviceToken: string): Promise<User | null> {
    return this.usersRepository.findByDeviceToken(deviceToken);
  }

  private toResponseDto(user: User): UserResponseDto {
    return new UserResponseDto({
      id: user.id,
      name: user.name,
      device_token: user.deviceToken,
      created_at: user.createdAt,
    });
  }

  private toPublicResponseDto(user: User): UserPublicResponseDto {
    return new UserPublicResponseDto({
      id: user.id,
      name: user.name,
      created_at: user.createdAt,
    });
  }
}
