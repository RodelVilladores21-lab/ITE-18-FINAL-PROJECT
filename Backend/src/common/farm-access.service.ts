import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Farm } from '../entities/farm.entity';
import { FarmMember } from '../entities/farm-member.entity';
import { CurrentUser } from './current-user.interface';

@Injectable()
export class FarmAccessService {
  constructor(
    @InjectRepository(Farm) private readonly farms: Repository<Farm>,
    @InjectRepository(FarmMember) private readonly members: Repository<FarmMember>,
  ) {}

  async getAccessibleFarmIds(user: CurrentUser): Promise<number[] | null> {
    if (user.role === 'admin') {
      return null;
    }

    const [ownedFarms, memberships] = await Promise.all([
      this.farms.find({ where: { owner_user_id: user.id }, select: ['id'] }),
      this.members.find({ where: { user_id: user.id }, select: ['farm_id'] }),
    ]);

    const ids = new Set<number>();
    for (const farm of ownedFarms) ids.add(farm.id);
    for (const member of memberships) ids.add(member.farm_id);
    return Array.from(ids);
  }

  async requireFarmExists(farmId: number): Promise<Farm> {
    const farm = await this.farms.findOne({ where: { id: farmId } });
    if (!farm) {
      throw new NotFoundException('Farm not found');
    }
    return farm;
  }

  async requireFarmAccess(user: CurrentUser, farmId: number): Promise<Farm> {
    const farm = await this.requireFarmExists(farmId);
    if (user.role === 'admin' || farm.owner_user_id === user.id) {
      return farm;
    }

    const membership = await this.members.findOne({
      where: { farm_id: farmId, user_id: user.id },
    });
    if (!membership) {
      throw new ForbiddenException('You do not have access to this farm');
    }
    return farm;
  }

  async requireFarmManagement(user: CurrentUser, farmId: number): Promise<Farm> {
    const farm = await this.requireFarmAccess(user, farmId);
    if (user.role === 'worker') {
      throw new ForbiddenException('Workers cannot manage this farm resource');
    }
    return farm;
  }

  async requireHarvestPermission(user: CurrentUser, farmId: number): Promise<Farm> {
    const farm = await this.requireFarmAccess(user, farmId);
    if (user.role === 'admin' || user.role === 'manager' || farm.owner_user_id === user.id) {
      return farm;
    }

    const membership = await this.members.findOne({
      where: { farm_id: farmId, user_id: user.id },
    });
    if (!membership || !membership.can_record_harvest) {
      throw new ForbiddenException('You do not have permission to record harvests for this farm');
    }
    return farm;
  }
}
