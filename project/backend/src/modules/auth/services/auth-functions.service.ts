import { Injectable } from '@nestjs/common';
import { PROVIDERS, AUTH_TYPE, Prisma } from '@prisma/client';
import { TokenPayload, OAuth2Client } from 'google-auth-library';
import { BusinessException } from 'src/common/errors/business.exception';
import { ErrorCode } from 'src/common/errors/error-codes.enum';
import { UserProfileDto } from 'src/modules/users/dto/create-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  IAuthLoginInfoData,
  IAuthResult,
  IAuthTokens,
} from '../types/auth-response.type';
import { JwtService } from '@nestjs/jwt';
import { EnvConfigService } from 'src/common/config/env/env-config.service';

@Injectable()
export class AuthFunctionsService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private envConfig: EnvConfigService,
  ) {}

  public async getLoginInfo(userId: string): Promise<IAuthLoginInfoData> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        accounts: {
          select: {
            id: true,
            email: true,
            createdAt: true,
            authProvider: {
              select: {
                provider: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

    return {
      accounts: user.accounts.map((account) => ({
        id: account.id,
        email: account.email,
        provider: account.authProvider?.provider,
        createdAt: account.createdAt,
      })),
    };
  }

  public async verifyGoogleToken(token: string): Promise<TokenPayload> {
    const client = new OAuth2Client(this.envConfig.googleClientId);
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: this.envConfig.googleClientId,
    });
    const payload = ticket.getPayload();
    if (!payload?.email) throw new BusinessException(ErrorCode.BAD_REQUEST);
    return payload;
  }

  public async linkGoogleAccount(
    userId: string,
    payload: TokenPayload,
    sessionOpts?: { userAgent: string; ipAddress: string },
  ): Promise<IAuthResult> {
    return this.prisma.$transaction(async (tx) => {
      const googleEmail = payload.email as string;

      const account = await tx.account.create({
        data: {
          userId,
          email: googleEmail,
          authProvider: {
            create: { provider: PROVIDERS.GOOGLE },
          },
        },
        select: { id: true },
      });

      // Backfill profile từ Google
      await tx.userProfile.updateMany({
        where: { userId },
        data: {
          ...(payload.name ? { fullName: payload.name } : {}),
          ...(payload.picture ? { avatar: payload.picture } : {}),
        },
      });

      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          role: true,
          userProfile: {
            select: { fullName: true, avatar: true },
          },
        },
      });
      if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

      const tokens = await this.getTokens({ id: user.id, role: user.role });

      if (sessionOpts) {
        await this.issueSession(tx, {
          userId: user.id,
          accountId: account.id,
          authBy: PROVIDERS.GOOGLE,
          type: AUTH_TYPE.LOGIN,
          tokens,
          userAgent: sessionOpts.userAgent,
          ipAddress: sessionOpts.ipAddress,
        });
      }

      return {
        user: {
          id: user.id,
          role: user.role,
          userProfile: user.userProfile as UserProfileDto,
        },
        tokens,
      };
    });
  }

  public async issueSession(
    tx: Prisma.TransactionClient,
    opts: {
      userId: string;
      accountId: string;
      authBy: PROVIDERS;
      type: AUTH_TYPE;
      tokens: { refreshToken: string };
      userAgent: string;
      ipAddress: string;
    },
  ) {
    const safeUserAgent = opts.userAgent || 'unknow';
    // Dọn các session đã hết hạn để tránh tích lũy
    await tx.session.deleteMany({
      where: { userId: opts.userId, expiresAt: { lt: new Date() } },
    });
    // Mỗi lần login tạo một session mới (đa thiết bị)
    await tx.session.create({
      data: {
        userId: opts.userId,
        token: opts.tokens.refreshToken,
        expiresAt: new Date(Date.now() + this.envConfig.refreshExpires * 1000),
        userAgent: safeUserAgent,
        ipAddress: opts.ipAddress,
      },
    });
    await tx.authLog.create({
      data: {
        userId: opts.userId,
        accountId: opts.accountId,
        authBy: opts.authBy,
        type: opts.type,
        ipAddress: opts.ipAddress,
        userAgent: opts.userAgent,
      },
    });
  }

  public async getTokens(
    payload: Record<string, string>,
  ): Promise<IAuthTokens> {
    const [at, rt] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.envConfig.jwtAccessKey,
        expiresIn: this.envConfig.accessExpires,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.envConfig.jwtRefreshKey,
        expiresIn: this.envConfig.refreshExpires,
      }),
    ]);
    return {
      accessToken: at,
      refreshToken: rt,
      accessTokenExpiresIn: this.envConfig.accessExpires,
      refreshTokenExpiresIn: this.envConfig.refreshExpires,
    };
  }
}
