import { HttpStatus, Injectable } from '@nestjs/common';
import { BusinessException } from 'src/common/errors/business.exception';
import { ErrorCode } from 'src/common/errors/error-codes.enum';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyPasswordDto,
} from '../dto/password.dto';
import {
  IAuthActionData,
  IAuthForgotPasswordData,
  IAuthLoginInfoData,
  IAuthResetPasswordData,
} from '../types/auth-response.type';
import { PROVIDERS } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuthFunctionsService } from './auth-functions.service';

@Injectable()
export class AuthPasswordService {
  constructor(
    private prisma: PrismaService,
    private functions: AuthFunctionsService,
  ) {}

  async forgotPassword(
    data: ForgotPasswordDto,
  ): Promise<IAuthForgotPasswordData> {
    try {
      const user = await this.prisma.user.findFirst({
        where: {
          email: data.email,
        },
        select: {
          id: true,
          email: true,
        },
      });
      if (!user) throw new Error(ErrorCode.NOT_EXIST);
      return {
        success: true,
        email: user.email,
      } as IAuthForgotPasswordData;
    } catch (err) {
      console.log(
        `error at reset password service with email: ${data.email}`,
        err,
      );
      throw err;
    }
  }

  async resetPassword(data: ResetPasswordDto): Promise<IAuthResetPasswordData> {
    try {
      //check user by email in database
      const user = await this.prisma.user.findFirst({
        where: {
          email: data.email,
        },
        select: {
          id: true,
          accounts: {
            select: {
              id: true,
            },
          },
        },
      });
      if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

      const hashedPW = await bcrypt.hash(data.password, 10);
      const res = await this.prisma.account.update({
        where: {
          id: user.accounts[0].id,
          userId: user.id,
        },
        data: {
          password: hashedPW,
        },
      });

      if (!res) throw new BusinessException(ErrorCode.BAD_REQUEST);
      return {
        success: true,
      } as IAuthResetPasswordData;
    } catch (err) {
      console.log(
        `error at reset password service with email: ${data.email}`,
        err,
      );
      throw err;
    }
  }

  async verifyPassword(
    userId: string,
    data: VerifyPasswordDto,
  ): Promise<IAuthLoginInfoData> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        accounts: {
          where: { authProvider: { provider: PROVIDERS.USER } },
          select: { id: true, password: true },
        },
      },
    });
    if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

    const baseAccount = user.accounts[0];
    if (!baseAccount?.password)
      throw new BusinessException(ErrorCode.NOT_EXIST);

    const isMatch = await bcrypt.compare(data.password, baseAccount.password);
    if (!isMatch)
      throw new BusinessException(ErrorCode.PASSWORD_INCORRECT, {
        httpStatus: HttpStatus.UNAUTHORIZED,
      });

    return this.functions.getLoginInfo(userId);
  }

  async changePassword(
    userId: string,
    data: ChangePasswordDto,
    currentToken: string,
  ): Promise<IAuthActionData> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          accounts: {
            where: { authProvider: { provider: PROVIDERS.USER } },
            select: { id: true, password: true },
          },
        },
      });
      if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);
      const baseAccount = user.accounts[0];
      if (!baseAccount || !baseAccount.password)
        throw new BusinessException(ErrorCode.NOT_EXIST);

      if (data.newPassword !== data.confirmPassword)
        throw new BusinessException(ErrorCode.BAD_REQUEST);
      if (data.oldPassword === data.newPassword)
        throw new BusinessException(ErrorCode.BAD_REQUEST);

      if (!data.oldPassword)
        throw new BusinessException(ErrorCode.PASSWORD_INCORRECT, {
          httpStatus: HttpStatus.UNAUTHORIZED,
        });

      const isMatch = await bcrypt.compare(
        data.oldPassword,
        baseAccount.password,
      );
      if (!isMatch)
        throw new BusinessException(ErrorCode.PASSWORD_INCORRECT, {
          httpStatus: HttpStatus.UNAUTHORIZED,
        });

      const hashedPW = await bcrypt.hash(data.newPassword, 10);

      await this.prisma.$transaction([
        this.prisma.account.update({
          where: { id: baseAccount.id },
          data: { password: hashedPW },
        }),
        // Đăng xuất các thiết bị khác, giữ thiết bị hiện tại
        this.prisma.session.deleteMany({
          where: { userId: user.id, token: { not: currentToken } },
        }),
      ]);

      return { success: true, message: 'ok' };
    } catch (err) {
      console.log('error at change password service:', err);
      throw err;
    }
  }
}
