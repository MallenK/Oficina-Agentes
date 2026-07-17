export class UserResponseDto {
  id: number;
  name: string;
  device_token: string;
  created_at: Date;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}

// Versión pública sin device_token, para no exponer credenciales de otros miembros de la familia.
export class UserPublicResponseDto {
  id: number;
  name: string;
  created_at: Date;

  constructor(partial: Partial<UserPublicResponseDto>) {
    Object.assign(this, partial);
  }
}
