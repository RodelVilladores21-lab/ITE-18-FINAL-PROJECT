import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryItem } from '../entities/inventory.entity';
import { Harvest } from '../entities/harvest.entity';
import { InventoryItemService } from './inventory.service';
import { InventoryItemController } from './inventory.controller';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryItem, Harvest])],
  controllers: [InventoryItemController],
  providers: [InventoryItemService],
})
export class InventoryModule {}
