import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { User } from '../entities/user.entity';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
@Module({imports:[TypeOrmModule.forFeature([User]),PassportModule,JwtModule.register({secret:process.env.JWT_SECRET||'please-set-a-long-random-jwt-secret',signOptions:{expiresIn:process.env.JWT_EXPIRES_IN||'1d'}})],providers:[AuthService,JwtStrategy],controllers:[AuthController],exports:[JwtModule]}) export class AuthModule {}
