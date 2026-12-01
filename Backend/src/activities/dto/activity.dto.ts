import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';

export class CreateActivityDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  farm_id: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  planting_id?: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  activity_type: string;

  @IsDateString()
  activity_date: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  recorded_by?: number;
}

export class UpdateActivityDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  farm_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  planting_id?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  activity_type?: string;

  @IsOptional()
  @IsDateString()
  activity_date?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  recorded_by?: number;
}
