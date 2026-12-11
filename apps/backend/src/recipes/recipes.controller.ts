import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedRequest } from '../auth/types/authenticated-request';
import { GenerateRecipeDto } from './dto/generate-recipe.dto';
import { RecipesService } from './recipes.service';

@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Post('generate')
  @UseGuards(JwtAuthGuard)
  generate(@Body() dto: GenerateRecipeDto, @Req() req: AuthenticatedRequest) {
    return this.recipesService.generate(dto, req.user.id);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  getHistory(
    @Req() req: AuthenticatedRequest,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '12',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;
    return this.recipesService.getHistory(req.user.id, pageNum, limitNum);
  }

  @Get('favorites')
  @UseGuards(JwtAuthGuard)
  getFavorites(
    @Req() req: AuthenticatedRequest,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '6',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 6;
    return this.recipesService.getFavorites(req.user.id, pageNum, limitNum);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.recipesService.findOne(id);
  }

  @Post(':id/save')
  @UseGuards(JwtAuthGuard)
  saveToFavorites(@Param('id') recipeId: string, @Req() req: AuthenticatedRequest) {
    return this.recipesService.saveToFavorites(req.user.id, recipeId);
  }
}
