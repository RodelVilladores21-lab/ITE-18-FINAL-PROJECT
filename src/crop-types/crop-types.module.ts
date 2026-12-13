import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CropType } from '../entities/crop-type.entity';
import { CropTypeService } from './crop-types.service';
import { CropTypeController } from './crop-types.controller';
import { RolesGuard } from '../common/roles.guard';
@Module({imports:[TypeOrmModule.forFeature([CropType])],controllers:[CropTypeController],providers:[CropTypeService,RolesGuard]}) export class CropTypesModule {}
