import { Body, Controller, Get, Post, Patch, Delete, Req, UseGuards, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedRequest } from '../auth/types/authenticated-request';
import { ShoppingListService } from './shopping-list.service';
import { AddShoppingListItemDto, UpdateShoppingListItemDto } from './shopping-list.dto';

@Controller('shopping-list')
@UseGuards(JwtAuthGuard)
export class ShoppingListController {
  constructor(private readonly shoppingListService: ShoppingListService) {}

  @Get()
  getList(@Req() req: AuthenticatedRequest) {
    return this.shoppingListService.getList(req.user.id);
  }

  @Post('items')
  addItem(@Req() req: AuthenticatedRequest, @Body() dto: AddShoppingListItemDto) {
    return this.shoppingListService.addItem(req.user.id, dto);
  }

  @Patch('items/:id')
  updateItem(
    @Req() req: AuthenticatedRequest,
    @Param('id') itemId: string,
    @Body() dto: UpdateShoppingListItemDto,
  ) {
    return this.shoppingListService.updateItem(req.user.id, itemId, dto);
  }

  @Patch('items/:id/toggle')
  toggleItem(@Req() req: AuthenticatedRequest, @Param('id') itemId: string) {
    return this.shoppingListService.toggleItem(req.user.id, itemId);
  }

  @Delete('items/:id')
  removeItem(@Req() req: AuthenticatedRequest, @Param('id') itemId: string) {
    return this.shoppingListService.removeItem(req.user.id, itemId);
  }

  @Delete()
  clearList(@Req() req: AuthenticatedRequest) {
    return this.shoppingListService.clearList(req.user.id);
  }

  @Post('items/:id/move-to-pantry')
  moveToPantry(@Req() req: AuthenticatedRequest, @Param('id') itemId: string) {
    return this.shoppingListService.moveItemToPantry(req.user.id, itemId);
  }
}
