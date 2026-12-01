import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Activity } from '../entities/activity.entity';
import { Planting } from '../entities/planting.entity';
import { ActivityService } from './activities.service';
import { ActivityController } from './activities.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Activity, Planting])],
  controllers: [ActivityController],
  providers: [ActivityService],
})
export class ActivitiesModule {}
