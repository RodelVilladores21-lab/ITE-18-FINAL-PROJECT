import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Activity } from '../entities/activity.entity';
import { Planting } from '../entities/planting.entity';
import { CurrentUser } from '../common/current-user.interface';
import { FarmAccessService } from '../common/farm-access.service';
import { CreateActivityDto, UpdateActivityDto } from './dto/activity.dto';

@Injectable()
export class ActivityService {
  constructor(
    @InjectRepository(Activity) private repo: Repository<Activity>,
    @InjectRepository(Planting) private plantings: Repository<Planting>,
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
    if (!item) throw new NotFoundException('Activity not found');
    await this.farmAccess.requireFarmAccess(user, item.farm_id);
    return item;
  }

  async create(dto: CreateActivityDto, user: CurrentUser) {
    await this.farmAccess.requireFarmAccess(user, dto.farm_id);
    if (dto.planting_id !== undefined) {
      const planting = await this.plantings.findOne({ where: { id: dto.planting_id } });
      if (!planting) throw new NotFoundException('Planting not found');
      if (planting.farm_id !== dto.farm_id) {
        throw new BadRequestException('Planting does not belong to the specified farm');
      }
    }
    return this.repo.save(
      this.repo.create({
        ...dto,
        recorded_by: dto.recorded_by ?? user.id,
      }),
    );
  }

  async update(id: number, dto: UpdateActivityDto, user: CurrentUser) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Activity not found');
    await this.farmAccess.requireFarmAccess(user, item.farm_id);

    const targetFarmId = dto.farm_id ?? item.farm_id;
    if (dto.farm_id !== undefined && dto.farm_id !== item.farm_id) {
      await this.farmAccess.requireFarmAccess(user, dto.farm_id);
    }
    if (dto.planting_id !== undefined) {
      const planting = await this.plantings.findOne({ where: { id: dto.planting_id } });
      if (!planting) throw new NotFoundException('Planting not found');
      if (planting.farm_id !== targetFarmId) {
        throw new BadRequestException('Planting does not belong to the specified farm');
      }
    }

    if (Object.keys(dto).length > 0) {
      await this.repo.update(id, dto);
    }
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Activity not found');
    await this.repo.remove(item);
    return { message: 'Record deleted' };
  }
}
