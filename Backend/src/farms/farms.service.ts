import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Farm } from '../entities/farm.entity';
import { User } from '../entities/user.entity';
import { CurrentUser } from '../common/current-user.interface';
import { FarmAccessService } from '../common/farm-access.service';
import { CreateFarmDto, UpdateFarmDto } from './dto/farm.dto';

@Injectable()
export class FarmService {
  constructor(
    @InjectRepository(Farm) private repo: Repository<Farm>,
    @InjectRepository(User) private users: Repository<User>,
    private farmAccess: FarmAccessService,
  ) {}

  async findAll(user: CurrentUser) {
    const farmIds = await this.farmAccess.getAccessibleFarmIds(user);
    if (farmIds === null) return this.repo.find();
    if (farmIds.length === 0) return [];
    return this.repo.find({ where: { id: In(farmIds) } });
  }

  findOne(id: number, user: CurrentUser) {
    return this.farmAccess.requireFarmAccess(user, id);
  }

  async create(dto: CreateFarmDto, user: CurrentUser) {
    const ownerId = dto.owner_user_id ?? user.id;
    if (user.role !== 'admin' && ownerId !== user.id) {
      throw new ForbiddenException('Managers can only create farms owned by themselves');
    }
    const owner = await this.users.findOne({ where: { id: ownerId } });
    if (!owner) throw new NotFoundException('Owner user not found');

    return this.repo.save(this.repo.create({ ...dto, owner_user_id: ownerId }));
  }

  async update(id: number, dto: UpdateFarmDto, user: CurrentUser) {
    const farm = await this.farmAccess.requireFarmManagement(user, id);
    if (dto.owner_user_id !== undefined) {
      if (user.role !== 'admin' && dto.owner_user_id !== farm.owner_user_id) {
        throw new ForbiddenException('Only admins can reassign farm ownership');
      }
      const owner = await this.users.findOne({ where: { id: dto.owner_user_id } });
      if (!owner) throw new NotFoundException('Owner user not found');
    }

    if (Object.keys(dto).length > 0) {
      await this.repo.update(id, dto);
    }
    return this.farmAccess.requireFarmExists(id);
  }

  async remove(id: number) {
    const item = await this.farmAccess.requireFarmExists(id);
    await this.repo.remove(item);
    return { message: 'Record deleted' };
  }
}
