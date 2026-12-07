import { IsBoolean, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class AddShoppingListItemDto {
  @IsString()
  productName: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsBoolean()
  checked?: boolean;
}

export class UpdateShoppingListItemDto {
  @IsOptional()
  @IsString()
  productName?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsBoolean()
  checked?: boolean;
}

export class CreateShoppingListDto {
  @IsOptional()
  @IsString()
  name?: string;
}
