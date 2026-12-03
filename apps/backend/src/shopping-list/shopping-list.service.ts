import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  AddShoppingListItemDto,
  CreateShoppingListDto,
  UpdateShoppingListItemDto,
} from './shopping-list.dto';

@Injectable()
export class ShoppingListService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateDefaultList(userId: string) {
    let list = await this.prisma.shoppingList.findFirst({
      where: { userId },
      include: { items: true },
    });

    if (!list) {
      list = await this.prisma.shoppingList.create({
        data: {
          userId,
          name: 'Moja lista zakupów',
          items: { create: [] },
        },
        include: { items: true },
      });
    }

    return list;
  }

  async getList(userId: string) {
    return this.getOrCreateDefaultList(userId);
  }

  async addItem(userId: string, dto: AddShoppingListItemDto) {
    const list = await this.getOrCreateDefaultList(userId);

    return this.prisma.shoppingListItem.create({
      data: {
        listId: list.id,
        productName: dto.productName,
        amount: dto.amount ?? null,
        unit: dto.unit ?? null,
        checked: dto.checked ?? false,
      },
    });
  }

  async updateItem(userId: string, itemId: string, dto: UpdateShoppingListItemDto) {
    const item = await this.prisma.shoppingListItem.findUnique({
      where: { id: itemId },
      include: { list: true },
    });

    if (!item) throw new NotFoundException('Shopping list item not found');
    if (item.list.userId !== userId) throw new NotFoundException('Forbidden');

    return this.prisma.shoppingListItem.update({
      where: { id: itemId },
      data: {
        ...(dto.productName !== undefined && { productName: dto.productName }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.unit !== undefined && { unit: dto.unit }),
        ...(dto.checked !== undefined && { checked: dto.checked }),
      },
    });
  }

  async removeItem(userId: string, itemId: string) {
    const item = await this.prisma.shoppingListItem.findUnique({
      where: { id: itemId },
      include: { list: true },
    });

    if (!item) throw new NotFoundException('Shopping list item not found');
    if (item.list.userId !== userId) throw new NotFoundException('Forbidden');

    return this.prisma.shoppingListItem.delete({ where: { id: itemId } });
  }

  async toggleItem(userId: string, itemId: string) {
    const item = await this.prisma.shoppingListItem.findUnique({
      where: { id: itemId },
      include: { list: true },
    });

    if (!item) throw new NotFoundException('Shopping list item not found');
    if (item.list.userId !== userId) throw new NotFoundException('Forbidden');

    return this.prisma.shoppingListItem.update({
      where: { id: itemId },
      data: { checked: !item.checked },
    });
  }

  async clearList(userId: string) {
    const list = await this.getOrCreateDefaultList(userId);

    return this.prisma.shoppingListItem.deleteMany({
      where: { listId: list.id },
    });
  }
}
