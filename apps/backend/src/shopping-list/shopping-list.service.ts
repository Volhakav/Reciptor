import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ShoppingListItem } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AddShoppingListItemDto, UpdateShoppingListItemDto } from './shopping-list.dto';

// Units that can be added together, expressed in their base unit (g or ml).
const UNIT_SCALES: Record<string, { base: string; factor: number }> = {
  g: { base: 'g', factor: 1 },
  kg: { base: 'g', factor: 1000 },
  ml: { base: 'ml', factor: 1 },
  l: { base: 'ml', factor: 1000 },
};

/** `amount` expressed in the `to` unit, or null when the units cannot be combined. */
function convertAmount(amount: number, from: string | null, to: string | null): number | null {
  const source = (from ?? '').trim().toLowerCase();
  const target = (to ?? '').trim().toLowerCase();
  if (source === target) return amount;

  const a = UNIT_SCALES[source];
  const b = UNIT_SCALES[target];
  return a && b && a.base === b.base ? (amount * a.factor) / b.factor : null;
}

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

    return this.prisma.$transaction(async (tx) => {
      // getList shows rows with the same name and unit as one, so move all of them.
      const rows = await tx.shoppingListItem.findMany({
        where: { listId: item.listId, productName: item.productName },
      });
      const merged = rows.filter((row) => (row.unit || '') === (item.unit || ''));
      const amounts = merged.flatMap((row) => (row.amount === null ? [] : [row.amount]));
      const total = amounts.length > 0 ? amounts.reduce((sum, value) => sum + value, 0) : null;

      // Deleting first makes a double click fail here instead of adding twice.
      const { count } = await tx.shoppingListItem.deleteMany({
        where: { id: { in: merged.map((row) => row.id) } },
      });
      if (count === 0) throw new NotFoundException('Shopping list item not found');

      const sameName = { equals: item.productName, mode: 'insensitive' as const };
      // Prefer the product the user already has in the pantry ("milk" = "Milk").
      const product =
        (await tx.product.findFirst({
          where: { name: sameName, pantryItems: { some: { userId } } },
        })) ??
        (await tx.product.findFirst({ where: { name: sameName } })) ??
        (await tx.product.create({
          data: {
            name: item.productName,
            category: null,
            defaultUnit: item.unit || null,
            aliases: [],
            isCustom: true,
          },
        }));

      const where = { userId_productId: { userId, productId: product.id } };
      const stored = await tx.pantryItem.findUnique({ where });

      if (!stored) {
        return tx.pantryItem.create({
          data: { userId, productId: product.id, amount: total, unit: item.unit },
          include: { product: true },
        });
      }

      // An unknown quantity adds nothing; a known one replaces an unknown one.
      let data = {};
      if (total !== null && stored.amount === null) {
        data = { amount: total, unit: item.unit };
      } else if (total !== null) {
        const added = convertAmount(total, item.unit, stored.unit);
        if (added === null) {
          // Throwing rolls the transaction back, so the item stays on the list.
          throw new ConflictException(
            `Cannot add ${item.unit || 'a unitless amount'} to ${stored.unit || 'a unitless amount'} of ${product.name} in the pantry. Change the unit and try again.`,
          );
        }
        data = { amount: { increment: added } };
      }

      return tx.pantryItem.update({ where, data, include: { product: true } });
    });
  }
}
