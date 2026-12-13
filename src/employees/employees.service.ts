import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, IsNull, Repository } from 'typeorm';
import { Employee } from '../entities/employee.entity';
import { Attendance } from '../entities/attendance.entity';
import { EmployeeDto } from './dto/employee.dto';

const TIME_ZONE = 'Asia/Manila';

// "YYYY-MM-DD" in Manila time. toISOString() would give the UTC date,
// which is the previous day for any time before 8:00 AM Manila.
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: TIME_ZONE });

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee) private readonly employees: Repository<Employee>,
    @InjectRepository(Attendance) private readonly attendance: Repository<Attendance>,
  ) {}

  findAll() {
    return this.employees.find({ order: { name: 'ASC' } });
  }

  create(dto: EmployeeDto) {
    return this.employees.save(this.employees.create(dto));
  }

  async update(id: number, dto: EmployeeDto) {
    const emp = await this.employees.findOneBy({ id });
    if (!emp) throw new NotFoundException('Employee not found');
    Object.assign(emp, dto);
    return this.employees.save(emp);
  }

  async remove(id: number) {
    const result = await this.employees.delete(id);
    if (!result.affected) throw new NotFoundException('Employee not found');
  }

  /* ---------- attendance ---------- */

  findAttendance(month?: string) {
    if (month) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new BadRequestException('month must be YYYY-MM');
      }
      const [y, m] = month.split('-').map(Number);
      const lastDay = new Date(y, m, 0).getDate();
      return this.attendance.find({
        where: { work_date: Between(`${month}-01`, `${month}-${String(lastDay).padStart(2, '0')}`) },
        order: { time_in: 'DESC' },
      });
    }
    return this.attendance.find({ order: { time_in: 'DESC' } });
  }

  private async assertEmployee(id: number) {
    if (!(await this.employees.existsBy({ id }))) {
      throw new NotFoundException('Employee not found');
    }
  }

  async timeIn(employeeId: number) {
    await this.assertEmployee(employeeId);
    const open = await this.attendance.findOne({
      where: { employee_id: employeeId, time_out: IsNull() },
    });
    if (open) throw new BadRequestException('Employee is already timed in');

    return this.attendance.save(
      this.attendance.create({
        employee_id: employeeId,
        work_date: today(),
        time_in: new Date(),
        time_out: null,
      }),
    );
  }

  async timeOut(employeeId: number) {
    await this.assertEmployee(employeeId);
    const open = await this.attendance.findOne({
      where: { employee_id: employeeId, time_out: IsNull() },
      order: { time_in: 'DESC' },
    });
    if (!open) throw new BadRequestException('Employee is not timed in');
    open.time_out = new Date();
    return this.attendance.save(open);
  }

  async removeAttendance(id: number) {
    const result = await this.attendance.delete(id);
    if (!result.affected) throw new NotFoundException('Attendance record not found');
  }
}