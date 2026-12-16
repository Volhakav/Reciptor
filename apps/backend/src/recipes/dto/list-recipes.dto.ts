import { Transform } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export const RECIPE_SORT_OPTIONS = ['newest', 'match', 'time', 'difficulty', 'name'] as const;
export type RecipeSortBy = (typeof RECIPE_SORT_OPTIONS)[number];

// Accepts "a,b,c" (how the frontend sends lists) or a repeated query param.
const toList = ({ value }: { value: unknown }): string[] | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const raw = Array.isArray(value) ? value : String(value).split(',');
  return raw.map((v) => String(v).trim()).filter(Boolean);
};

// Empty query values (e.g. `maxTime=`) mean "no filter", not 0.
const emptyToUndefined = ({ value }: { value: unknown }) => (value === '' ? undefined : value);

// Same for numbers: '' -> undefined, otherwise Number(value) (NaN is then rejected by @IsInt).
const toNumber = ({ value }: { value: unknown }) =>
  value === '' || value === undefined ? undefined : Number(value);

export class ListRecipesQueryDto {
  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  category?: string;

  @IsOptional()
  @Transform(toList)
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @Transform(toList)
  @IsArray()
  @IsString({ each: true })
  difficulty?: string[];

  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(1)
  maxTime?: number;

  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(0)
  @Max(100)
  minMatch?: number;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(RECIPE_SORT_OPTIONS)
  sortBy?: RecipeSortBy;
}
