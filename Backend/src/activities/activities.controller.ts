import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ActivityService } from './activities.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CreateActivityDto, UpdateActivityDto } from './dto/activity.dto';

@Controller('activities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ActivityController {
  constructor(private service: ActivityService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.user);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.service.findOne(id, req.user);
  }

  @Post()
  @Roles('admin', 'manager', 'worker')
  create(@Body() dto: CreateActivityDto, @Req() req: any) {
    return this.service.create(dto, req.user);
  }

  @Patch(':id')
  @Roles('admin', 'manager', 'worker')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateActivityDto, @Req() req: any) {
    return this.service.update(id, dto, req.user);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
