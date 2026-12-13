import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CropType } from '../entities/crop-type.entity';
import { CreateCropTypeDto, UpdateCropTypeDto } from './dto/crop-type.dto';

@Injectable()
export class CropTypeService {
  constructor(@InjectRepository(CropType) private repo: Repository<CropType>) {}

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Crop type not found');
    return item;
  }

  async create(dto: CreateCropTypeDto) {
    const exists = await this.repo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Crop type name already exists');
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateCropTypeDto) {
    const existing = await this.findOne(id);
    if (dto.name && dto.name !== existing.name) {
      const duplicate = await this.repo.findOne({ where: { name: dto.name } });
      if (duplicate) throw new ConflictException('Crop type name already exists');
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
