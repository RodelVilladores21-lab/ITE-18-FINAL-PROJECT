import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { InventoryItem } from '../entities/inventory.entity';
import { Harvest } from '../entities/harvest.entity';
import { CurrentUser } from '../common/current-user.interface';
import { FarmAccessService } from '../common/farm-access.service';
import { CreateInventoryDto, UpdateInventoryDto } from './dto/inventory.dto';

@Injectable()
export class InventoryItemService {
  constructor(
    @InjectRepository(InventoryItem) private repo: Repository<InventoryItem>,
    @InjectRepository(Harvest) private harvests: Repository<Harvest>,
    private farmAccess: FarmAccessService,
  ) {}

  async findAll(user: CurrentUser) {
    const farmIds = await this.farmAccess.getAccessibleFarmIds(user);
    if (farmIds === null) return this.repo.find();
    if (farmIds.length === 0) return [];
    return this.repo.find({ where: { farm_id: In(farmIds) } });
  }

  async findOne(id: number, user: CurrentUser) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Inventory item not found');
    await this.farmAccess.requireFarmAccess(user, item.farm_id);
    return item;
  }

  async create(dto: CreateInventoryDto, user: CurrentUser) {
    await this.farmAccess.requireFarmManagement(user, dto.farm_id);
    if (dto.harvest_id !== undefined) {
      const harvest = await this.harvests.findOne({ where: { id: dto.harvest_id } });
      if (!harvest) throw new NotFoundException('Harvest not found');
    }
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateInventoryDto, user: CurrentUser) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Inventory item not found');
    await this.farmAccess.requireFarmManagement(user, item.farm_id);

    if (dto.farm_id !== undefined && dto.farm_id !== item.farm_id) {
      await this.farmAccess.requireFarmManagement(user, dto.farm_id);
    }
    if (dto.harvest_id !== undefined) {
      const harvest = await this.harvests.findOne({ where: { id: dto.harvest_id } });
      if (!harvest) throw new NotFoundException('Harvest not found');
    }
    if (Object.keys(dto).length > 0) {
      await this.repo.update(id, dto);
    }
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Inventory item not found');
    await this.repo.remove(item);
    return { message: 'Record deleted' };
  }
}
