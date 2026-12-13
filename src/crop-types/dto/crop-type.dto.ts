import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCropTypeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCropTypeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
