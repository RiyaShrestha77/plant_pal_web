import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import * as bcrypt from 'bcryptjs';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  private users: User[] = [];

  // Remove password before returning user information
  private safeUser(user: User) {
    const { password, ...result } = user;
    return result;
  }

  // Create new user
  async create(createUserDto: CreateUserDto) {
    const existingUser = this.users.find(
      (user) => user.email === createUserDto.email,
    );

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(
      createUserDto.password,
      10,
    );

    const newUser: User = {
      id: Date.now(),
      name: createUserDto.name,
      email: createUserDto.email,
      password: hashedPassword,
      phone: createUserDto.phone,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(newUser);

    return {
      message: 'Plant Pal user created successfully',
      user: this.safeUser(newUser),
    };
  }

  // Get all users
  findAll() {
    return this.users.map((user) => this.safeUser(user));
  }

  // Get user by ID
  findOne(id: number) {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.safeUser(user);
  }

  // Update user
  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (
      updateUserDto.email &&
      this.users.some(
        (item) => item.email === updateUserDto.email && item.id !== id,
      )
    ) {
      throw new ConflictException('Email already exists');
    }

    const updateData = { ...updateUserDto };

    if (updateData.password) {
      updateData.password = await bcrypt.hash(
        updateData.password,
        10,
      );
    }

    Object.assign(user, updateData);

    user.updatedAt = new Date();

    return {
      message: 'User updated successfully',
      user: this.safeUser(user),
    };
  }

  // Delete user
  remove(id: number) {
    const index = this.users.findIndex(
      (user) => user.id === id,
    );

    if (index === -1) {
      throw new NotFoundException('User not found');
    }

    this.users.splice(index, 1);

    return {
      message: 'User deleted successfully',
    };
  }
}