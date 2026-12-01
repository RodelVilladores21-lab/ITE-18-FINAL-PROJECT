import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Farm } from '../entities/farm.entity';
import { FarmMember } from '../entities/farm-member.entity';
import { FarmAccessService } from './farm-access.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Farm, FarmMember])],
  providers: [FarmAccessService, JwtAuthGuard, RolesGuard],
  exports: [FarmAccessService, JwtAuthGuard, RolesGuard],
})
export class CommonModule {}
