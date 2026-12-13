import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.users.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email is already registered');

    const user = this.users.create({
      full_name: dto.full_name,
      email: dto.email,
      password_hash: await bcrypt.hash(dto.password, 10),
      role: 'manager',
    });
    await this.users.save(user);

    return {
      message: 'Account registered',
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({
      where: { email: dto.email },
      select: ['id', 'full_name', 'email', 'password_hash', 'role', 'is_active'],
    });

    if (!user || !(await bcrypt.compare(dto.password, user.password_hash)) || !user.is_active) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const access_token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return {
      access_token,
      token_type: 'Bearer',
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async profile(userId: number) {
    const user = await this.users.findOne({
      where: { id: userId },
      select: ['id', 'full_name', 'email', 'role', 'is_active', 'created_at', 'updated_at'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
