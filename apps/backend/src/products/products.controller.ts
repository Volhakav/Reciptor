import { Controller, Get, Post, Query, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  search(@Query('q') q: string, @Query('limit') limit?: string) {
    const lim = limit ? parseInt(limit, 10) : 10;
    return this.productsService.search(q || '', lim);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() body: { name: string; category?: string; defaultUnit?: string }) {
    return this.productsService.create(body.name, body.category, body.defaultUnit);
  }
}
