import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, Min } from 'class-validator';

export class CreateHarvestDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  planting_id: number;

  @IsDateString()
  harvest_date: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantity: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  unit: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  recorded_by?: number;
}

export class UpdateHarvestDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  planting_id?: number;

  @IsOptional()
  @IsDateString()
  harvest_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  unit?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  recorded_by?: number;
}
