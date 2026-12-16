import { IsArray, IsString, IsOptional, IsInt, IsEnum, Min, Max, MaxLength } from 'class-validator';

export enum DietType {
  WEIGHT_LOSS = 'weight_loss',
  WEIGHT_GAIN = 'weight_gain',
  KETO = 'keto',
  BALANCED = 'balanced',
  VEGAN = 'vegan',
  VEGETARIAN = 'vegetarian',
  GLUTEN_FREE = 'gluten_free',
  LACTOSE_FREE = 'lactose_free',
}

export enum RecipeCategory {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  APPETIZER = 'appetizer',
  SOUP = 'soup',
  SALAD = 'salad',
  MAIN_MEAT = 'main_meat',
  MAIN_FISH = 'main_fish',
  MAIN_VEGAN = 'main_vegan',
  PASTA = 'pasta',
  SIDE = 'side',
  SAUCE = 'sauce',
  BREAD = 'bread',
  DESSERT = 'dessert',
  DRINK = 'drink',
  KIDS = 'kids',
  PRESERVES = 'preserves',
  SNACK = 'snack',
}

export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

export enum Cuisine {
  POLISH = 'polish',
  ITALIAN = 'italian',
  ASIAN = 'asian',
  MEXICAN = 'mexican',
  FRENCH = 'french',
  INDIAN = 'indian',
  MEDITERRANEAN = 'mediterranean',
  AMERICAN = 'american',
  OTHER = 'other',
}

export enum Occasion {
  QUICK_DINNER = 'quick_dinner',
  PARTY = 'party',
  HOLIDAY = 'holiday',
  WEEKEND = 'weekend',
  EVERYDAY = 'everyday',
}

export enum Season {
  SPRING = 'spring',
  SUMMER = 'summer',
  AUTUMN = 'autumn',
  WINTER = 'winter',
  ALL = 'all',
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

  // Free text: the generator offers suggestions but accepts any cuisine.
  @IsOptional()
  @IsString()
  @MaxLength(50)
  cuisine?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludeIngredients?: string[];

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(480)
  totalTimeMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(240)
  cookTimeMinutes?: number;
}
