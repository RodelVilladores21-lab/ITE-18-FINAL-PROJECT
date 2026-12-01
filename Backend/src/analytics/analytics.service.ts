import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Farm } from '../entities/farm.entity';
import { Crop } from '../entities/crop.entity';
import { Planting } from '../entities/planting.entity';
import { Harvest } from '../entities/harvest.entity';
import { InventoryItem } from '../entities/inventory.entity';
import { Activity } from '../entities/activity.entity';
import { CurrentUser } from '../common/current-user.interface';
import { FarmAccessService } from '../common/farm-access.service';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Farm) private farms: Repository<Farm>,
    @InjectRepository(Crop) private crops: Repository<Crop>,
    @InjectRepository(Planting) private plantings: Repository<Planting>,
    @InjectRepository(Harvest) private harvests: Repository<Harvest>,
    @InjectRepository(InventoryItem) private inventory: Repository<InventoryItem>,
    @InjectRepository(Activity) private activities: Repository<Activity>,
    private farmAccess: FarmAccessService,
  ) {}

  async dashboard(user: CurrentUser) {
    const farmIds = await this.farmAccess.getAccessibleFarmIds(user);
    const cropCount = await this.crops.count();

    if (farmIds !== null && farmIds.length === 0) {
      return {
        farms: 0,
        crops: cropCount,
        plantings: 0,
        active_plantings: 0,
        harvest_records: 0,
        total_harvest_quantity: 0,
        inventory_items: 0,
        activities: 0,
        low_stock_items: 0,
        plantings_by_status: [],
      };
    }

    if (farmIds === null) {
      const [
        farmCount,
        plantingCount,
        activePlantings,
        harvestCount,
        inventoryCount,
        activityCount,
        lowStock,
        harvestTotal,
        statusCounts,
      ] = await Promise.all([
        this.farms.count(),
        this.plantings.count(),
        this.plantings.count({ where: { status: 'growing' } }),
        this.harvests.count(),
        this.inventory.count(),
        this.activities.count(),
        this.inventory.createQueryBuilder('i').where('i.quantity <= i.low_stock_threshold').getCount(),
        this.harvests.createQueryBuilder('h').select('COALESCE(SUM(h.quantity),0)', 'total').getRawOne(),
        this.plantings
          .createQueryBuilder('p')
          .select('p.status', 'status')
          .addSelect('COUNT(*)', 'count')
          .groupBy('p.status')
          .getRawMany(),
      ]);

      return {
        farms: farmCount,
        crops: cropCount,
        plantings: plantingCount,
        active_plantings: activePlantings,
        harvest_records: harvestCount,
        total_harvest_quantity: Number(harvestTotal?.total ?? 0),
        inventory_items: inventoryCount,
        activities: activityCount,
        low_stock_items: lowStock,
        plantings_by_status: statusCounts,
      };
    }

    const [
      farmCount,
      plantingCount,
      activePlantings,
      harvestStats,
      inventoryCount,
      activityCount,
      lowStock,
      statusCounts,
    ] = await Promise.all([
      this.farms.count({ where: { id: In(farmIds) } }),
      this.plantings.count({ where: { farm_id: In(farmIds) } }),
      this.plantings.count({ where: { farm_id: In(farmIds), status: 'growing' } }),
      this.harvests
        .createQueryBuilder('h')
        .innerJoin(Planting, 'p', 'p.id = h.planting_id')
        .where('p.farm_id IN (:...farmIds)', { farmIds })
        .select('COUNT(*)', 'count')
        .addSelect('COALESCE(SUM(h.quantity),0)', 'total')
        .getRawOne(),
      this.inventory.count({ where: { farm_id: In(farmIds) } }),
      this.activities.count({ where: { farm_id: In(farmIds) } }),
      this.inventory
        .createQueryBuilder('i')
        .where('i.farm_id IN (:...farmIds)', { farmIds })
        .andWhere('i.quantity <= i.low_stock_threshold')
        .getCount(),
      this.plantings
        .createQueryBuilder('p')
        .where('p.farm_id IN (:...farmIds)', { farmIds })
        .select('p.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .groupBy('p.status')
        .getRawMany(),
    ]);

    return {
      farms: farmCount,
      crops: cropCount,
      plantings: plantingCount,
      active_plantings: activePlantings,
      harvest_records: Number(harvestStats?.count ?? 0),
      total_harvest_quantity: Number(harvestStats?.total ?? 0),
      inventory_items: inventoryCount,
      activities: activityCount,
      low_stock_items: lowStock,
      plantings_by_status: statusCounts,
    };
  }
}
