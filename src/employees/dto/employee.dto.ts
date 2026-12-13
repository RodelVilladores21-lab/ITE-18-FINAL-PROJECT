import { Type } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsNumber, IsString, MaxLength, Min } from 'class-validator';

// Used for both create and update: the frontend always sends the full form.
export class EmployeeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsEmail()
  @MaxLength(150)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  contact_no: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  monthly_salary: number;
}