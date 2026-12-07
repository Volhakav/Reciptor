import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpdatePreferencesDto {
  @IsOptional()
  @IsString()
  dietType?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergens?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludedIngredients?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cuisinePreferences?: string[];
}

export class PreferencesResponseDto {
  id: string;
  userId: string;
  dietType?: string;
  allergens: string[];
  excludedIngredients: string[];
  cuisinePreferences: string[];
  updatedAt: Date;
}
