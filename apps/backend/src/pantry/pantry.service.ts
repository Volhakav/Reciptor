import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddPantryItemDto, UpdatePantryItemDto } from './dto/pantry.dto';

@Injectable()
export class PantryService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(userId: string) {
    return this.prisma.pantryItem.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async add(userId: string, dto: AddPantryItemDto) {
    const product = await this.prisma.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Product not found');

    return this.prisma.pantryItem.upsert({
      where: { userId_productId: { userId, productId: dto.productId } },
      update: {
        amount: dto.amount ?? null,
        unit: dto.unit ?? null,
        notes: dto.notes ?? null,
      },
      create: {
        userId,
        productId: dto.productId,
        amount: dto.amount ?? null,
        unit: dto.unit ?? null,
        notes: dto.notes ?? null,
      },
      include: { product: true },
    });
  }

  async update(userId: string, id: string, dto: UpdatePantryItemDto) {
    const item = await this.prisma.pantryItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Pantry item not found');
    if (item.userId !== userId) throw new ForbiddenException();

    return this.prisma.pantryItem.update({
      where: { id },
      data: {
        amount: dto.amount !== undefined ? dto.amount : item.amount,
        unit: dto.unit !== undefined ? dto.unit : item.unit,
        notes: dto.notes !== undefined ? dto.notes : item.notes,
      },
      include: { product: true },
    });
  }

  async remove(userId: string, id: string) {
    const item = await this.prisma.pantryItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Pantry item not found');
    if (item.userId !== userId) throw new ForbiddenException();

    await this.prisma.pantryItem.delete({ where: { id } });
    return { success: true };
  }
}
