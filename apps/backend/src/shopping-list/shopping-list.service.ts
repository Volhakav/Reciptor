import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ShoppingListItem } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AddShoppingListItemDto, UpdateShoppingListItemDto } from './shopping-list.dto';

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
    const list = await this.getOrCreateDefaultList(userId);

    // Sumuj te same produkty (po nazwie i jednostce)
    const merged = list.items.reduce<Record<string, ShoppingListItem>>((acc, item) => {
      const key = `${item.productName}|${item.unit || ''}`;
      if (!acc[key]) {
        acc[key] = { ...item, amount: item.amount ?? 0 };
      } else {
        acc[key].amount = (acc[key].amount || 0) + (item.amount || 0);
        acc[key].checked = acc[key].checked || item.checked;
      }
      return acc;
    }, {});

    list.items = Object.values(merged);
    return list;
  }

  async addItem(userId: string, dto: AddShoppingListItemDto) {
    const list = await this.getOrCreateDefaultList(userId);

    const productName = String(dto.productName ?? '').trim();
    if (!productName) throw new BadRequestException('Product name is required');

    const parsedAmount =
      dto.amount === null || dto.amount === undefined ? null : Number(dto.amount);
    const amount = Number.isFinite(parsedAmount as number) ? (parsedAmount as number) : null;
    const unit = dto.unit ? String(dto.unit).trim() : null;

    // Merge with an existing unchecked row for the same product and unit instead
    // of stacking duplicate entries on every click.
    const existing = await this.prisma.shoppingListItem.findFirst({
      where: {
        listId: list.id,
        productName: { equals: productName, mode: 'insensitive' },
        unit: unit ?? null,
        checked: false,
      },
    });

    if (existing) {
      return this.prisma.shoppingListItem.update({
        where: { id: existing.id },
        data: {
          amount: amount === null ? existing.amount : (existing.amount ?? 0) + amount,
        },
      });
    }

    return this.prisma.shoppingListItem.create({
      data: {
        listId: list.id,
        productName,
        amount,
        unit,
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

  async moveItemToPantry(userId: string, itemId: string) {
    const item = await this.prisma.shoppingListItem.findUnique({
      where: { id: itemId },
      include: { list: true },
    });

    if (!item) throw new NotFoundException('Shopping list item not found');
    if (item.list.userId !== userId) throw new NotFoundException('Forbidden');

    // Znajdź lub stwórz produkt w bazie
    let product = await this.prisma.product.findFirst({
      where: { name: item.productName },
    });

    if (!product) {
      product = await this.prisma.product.create({
        data: {
          name: item.productName,
          category: null,
          defaultUnit: item.unit || null,
          aliases: [],
          isCustom: true,
        },
      });
    }

    // Dodaj lub zaktualizuj w spiżarni
    const pantryItem = await this.prisma.pantryItem.upsert({
      where: { userId_productId: { userId, productId: product.id } },
      update: {
        amount: item.amount ?? null,
        unit: item.unit ?? null,
      },
      create: {
        userId,
        productId: product.id,
        amount: item.amount ?? null,
        unit: item.unit ?? null,
      },
      include: { product: true },
    });

    // Usuń z listy zakupów
    await this.prisma.shoppingListItem.delete({ where: { id: itemId } });

    return pantryItem;
  }
}
