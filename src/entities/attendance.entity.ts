import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Employee } from './employee.entity';

@Entity('attendance')
@Index(['employee_id', 'work_date'])
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  employee_id: number;

  @ManyToOne(() => Employee, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ type: 'date' })
  work_date: string;

  @Column({ type: 'timestamptz' })
  time_in: Date;

  @Column({ type: 'timestamptz', nullable: true })
  time_out: Date | null;
}