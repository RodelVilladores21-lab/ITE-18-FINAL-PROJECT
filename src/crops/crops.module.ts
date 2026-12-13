import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Crop } from '../entities/crop.entity';
import { CropType } from '../entities/crop-type.entity';
import { CropService } from './crops.service';
import { CropController } from './crops.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Crop, CropType])],
  controllers: [CropController],
  providers: [CropService],
})
export class CropsModule {}
