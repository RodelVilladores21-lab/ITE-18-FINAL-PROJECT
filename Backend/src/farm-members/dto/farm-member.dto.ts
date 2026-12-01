import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsPositive } from 'class-validator';

export class CreateFarmMemberDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  farm_id: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  user_id: number;

  @IsOptional()
  @IsBoolean()
  can_record_harvest?: boolean;
}

export class UpdateFarmMemberDto {
  @IsBoolean()
  can_record_harvest: boolean;
}
