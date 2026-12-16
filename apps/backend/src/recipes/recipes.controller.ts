import { Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedRequest } from '../auth/types/authenticated-request';
import { GenerateRecipeDto } from './dto/generate-recipe.dto';
import { RecipesService } from './recipes.service';

import { ListRecipesQueryDto } from './dto/list-recipes.dto';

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
  getHistory(@Req() req: AuthenticatedRequest, @Query() query: ListRecipesQueryDto) {
    return this.recipesService.getHistory(req.user.id, query);
  }

  @Get('favorites')
  @UseGuards(JwtAuthGuard)
  getFavorites(@Req() req: AuthenticatedRequest, @Query() query: ListRecipesQueryDto) {
    return this.recipesService.getFavorites(req.user.id, query);
  }

  @Get('favorites/categories')
  @UseGuards(JwtAuthGuard)
  getFavoriteCategories(@Req() req: AuthenticatedRequest) {
    return this.recipesService.getFavoriteCategories(req.user.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.recipesService.findOne(id, req.user.id);
  }

  @Post(':id/save')
  @UseGuards(JwtAuthGuard)
  saveToFavorites(@Param('id') recipeId: string, @Req() req: AuthenticatedRequest) {
    return this.recipesService.saveToFavorites(req.user.id, recipeId);
  }

  @Delete(':id/save')
  @UseGuards(JwtAuthGuard)
  removeFromFavorites(@Param('id') recipeId: string, @Req() req: AuthenticatedRequest) {
    return this.recipesService.removeFromFavorites(req.user.id, recipeId);
  }
}
