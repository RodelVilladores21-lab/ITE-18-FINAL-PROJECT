import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Planting } from '../entities/planting.entity';
import { Crop } from '../entities/crop.entity';
import { PlantingService } from './plantings.service';
import { PlantingController } from './plantings.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Planting, Crop])],
  controllers: [PlantingController],
  providers: [PlantingService],
})
export class PlantingsModule {}
