import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  Matches,
  IsBoolean,
  IsIn,
} from 'class-validator';

export class CreateUserDto {

  @IsNotEmpty()
  fullName: string;

  @IsEmail()
  email: string;

  @MinLength(8)
  @Matches(/^(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$/, {
    message: 'Password must contain a number and special character',
  })
  password: string;


}