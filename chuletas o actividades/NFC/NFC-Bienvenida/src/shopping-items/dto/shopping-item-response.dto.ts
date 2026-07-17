export class ShoppingItemResponseDto {
  id: number;
  item: string;
  quantity: number;
  added_by_user_id: number;
  checked: boolean;
  created_at: Date;

  constructor(partial: Partial<ShoppingItemResponseDto>) {
    Object.assign(this, partial);
  }
}
