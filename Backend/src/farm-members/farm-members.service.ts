import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { FarmMember } from '../entities/farm-member.entity';
import { User } from '../entities/user.entity';
import { CurrentUser } from '../common/current-user.interface';
import { FarmAccessService } from '../common/farm-access.service';
import { CreateFarmMemberDto, UpdateFarmMemberDto } from './dto/farm-member.dto';

@Injectable()
export class FarmMemberService {
  constructor(
    @InjectRepository(FarmMember) private repo: Repository<FarmMember>,
    @InjectRepository(User) private users: Repository<User>,
    private farmAccess: FarmAccessService,
  ) {}

  async findAll(user: CurrentUser) {
    const farmIds = await this.farmAccess.getAccessibleFarmIds(user);
    if (farmIds === null) return this.repo.find();
    if (farmIds.length === 0) return [];
    return this.repo.find({ where: { farm_id: In(farmIds) } });
  }

  async create(dto: CreateFarmMemberDto, user: CurrentUser) {
    await this.farmAccess.requireFarmManagement(user, dto.farm_id);
    const targetUser = await this.users.findOne({ where: { id: dto.user_id } });
    if (!targetUser) throw new NotFoundException('User not found');

    return this.repo.save(this.repo.create(dto));
  }

  async updatePair(farm_id: number, user_id: number, dto: UpdateFarmMemberDto, user: CurrentUser) {
    await this.farmAccess.requireFarmManagement(user, farm_id);
    const record = await this.repo.findOne({ where: { farm_id, user_id } });
    if (!record) throw new NotFoundException('Farm member not found');

    record.can_record_harvest = dto.can_record_harvest;
    return this.repo.save(record);
  }

  async removePair(farm_id: number, user_id: number, user: CurrentUser) {
    await this.farmAccess.requireFarmManagement(user, farm_id);
    const record = await this.repo.findOne({ where: { farm_id, user_id } });
    if (!record) throw new NotFoundException('Farm member not found');

    await this.repo.remove(record);
    return { message: 'Farm member removed' };
  }
}
