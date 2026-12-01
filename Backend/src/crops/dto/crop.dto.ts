import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';

export class CreateCropDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  variety?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  crop_type_id?: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCropDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  variety?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  crop_type_id?: number;

  @IsOptional()
  @IsString()
  description?: string;
}
