import { Injectable } from '@nestjs/common';
import { PROVIDERS, AUTH_TYPE } from '@prisma/client';
import { BusinessException } from 'src/common/errors/business.exception';
import { ErrorCode } from 'src/common/errors/error-codes.enum';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from '../dto/register.dto';
import { IAuthResult } from '../types/auth-response.type';
import { AuthFunctionsService } from './auth-functions.service';
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthRegisterService {
  constructor(
    private prisma: PrismaService,
    private functions: AuthFunctionsService,
  ) {}

  async register(
    data: RegisterDto,
    { ipAddress, userAgent }: { ipAddress: string; userAgent: string },
  ): Promise<IAuthResult> {
    // console.log(data);
    const email = await this.prisma.user.findFirst({
      where: {
        email: { equals: data.email, mode: 'insensitive' },
      },
    });

    if (email) throw new BusinessException(ErrorCode.CONFLICT);

    const accountEmail = await this.prisma.account.findFirst({
      where: {
        email: { equals: data.email, mode: 'insensitive' },
      },
    });

    if (accountEmail) throw new BusinessException(ErrorCode.CONFLICT);
    if (data.password !== data.confirmPassword)
      throw new BusinessException(ErrorCode.BAD_REQUEST);
    if (!data.password) throw new BusinessException(ErrorCode.BAD_REQUEST);
    const hashedPW = await bcrypt.hash(data.password, 10);

    // create user + account + profile in a transaction
    const newUser = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: data.email,
          accounts: {
            create: {
              email: data.email,
              password: hashedPW,
              authProvider: {
                create: {
                  provider: PROVIDERS.USER,
                },
              },
            },
          },
          userProfile: {
            create: {
              fullName: data.fullName,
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
        throw new Error(ErrorCode.BAD_REQUEST);
      }

      const payload = {
        id: createdUser.id,
        role: createdUser.role,
      };
      const tokens = await this.functions.getTokens(payload);

      await this.functions.issueSession(tx, {
        userId: createdUser.id,
        accountId: createdUser.accounts[0].id,
        authBy: PROVIDERS.USER,
        type: AUTH_TYPE.REGISTER,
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
  }
}
