import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { RegisterDto } from '../../src/auth/dto/register.dto';
import { LoginDto } from '../../src/auth/dto/login.dto';
import { ChangePasswordDto } from '../../src/auth/dto/change-password.dto';
import { GenerateRecipeDto } from '../../src/recipes/dto/generate-recipe.dto';
import { ListRecipesQueryDto } from '../../src/recipes/dto/list-recipes.dto';

// Same options as the global ValidationPipe in app.setup.ts.
const errorsFor = <T extends object>(cls: new () => T, plain: object) =>
  validateSync(plainToInstance(cls, plain), { whitelist: true }).flatMap((e) =>
    Object.keys(e.constraints ?? {}).map((c) => `${e.property}:${c}`),
  );
const properties = (errors: string[]) => errors.map((e) => e.split(':')[0]);

describe('RegisterDto', () => {
  const valid = {
    firstName: 'Anna',
    lastName: 'Nowak',
    email: 'anna@example.com',
    password: 'Passw0rdOK',
    gender: 'female',
  };

  it('accepts the payload the registration form sends (no age)', () => {
    expect(
      errorsFor(RegisterDto, { ...valid, phone: '123456789', birthDate: '1990-05-01' }),
    ).toEqual([]);
  });

  it('rejects a bad email and a weak password', () => {
    const errors = properties(errorsFor(RegisterDto, { ...valid, email: 'nope', password: 'abc' }));
    expect(errors).toContain('email');
    expect(errors).toContain('password');
  });

  it('requires upper case, lower case and a digit', () => {
    expect(errorsFor(RegisterDto, { ...valid, password: 'alllowercase1' })).not.toEqual([]);
    expect(errorsFor(RegisterDto, { ...valid, password: 'NoDigitsHere' })).not.toEqual([]);
  });

  it('rejects an invalid birth date', () => {
    expect(properties(errorsFor(RegisterDto, { ...valid, birthDate: 'yesterday' }))).toContain(
      'birthDate',
    );
  });
});

describe('LoginDto / ChangePasswordDto', () => {
  it('login requires email and password of at least 8 characters', () => {
    expect(errorsFor(LoginDto, { email: 'a@b.co', password: 'Passw0rdOK' })).toEqual([]);
    expect(errorsFor(LoginDto, { email: 'a@b.co', password: 'short' })).not.toEqual([]);
  });

  it('change-password enforces strength on the new password only', () => {
    expect(
      errorsFor(ChangePasswordDto, { currentPassword: 'x', newPassword: 'Passw0rdOK' }),
    ).toEqual([]);
    expect(
      properties(errorsFor(ChangePasswordDto, { currentPassword: 'x', newPassword: 'weak' })),
    ).toContain('newPassword');
  });
});

describe('GenerateRecipeDto', () => {
  const valid = { ingredients: ['egg', 'rice'], dietType: 'balanced', servings: 2 };

  it('accepts the generator form payload', () => {
    expect(
      errorsFor(GenerateRecipeDto, {
        ...valid,
        category: 'dinner',
        maxTimeMinutes: 30,
        cuisine: 'thai fusion',
        excludeIngredients: ['peanut'],
      }),
    ).toEqual([]);
  });

  it('rejects an unknown diet and out-of-range servings', () => {
    const errors = properties(
      errorsFor(GenerateRecipeDto, { ...valid, dietType: 'carnivore', servings: 99 }),
    );
    expect(errors).toContain('dietType');
    expect(errors).toContain('servings');
  });

  it('rejects non-string ingredients and an unknown category', () => {
    const errors = properties(
      errorsFor(GenerateRecipeDto, { ...valid, ingredients: [1], category: 'brunch' }),
    );
    expect(errors).toContain('ingredients');
    expect(errors).toContain('category');
  });
});

describe('ListRecipesQueryDto', () => {
  const parse = (plain: Record<string, unknown>) => plainToInstance(ListRecipesQueryDto, plain);

  it('converts query strings to numbers and lists', () => {
    const dto = parse({
      page: '2',
      limit: '9',
      tags: 'vegan, quick',
      difficulty: 'easy,medium',
      maxTime: '30',
    });
    expect(validateSync(dto)).toEqual([]);
    expect(dto.page).toBe(2);
    expect(dto.limit).toBe(9);
    expect(dto.tags).toEqual(['vegan', 'quick']);
    expect(dto.difficulty).toEqual(['easy', 'medium']);
    expect(dto.maxTime).toBe(30);
  });

  it('treats empty values as "no filter"', () => {
    const dto = parse({ maxTime: '', minMatch: '', category: '', sortBy: '' });
    expect(validateSync(dto)).toEqual([]);
    expect(dto.maxTime).toBeUndefined();
    expect(dto.sortBy).toBeUndefined();
  });

  it.each([
    ['page=0', { page: '0' }],
    ['page=-5', { page: '-5' }],
    ['limit=51', { limit: '51' }],
    ['limit=abc', { limit: 'abc' }],
    ['minMatch=101', { minMatch: '101' }],
    ['sortBy=hack', { sortBy: 'hack' }],
  ])('rejects %s', (_label, query) => {
    expect(validateSync(parse(query)).length).toBeGreaterThan(0);
  });
});
