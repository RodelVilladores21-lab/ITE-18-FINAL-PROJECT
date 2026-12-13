import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe,
  Patch, Post, Query, UseGuards, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { EmployeesService } from './employees.service';
import { EmployeeDto } from './dto/employee.dto';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class EmployeesController {
  constructor(private readonly service: EmployeesService) {}

  @Get()
  @Roles('admin', 'manager')
  findAll() { return this.service.findAll(); }

  @Post()
  @Roles('admin', 'manager')
  create(@Body() dto: EmployeeDto) { return this.service.create(dto); }

  // Attendance routes come before ':id' routes.
  @Get('attendance')
  @Roles('admin', 'manager')
  attendance(@Query('month') month?: string) { return this.service.findAttendance(month); }

  @Delete('attendance/:id')
  @Roles('admin', 'manager')
  @HttpCode(204)
  removeAttendance(@Param('id', ParseIntPipe) id: number) { return this.service.removeAttendance(id); }

  @Patch(':id')
  @Roles('admin', 'manager')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: EmployeeDto) { return this.service.update(id, dto); }

  @Delete(':id')
  @Roles('admin', 'manager')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }

  @Post(':id/time-in')
  @Roles('admin', 'manager')
  timeIn(@Param('id', ParseIntPipe) id: number) { return this.service.timeIn(id); }

  @Post(':id/time-out')
  @Roles('admin', 'manager')
  timeOut(@Param('id', ParseIntPipe) id: number) { return this.service.timeOut(id); }
}