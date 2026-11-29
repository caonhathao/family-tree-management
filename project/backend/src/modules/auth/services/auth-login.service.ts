import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IAuthResult } from '../types/auth-response.type';
import { PROVIDERS, AUTH_TYPE } from '@prisma/client';
import { BusinessException } from 'src/common/errors/business.exception';
import { ErrorCode } from 'src/common/errors/error-codes.enum';
import { UserProfileDto } from 'src/modules/users/dto/user-create.dto';
import { GoogleLoginDto } from '../dto/google-login.dto';
import { LoginBaseDto } from '../dto/login.dto';
import * as bcrypt from 'bcrypt';
import { AuthFunctionsService } from './auth-functions.service';

@Injectable()
export class AuthLoginService {
  constructor(
    private prisma: PrismaService,
    private functions: AuthFunctionsService,
  ) {}

  async loginBase(
    data: LoginBaseDto,
    { userAgent, ipAddress }: { userAgent: string; ipAddress: string },
  ): Promise<IAuthResult> {
    try {
      //console.log('login data:', data);
      const user = await this.prisma.user.findFirst({
        where: {
          accounts: {
            some: {
              email: { equals: data.email, mode: 'insensitive' },
              authProvider: {
                provider: PROVIDERS.USER,
              },
            },
          },
        },
        select: {
          id: true,
          email: true,
          role: true,
          accounts: {
            where: {
              authProvider: {
                provider: PROVIDERS.USER,
              },
            },
            select: {
              id: true,
              password: true,
            },
          },
          userProfile: {
            select: {
              fullName: true,
              avatar: true,
            },
          },
        },
      });
      if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);
      if (user?.accounts) {
        if (!user.accounts[0].password) {
          throw new BusinessException(ErrorCode.EMAIL_INCORRECT, {
            httpStatus: HttpStatus.UNAUTHORIZED,
          });
        } else {
          const isPWValid = await bcrypt.compare(
            data.password,
            user.accounts[0].password,
          );
          if (!isPWValid) {
            throw new BusinessException(ErrorCode.PASSWORD_INCORRECT, {
              httpStatus: HttpStatus.UNAUTHORIZED,
            });
          }
        }
      }
      const payload = { id: user.id, role: user.role };
      const tokens = await this.functions.getTokens(payload);
      // Create a fresh session per login so multiple devices can be active.
      await this.prisma.$transaction(async (tx) => {
        await this.functions.issueSession(tx, {
          userId: user.id,
          accountId: user.accounts[0].id,
          authBy: PROVIDERS.USER,
          type: AUTH_TYPE.LOGIN,
          tokens,
          userAgent,
          ipAddress,
        });
      });

      return {
        user: {
          id: user.id,
          role: user.role,
          userProfile: user.userProfile as UserProfileDto,
        },
        tokens,
      };
    } catch (err) {
      console.log('login falied: ', err);
      throw err;
    }
  }

  async loginGoogle(
    token: GoogleLoginDto,
    { userAgent, ipAddress }: { userAgent: string; ipAddress: string },
  ): Promise<IAuthResult> {
    try {
      const payload = await this.functions.verifyGoogleToken(token.token);
      const googleEmail = payload.email as string;

      // 1. Tìm user đã có tài khoản Google với email này
      const existing = await this.prisma.user.findFirst({
        where: {
          accounts: {
            some: {
              email: { equals: googleEmail, mode: 'insensitive' },
              authProvider: { provider: PROVIDERS.GOOGLE },
            },
          },
        },
        select: {
          id: true,
          email: true,
          role: true,
          userProfile: {
            select: {
              fullName: true,
              avatar: true,
            },
          },
          accounts: {
            where: {
              authProvider: {
                provider: PROVIDERS.GOOGLE,
              },
            },
            select: {
              id: true,
            },
          },
        },
      });

      // Đã tồn tại → cấp token + session
      if (existing) {
        const jwtPayload = {
          id: existing.id,
          role: existing.role,
        };
        const tokens = await this.functions.getTokens(jwtPayload);
        let accountId = existing.accounts[0]?.id;

        await this.prisma.$transaction(async (tx) => {
          // Phòng hờ account Google chưa có email (dữ liệu cũ)
          if (!accountId) {
            const linked = await tx.account.create({
              data: {
                userId: existing.id,
                email: googleEmail,
                authProvider: {
                  create: { provider: PROVIDERS.GOOGLE },
                },
              },
              select: { id: true },
            });
            accountId = linked.id;
          }

          await this.functions.issueSession(tx, {
            userId: existing.id,
            accountId,
            authBy: PROVIDERS.GOOGLE,
            type: AUTH_TYPE.LOGIN,
            tokens,
            userAgent,
            ipAddress,
          });
        });
        return {
          user: {
            id: existing.id,
            role: existing.role,
            userProfile: existing.userProfile as UserProfileDto,
          },
          tokens,
        };
      }

      // 2. Chưa có tài khoản Google → user đã đăng ký base auth cùng email → link thêm
      const baseUser = await this.prisma.user.findFirst({
        where: {
          accounts: {
            some: {
              email: { equals: googleEmail, mode: 'insensitive' },
              authProvider: { provider: PROVIDERS.USER },
            },
          },
        },
        select: { id: true },
      });

      if (baseUser) {
        return this.functions.linkGoogleAccount(baseUser.id, payload, {
          userAgent,
          ipAddress,
        });
      }

      // 3. Tạo user + tài khoản Google mới
      const newUser = await this.prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            email: googleEmail,
            userProfile: {
              create: {
                fullName: payload.name as string,
                avatar: payload.picture as string,
              },
            },
            accounts: {
              create: {
                email: googleEmail,
                authProvider: {
                  create: {
                    provider: PROVIDERS.GOOGLE,
                  },
                },
              },
            },
          },
          select: {
            id: true,
            email: true,
            role: true,
            userProfile: {
              select: {
                fullName: true,
                avatar: true,
              },
            },
            accounts: {
              select: {
                id: true,
              },
            },
          },
        });

        if (!createdUser.userProfile || !createdUser.accounts) {
          throw new Error('can not create new user profile');
        }

        const jwtPayload = {
          id: createdUser.id,
          role: createdUser.role,
        };
        const tokens = await this.functions.getTokens(jwtPayload);

        await this.functions.issueSession(tx, {
          userId: createdUser.id,
          accountId: createdUser.accounts[0].id,
          authBy: PROVIDERS.GOOGLE,
          type: AUTH_TYPE.LOGIN,
          tokens,
          userAgent,
          ipAddress,
        });

        return {
          user: {
            id: createdUser.id,
            role: createdUser.role,
            userProfile: createdUser.userProfile,
          },
          tokens,
        };
      });

      return newUser;
    } catch (err) {
      console.log('error at login by google', err);
      throw err;
    }
  }
}
