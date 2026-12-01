import { Type } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsPositive, IsString, Min } from 'class-validator';

export class CreatePlantingDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  farm_id: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  crop_id: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  planted_area_hectares: number;

  @IsDateString()
  planting_date: string;

  @IsOptional()
  @IsDateString()
  expected_harvest_date?: string;

  @IsOptional()
  @IsIn(['planned', 'growing', 'harvested', 'cancelled'])
  status?: 'planned' | 'growing' | 'harvested' | 'cancelled';

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdatePlantingDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  farm_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  crop_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  planted_area_hectares?: number;

  @IsOptional()
  @IsDateString()
  planting_date?: string;

  @IsOptional()
  @IsDateString()
  expected_harvest_date?: string;

  @IsOptional()
  @IsIn(['planned', 'growing', 'harvested', 'cancelled'])
  status?: 'planned' | 'growing' | 'harvested' | 'cancelled';

  @IsOptional()
  @IsString()
  notes?: string;
}
