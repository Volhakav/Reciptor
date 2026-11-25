import { Controller, Get, Post, Patch, Delete, Body, Param, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PantryService } from './pantry.service';
import { AddPantryItemDto, UpdatePantryItemDto } from './dto/pantry.dto';

@Controller('pantry')
@UseGuards(JwtAuthGuard)
export class PantryController {
  constructor(private readonly pantryService: PantryService) {}

  @Get()
  getAll(@Req() req: any) {
    return this.pantryService.getAll(req.user.id);
  }

  @Post()
  add(@Req() req: any, @Body() dto: AddPantryItemDto) {
    return this.pantryService.add(req.user.id, dto);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdatePantryItemDto) {
    return this.pantryService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.pantryService.remove(req.user.id, id);
  }
}
