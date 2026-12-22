import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User } from './entities/user.entity.js'; // Update this path to match your schema file

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const {
      fullName,
      email,
      password,
    } = createUserDto;

    const existingUser = await this.userModel.findOne({ email });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }


    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new this.userModel({
      fullName,
      email,
      password: hashedPassword,
      isEmailVerified: false,
    });

    const savedUser = await newUser.save();

    return {
      message: 'Registration successful. Please verify your email.',
      user: {
        id: savedUser._id,
        fullName: savedUser.fullName,
        email: savedUser.email,
      },
    };
  }
}