import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { FarmsModule } from './farms/farms.module';
import { FarmMembersModule } from './farm-members/farm-members.module';
import { CropTypesModule } from './crop-types/crop-types.module';
import { CropsModule } from './crops/crops.module';
import { PlantingsModule } from './plantings/plantings.module';
import { HarvestsModule } from './harvests/harvests.module';
import { InventoryModule } from './inventory/inventory.module';
import { ActivitiesModule } from './activities/activities.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { User } from './entities/user.entity';
import { Farm } from './entities/farm.entity';
import { FarmMember } from './entities/farm-member.entity';
import { CropType } from './entities/crop-type.entity';
import { Crop } from './entities/crop.entity';
import { Planting } from './entities/planting.entity';
import { Harvest } from './entities/harvest.entity';
import { InventoryItem } from './entities/inventory.entity';
import { Activity } from './entities/activity.entity';
import { EmployeesModule } from './employees/employees.module';
import { Employee } from './entities/employee.entity';
import { Attendance } from './entities/attendance.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'agritrack',
      entities: [User, Farm, FarmMember, CropType, Crop, Planting, Harvest, InventoryItem, Activity],
      synchronize: process.env.DB_SYNCHRONIZE === 'true',
      autoLoadEntities: true,
    }),
    CommonModule,
    EmployeesModule,
    AuthModule,
    UsersModule,
    FarmsModule,
    FarmMembersModule,
    CropTypesModule,
    CropsModule,
    PlantingsModule,
    HarvestsModule,
    InventoryModule,
    ActivitiesModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
