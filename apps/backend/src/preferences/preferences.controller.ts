import { Body, Controller, Get, Put, Delete, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedRequest } from '../auth/types/authenticated-request';
import { PreferencesService } from './preferences.service';
import { UpdatePreferencesDto } from './preferences.dto';

@Controller('preferences')
@UseGuards(JwtAuthGuard)
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Get()
  get(@Req() req: AuthenticatedRequest) {
    return this.preferencesService.getOrCreate(req.user.id);
  }

  @Put()
  update(@Req() req: AuthenticatedRequest, @Body() dto: UpdatePreferencesDto) {
    return this.preferencesService.update(req.user.id, dto);
  }

  @Delete()
  remove(@Req() req: AuthenticatedRequest) {
    return this.preferencesService.delete(req.user.id);
  }
}
