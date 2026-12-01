import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { FarmMemberService } from './farm-members.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CreateFarmMemberDto, UpdateFarmMemberDto } from './dto/farm-member.dto';

@Controller('farm-members')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FarmMemberController {
  constructor(private service: FarmMemberService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.user);
  }

  @Post()
  @Roles('admin', 'manager')
  create(@Body() dto: CreateFarmMemberDto, @Req() req: any) {
    return this.service.create(dto, req.user);
  }

  @Patch(':farmId/:userId')
  @Roles('admin', 'manager')
  updatePair(
    @Param('farmId', ParseIntPipe) farmId: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Body() dto: UpdateFarmMemberDto,
    @Req() req: any,
  ) {
    return this.service.updatePair(farmId, userId, dto, req.user);
  }

  @Delete(':farmId/:userId')
  @Roles('admin', 'manager')
  removePair(
    @Param('farmId', ParseIntPipe) farmId: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Req() req: any,
  ) {
    return this.service.removePair(farmId, userId, req.user);
  }
}
