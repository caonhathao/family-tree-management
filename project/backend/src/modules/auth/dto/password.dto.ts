import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { InvalidMessageResponse } from 'src/common/messages/messages.response';

export class ChangePasswordDto {
  @ApiProperty({ example: 'old-password' })
  @IsString()
  @IsNotEmpty({ message: InvalidMessageResponse.PASSWORD_INCORRECT })
  oldPassword: string = '';

  @ApiProperty({ example: 'new-password' })
  @IsString()
  @MinLength(6, { message: InvalidMessageResponse.PASSWORD_MIN })
  newPassword: string = '';

  @ApiProperty({ example: 'new-password' })
  @IsString()
  @IsNotEmpty({ message: InvalidMessageResponse.PASSWORD_MIN })
  confirmPassword: string = '';
}

export class VerifyPasswordDto {
  @ApiProperty({ example: 'your-password' })
  @IsString()
  @IsNotEmpty({ message: InvalidMessageResponse.PASSWORD_INCORRECT })
  @MinLength(6, { message: InvalidMessageResponse.PASSWORD_MIN })
  password: string = '';
}

export class ForgetPasswordDto {
  @ApiProperty({ example: 'abc@email.com' })
  @IsString()
  @IsEmail({}, { message: InvalidMessageResponse.EMAIL })
  email: string = '';
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'yourPassword' })
  @IsNotEmpty({ message: InvalidMessageResponse.PASSWORD_INCORRECT })
  @MinLength(6, { message: InvalidMessageResponse.PASSWORD_MIN })
  password: string = '';

  @ApiProperty({ example: 'abc@email.com' })
  @IsString()
  @IsEmail({}, { message: InvalidMessageResponse.EMAIL })
  email: string = '';
}
