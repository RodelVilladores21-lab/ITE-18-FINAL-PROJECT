import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Crop } from '../entities/crop.entity';
import { CropType } from '../entities/crop-type.entity';
import { CreateCropDto, UpdateCropDto } from './dto/crop.dto';

@Injectable()
export class CropService {
  constructor(
    @InjectRepository(Crop) private repo: Repository<Crop>,
    @InjectRepository(CropType) private cropTypes: Repository<CropType>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Crop not found');
    return item;
  }

  async create(dto: CreateCropDto) {
    if (dto.crop_type_id !== undefined) {
      const ct = await this.cropTypes.findOne({ where: { id: dto.crop_type_id } });
      if (!ct) throw new NotFoundException('Crop type not found');
    }
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateCropDto) {
    await this.findOne(id);
    if (dto.crop_type_id !== undefined) {
      const ct = await this.cropTypes.findOne({ where: { id: dto.crop_type_id } });
      if (!ct) throw new NotFoundException('Crop type not found');
    }
    if (Object.keys(dto).length > 0) {
      await this.repo.update(id, dto);
    }
    return this.findOne(id);
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
    return { message: 'Record deleted' };
  }
}
