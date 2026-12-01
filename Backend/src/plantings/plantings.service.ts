import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Planting } from '../entities/planting.entity';
import { Crop } from '../entities/crop.entity';
import { CurrentUser } from '../common/current-user.interface';
import { FarmAccessService } from '../common/farm-access.service';
import { CreatePlantingDto, UpdatePlantingDto } from './dto/planting.dto';

@Injectable()
export class PlantingService {
  constructor(
    @InjectRepository(Planting) private repo: Repository<Planting>,
    @InjectRepository(Crop) private crops: Repository<Crop>,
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
    if (!item) throw new NotFoundException('Planting not found');
    await this.farmAccess.requireFarmAccess(user, item.farm_id);
    return item;
  }

  async create(dto: CreatePlantingDto, user: CurrentUser) {
    await this.farmAccess.requireFarmManagement(user, dto.farm_id);
    const crop = await this.crops.findOne({ where: { id: dto.crop_id } });
    if (!crop) throw new NotFoundException('Crop not found');
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdatePlantingDto, user: CurrentUser) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Planting not found');
    await this.farmAccess.requireFarmManagement(user, item.farm_id);

    if (dto.farm_id !== undefined && dto.farm_id !== item.farm_id) {
      await this.farmAccess.requireFarmManagement(user, dto.farm_id);
    }
    if (dto.crop_id !== undefined) {
      const crop = await this.crops.findOne({ where: { id: dto.crop_id } });
      if (!crop) throw new NotFoundException('Crop not found');
    }
    if (Object.keys(dto).length > 0) {
      await this.repo.update(id, dto);
    }
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Planting not found');
    await this.repo.remove(item);
    return { message: 'Record deleted' };
  }
}
