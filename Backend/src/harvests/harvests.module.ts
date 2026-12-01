import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Harvest } from '../entities/harvest.entity';
import { Planting } from '../entities/planting.entity';
import { HarvestService } from './harvests.service';
import { HarvestController } from './harvests.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Harvest, Planting])],
  controllers: [HarvestController],
  providers: [HarvestService],
})
export class HarvestsModule {}
