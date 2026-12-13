import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, Min } from 'class-validator';

export class CreateFarmDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  area_hectares?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  owner_user_id?: number;
}

export class UpdateFarmDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  area_hectares?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  owner_user_id?: number;
}
