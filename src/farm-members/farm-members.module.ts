import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FarmMember } from '../entities/farm-member.entity';
import { User } from '../entities/user.entity';
import { FarmMemberService } from './farm-members.service';
import { FarmMemberController } from './farm-members.controller';

@Module({
  imports: [TypeOrmModule.forFeature([FarmMember, User])],
  controllers: [FarmMemberController],
  providers: [FarmMemberService],
})
export class FarmMembersModule {}
