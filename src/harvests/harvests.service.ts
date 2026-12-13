import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Harvest } from '../entities/harvest.entity';
import { Planting } from '../entities/planting.entity';
import { CurrentUser } from '../common/current-user.interface';
import { FarmAccessService } from '../common/farm-access.service';
import { CreateHarvestDto, UpdateHarvestDto } from './dto/harvest.dto';

@Injectable()
export class HarvestService {
  constructor(
    @InjectRepository(Harvest) private repo: Repository<Harvest>,
    @InjectRepository(Planting) private plantings: Repository<Planting>,
    private farmAccess: FarmAccessService,
  ) {}

  async findAll(user: CurrentUser) {
    const farmIds = await this.farmAccess.getAccessibleFarmIds(user);
    if (farmIds === null) return this.repo.find();
    if (farmIds.length === 0) return [];
    return this.repo
      .createQueryBuilder('h')
      .innerJoin(Planting, 'p', 'p.id = h.planting_id')
      .where('p.farm_id IN (:...farmIds)', { farmIds })
      .getMany();
  }

  async findOne(id: number, user: CurrentUser) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Harvest not found');
    const planting = await this.plantings.findOne({ where: { id: item.planting_id } });
    if (planting) {
      await this.farmAccess.requireFarmAccess(user, planting.farm_id);
    }
    return item;
  }

  async create(dto: CreateHarvestDto, user: CurrentUser) {
    const planting = await this.plantings.findOne({ where: { id: dto.planting_id } });
    if (!planting) throw new NotFoundException('Planting not found');
    await this.farmAccess.requireHarvestPermission(user, planting.farm_id);

    return this.repo.save(
      this.repo.create({
        ...dto,
        recorded_by: dto.recorded_by ?? user.id,
      }),
    );
  }

  async update(id: number, dto: UpdateHarvestDto, user: CurrentUser) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Harvest not found');

    const currentPlanting = await this.plantings.findOne({ where: { id: item.planting_id } });
    if (currentPlanting) {
      await this.farmAccess.requireHarvestPermission(user, currentPlanting.farm_id);
    }

    if (dto.planting_id !== undefined && dto.planting_id !== item.planting_id) {
      const nextPlanting = await this.plantings.findOne({ where: { id: dto.planting_id } });
      if (!nextPlanting) throw new NotFoundException('Planting not found');
      await this.farmAccess.requireHarvestPermission(user, nextPlanting.farm_id);
    }

    if (Object.keys(dto).length > 0) {
      await this.repo.update(id, dto);
    }
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Harvest not found');
    await this.repo.remove(item);
    return { message: 'Record deleted' };
  }
}
