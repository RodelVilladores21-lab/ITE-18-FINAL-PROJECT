import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Farm } from '../entities/farm.entity';
import { User } from '../entities/user.entity';
import { FarmService } from './farms.service';
import { FarmController } from './farms.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Farm, User])],
  controllers: [FarmController],
  providers: [FarmService],
})
export class FarmsModule {}
