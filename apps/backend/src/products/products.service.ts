import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async search(q: string, limit = 10) {
    const query = (q || '').trim();
    if (query.length < 2) return [];
    return this.prisma.product.findMany({
      where: {
        OR: [{ name: { contains: query, mode: 'insensitive' } }, { aliases: { has: query } }],
      },
      orderBy: { name: 'asc' },
      take: Math.min(limit, 30),
    });
  }

  async create(name: string, category?: string, defaultUnit?: string) {
    const trimmed = name.trim();
    return this.prisma.product.upsert({
      where: { name: trimmed },
      update: {},
      create: {
        name: trimmed,
        category: category || null,
        defaultUnit: defaultUnit || null,
        isCustom: true,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.product.findUnique({ where: { id } });
  }
}
