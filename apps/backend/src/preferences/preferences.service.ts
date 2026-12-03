import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdatePreferencesDto } from './preferences.dto';

@Injectable()
export class PreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreate(userId: string) {
    let prefs = await this.prisma.userPreferences.findUnique({
      where: { userId },
    });

    if (!prefs) {
      prefs = await this.prisma.userPreferences.create({
        data: {
          userId,
          dietType: null,
          allergens: [],
          excludedIngredients: [],
          cuisinePreferences: [],
        },
      });
    }

    return prefs;
  }

  async update(userId: string, dto: UpdatePreferencesDto) {
    await this.getOrCreate(userId);

    const updated = await this.prisma.userPreferences.update({
      where: { userId },
      data: {
        ...(dto.dietType !== undefined && { dietType: dto.dietType }),
        ...(dto.allergens !== undefined && { allergens: dto.allergens }),
        ...(dto.excludedIngredients !== undefined && {
          excludedIngredients: dto.excludedIngredients,
        }),
        ...(dto.cuisinePreferences !== undefined && {
          cuisinePreferences: dto.cuisinePreferences,
        }),
      },
    });

    return updated;
  }

  async delete(userId: string) {
    return this.prisma.userPreferences.delete({ where: { userId } });
  }
}
