import { HttpStatus, Injectable } from '@nestjs/common';
import { PROVIDERS } from '@prisma/client';
import { BusinessException } from 'src/common/errors/business.exception';
import { ErrorCode } from 'src/common/errors/error-codes.enum';
import { PrismaService } from 'src/prisma/prisma.service';
import { ChangeEmailDto } from '../dto/change-email.dto';
import { CreateBaseAuthDto } from '../dto/create-base-auth.dto';
import { GoogleLoginDto } from '../dto/google-login.dto';
import { UnlinkProviderDto } from '../dto/unlink-provider.dto';
import { VerifyGoogleDto } from '../dto/verify-google.dto';
import {
  IAuthActionData,
  IAuthLoginInfoData,
} from '../types/auth-response.type';
import { AuthFunctionsService } from './auth-functions.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthProviderService {
  constructor(
    private prisma: PrismaService,
    private functions: AuthFunctionsService,
  ) {}

  async createBaseAuth(
    userId: string,
    data: CreateBaseAuthDto,
  ): Promise<IAuthActionData> {
    try {
      if (data.password == null || data.password == undefined) {
        throw new BusinessException(ErrorCode.BAD_REQUEST);
      }
      if (data.password !== data.confirmPassword) {
        throw new BusinessException(ErrorCode.BAD_REQUEST);
      }

      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          accounts: {
            where: {
              authProvider: { provider: PROVIDERS.USER },
            },
            select: {
              id: true,
              password: true,
            },
          },
        },
      });

      if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

      const baseAccount = user.accounts[0];
      if (baseAccount?.password) {
        throw new BusinessException(ErrorCode.EXISTED);
      }

      const hashedPW = await bcrypt.hash(data.password, 10);
      if (baseAccount) {
        await this.prisma.account.update({
          where: { id: baseAccount.id },
          data: { password: hashedPW },
        });
      } else {
        await this.prisma.account.create({
          data: {
            userId: user.id,
            email: user.email,
            password: hashedPW,
            authProvider: {
              create: {
                provider: PROVIDERS.USER,
              },
            },
          },
        });
      }

      return { success: true, message: 'ok' };
    } catch (err) {
      console.log('error at create base auth service:', err);
      throw err;
    }
  }

  async changeEmail(
    userId: string,
    data: ChangeEmailDto,
    currentToken: string,
  ): Promise<IAuthActionData> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          accounts: {
            where: { authProvider: { provider: PROVIDERS.USER } },
            select: { id: true, email: true, password: true },
          },
        },
      });
      if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);
      const baseAccount = user.accounts[0];
      if (!baseAccount || !baseAccount.password)
        throw new BusinessException(ErrorCode.NOT_EXIST);

      const isMatch = await bcrypt.compare(data.password, baseAccount.password);
      if (!isMatch)
        throw new BusinessException(ErrorCode.PASSWORD_INCORRECT, {
          httpStatus: HttpStatus.UNAUTHORIZED,
        });

      const newEmail = data.newEmail.trim();

      // Email không được thuộc account/user khác
      const accountConflict = await this.prisma.account.findFirst({
        where: {
          email: { equals: newEmail, mode: 'insensitive' },
          userId: { not: userId },
        },
      });
      if (accountConflict) throw new BusinessException(ErrorCode.CONFLICT);

      const userConflict = await this.prisma.user.findFirst({
        where: {
          email: { equals: newEmail, mode: 'insensitive' },
          id: { not: userId },
        },
      });
      if (userConflict) throw new BusinessException(ErrorCode.CONFLICT);

      await this.prisma.$transaction([
        this.prisma.account.update({
          where: { id: baseAccount.id },
          data: { email: newEmail },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: { email: newEmail },
        }),
        // Đăng xuất các thiết bị khác, giữ thiết bị hiện tại
        this.prisma.session.deleteMany({
          where: { userId, token: { not: currentToken } },
        }),
      ]);

      return { success: true, message: 'ok' };
    } catch (err) {
      console.log('error at change email service:', err);
      throw err;
    }
  }

  async unlinkProvider(
    userId: string,
    data: UnlinkProviderDto,
  ): Promise<IAuthActionData> {
    try {
      const account = await this.prisma.account.findFirst({
        where: { id: data.accountId, userId },
        select: {
          id: true,
          authProvider: { select: { provider: true } },
        },
      });
      if (!account || !account.authProvider)
        throw new BusinessException(ErrorCode.NOT_EXIST);

      // Không được xóa phương thức đăng nhập cuối cùng
      const providerCount = await this.prisma.authProvider.count({
        where: { account: { userId } },
      });
      if (providerCount <= 1) {
        throw new BusinessException(ErrorCode.BAD_REQUEST);
      }

      await this.prisma.$transaction([
        this.prisma.authProvider.deleteMany({
          where: { accountId: account.id },
        }),
        this.prisma.account.delete({ where: { id: account.id } }),
      ]);

      return { success: true, message: 'ok' };
    } catch (err) {
      console.log('error at unlink provider service:', err);
      throw err;
    }
  }

  async linkGoogle(
    userId: string,
    data: GoogleLoginDto,
  ): Promise<IAuthActionData> {
    try {
      const payload = await this.functions.verifyGoogleToken(data.token);
      const googleEmail = payload.email as string;

      // Đã link Google email này rồi → no-op
      const existing = await this.prisma.authProvider.findFirst({
        where: {
          provider: PROVIDERS.GOOGLE,
          account: {
            userId,
            email: { equals: googleEmail, mode: 'insensitive' },
          },
        },
        select: { id: true },
      });
      if (existing)
        return { success: true, message: 'ok', alreadyLinked: true };

      // Email không được thuộc user khác
      const conflict = await this.prisma.account.findFirst({
        where: {
          email: { equals: googleEmail, mode: 'insensitive' },
          userId: { not: userId },
        },
      });
      if (conflict) throw new BusinessException(ErrorCode.CONFLICT);

      await this.functions.linkGoogleAccount(userId, payload);

      return { success: true, message: 'ok' };
    } catch (err) {
      console.log('error at link google service:', err);
      throw err;
    }
  }

  async verifyGoogle(
    userId: string,
    data: VerifyGoogleDto,
  ): Promise<IAuthLoginInfoData> {
    const payload = await this.functions.verifyGoogleToken(data.token);
    const googleEmail = payload.email as string;

    const account = await this.prisma.account.findFirst({
      where: {
        userId,
        email: { equals: googleEmail, mode: 'insensitive' },
        authProvider: { provider: PROVIDERS.GOOGLE },
      },
      select: { id: true },
    });
    if (!account) throw new BusinessException(ErrorCode.NOT_EXIST);

    return this.functions.getLoginInfo(userId);
  }
}
