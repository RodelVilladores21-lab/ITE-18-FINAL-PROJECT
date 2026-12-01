import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {Farm} from '../entities/farm.entity';
import {Crop} from '../entities/crop.entity';
import {Planting} from '../entities/planting.entity';
import {Harvest} from '../entities/harvest.entity';
import {InventoryItem} from '../entities/inventory.entity';
import {Activity} from '../entities/activity.entity';
import {AnalyticsService} from './analytics.service';
import {AnalyticsController} from './analytics.controller';

@Module({imports:[TypeOrmModule.forFeature(
    [Farm,
     Crop,
     Planting,
     Harvest,
     InventoryItem,
     Activity])],
controllers:[AnalyticsController],
providers:[AnalyticsService]})
export class AnalyticsModule{}
