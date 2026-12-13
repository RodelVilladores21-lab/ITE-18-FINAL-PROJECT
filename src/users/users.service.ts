import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UserService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findAll() {
    return this.repo.find({
      select: ['id', 'full_name', 'email', 'role', 'is_active', 'created_at', 'updated_at'],
    });
  }

  async findOne(id: number) {
    const user = await this.repo.findOne({
      where: { id },
      select: ['id', 'full_name', 'email', 'role', 'is_active', 'created_at', 'updated_at'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(dto: CreateUserDto) {
    const exists = await this.repo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email is already registered');

    const { password, ...rest } = dto;
    const saved = await this.repo.save(
      this.repo.create({
        ...rest,
        password_hash: await bcrypt.hash(password, 10),
      }),
    );
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateUserDto) {
    const existing = await this.findOne(id);
    if (dto.email && dto.email !== existing.email) {
      const duplicate = await this.repo.findOne({ where: { email: dto.email } });
      if (duplicate) throw new ConflictException('Email is already registered');
    }

    const { password, ...rest } = dto;
    const data: Partial<User> = { ...rest };
    if (password) {
      data.password_hash = await bcrypt.hash(password, 10);
    }
    if (Object.keys(data).length > 0) {
      await this.repo.update(id, data);
    }
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repo.delete(id);
    return { message: 'User deleted' };
  }
}
