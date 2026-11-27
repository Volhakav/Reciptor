import { IsArray, IsString, IsOptional, IsInt, IsEnum, Min, Max } from 'class-validator';

export enum DietType {
  WEIGHT_LOSS = 'weight_loss',
  WEIGHT_GAIN = 'weight_gain',
  KETO = 'keto',
  BALANCED = 'balanced',
  VEGAN = 'vegan',
  VEGETARIAN = 'vegetarian',
  GLUTEN_FREE = 'gluten_free',
}

export enum RecipeCategory {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  SNACK = 'snack',
  DESSERT = 'dessert',
  SOUP = 'soup',
  SALAD = 'salad',
  SIDE = 'side',
}

export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

export class GenerateRecipeDto {
  @IsArray()
  @IsString({ each: true })
  ingredients: string[];

  @IsString()
  @IsEnum(DietType)
  dietType: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  servings?: number;

  @IsOptional()
  @IsEnum(RecipeCategory)
  category?: string;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(240)
  maxTimeMinutes?: number;

  @IsOptional()
  @IsString()
  cuisine?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludeIngredients?: string[];
}
