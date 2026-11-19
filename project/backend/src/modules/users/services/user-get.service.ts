import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { USER_ROLE, Prisma } from '@prisma/client';
import { isUUID } from 'class-validator';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  IAuthLogListData,
  IAuthProviderData,
  IUserData,
  IUserListData,
} from '../types/user-response.type';

@Injectable()
export class UserGetService {
  constructor(private prisma: PrismaService) {}

  async get(
    targetId: string,
    userId: string,
    type = 'self',
  ): Promise<IUserData> {
    // console.log(targetId, userId);
    if (!isUUID(targetId, 'all'))
      throw new NotFoundException(Exception.NOT_EXIST);

    if (type === 'self') {
      if (targetId !== userId) {
        throw new NotFoundException(Exception.NOT_EXIST);
      }

      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          userProfile: {
            select: {
              fullName: true,
              memorableName: true,
              avatar: true,
              address: true,
              dateOfBirth: true,
              biography: true,
              gender: true,
            },
          },
        },
      });

      if (!user) throw new NotFoundException(Exception.NOT_EXIST);
      if (!user.userProfile) throw new NotFoundException(Exception.NOT_EXIST);

      const [groups, invites] = await this.prisma.$transaction([
        this.prisma.group.count({
          where: {
            groupMembers: {
              some: {
                memberId: userId,
              },
            },
          },
        }),
        this.prisma.invite.count({
          where: {
            targetId: userId,
            expiresAt: {
              gt: new Date(),
            },
          },
        }),
      ]);

      return {
        id: user.id,
        email: user.email,
        userProfile: {
          ...user.userProfile,
          dateOfBirth: user.userProfile.dateOfBirth?.toISOString() ?? null,
        },
        groups,
        invites,
      };
    } else if (type === 'target') {
      const target = await this.prisma.user.findUnique({
        where: { id: targetId },
        select: {
          id: true,
          email: true,
          userProfile: {
            select: {
              fullName: true,
              memorableName: true,
              avatar: true,
              address: true,
              dateOfBirth: true,
              biography: true,
              gender: true,
            },
          },
        },
      });

      if (!target) throw new NotFoundException(Exception.NOT_EXIST);
      if (!target.userProfile) throw new NotFoundException(Exception.NOT_EXIST);

      return {
        id: target.id,
        email: target.email,
        userProfile: {
          ...target.userProfile,
          dateOfBirth: target.userProfile.dateOfBirth?.toISOString() ?? null,
        },
      };
    } else {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }
  }

  async getAll(
    userId: string,
    page?: number,
    limit?: number,
    filter?: string,
    filterType?: string,
  ): Promise<IUserListData> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true },
    });

    if (!user) throw new NotFoundException(Exception.NOT_EXIST);
    if (user.role !== USER_ROLE.ADMIN)
      throw new ForbiddenException(Exception.PEMRISSION);

    const whereClause: Prisma.UserWhereInput = {};
    if (filter && filterType) {
      if (filterType === 'id') {
        if (!isUUID(filter))
          throw new BadRequestException(Exception.ID_INVALID);
        whereClause.id = filter;
      }
      if (filterType === 'email') {
        whereClause.email = { contains: filter, mode: 'insensitive' };
      }
    }

    const currentPage = page && page > 0 ? page : 1;
    const pageSize = limit && limit > 0 ? limit : 10;
    const skip = (currentPage - 1) * pageSize;

    const [totalCount, listUser] = await this.prisma.$transaction([
      this.prisma.user.count({ where: whereClause }),
      this.prisma.user.findMany({
        where: whereClause,
        select: {
          id: true,
          email: true,
          userProfile: {
            select: { fullName: true, avatar: true },
          },
          createdAt: true,
        },
        skip: skip,
        take: pageSize,
        orderBy: { id: 'asc' },
      }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: listUser,
      pagination: {
        totalItems: totalCount,
        totalPages: totalPages,
        currentPage: currentPage,
        pageSize: pageSize,
      },
    };
  }

  async getAuthProviders(
    targetId: string,
    userId: string,
  ): Promise<IAuthProviderData[]> {
    if (!isUUID(targetId, 'all'))
      throw new BadRequestException(Exception.ID_INVALID);
    if (targetId !== userId) throw new ForbiddenException(Exception.PEMRISSION);

    const user = await this.prisma.user.findUnique({
      where: { id: targetId },
      select: {
        accounts: {
          select: {
            authProvider: {
              select: {
                accountId: true,
                provider: true,
              },
            },
          },
        },
      },
    });

    if (!user) throw new NotFoundException(Exception.NOT_EXIST);

    return user.accounts.map((value) => {
      return {
        id: value.authProvider?.accountId,
        provider: value.authProvider?.provider,
      };
    });
  }

  async getAuthLogs(
    targetId: string,
    userId: string,
    page = 1,
    limit = 10,
  ): Promise<IAuthLogListData> {
    if (!isUUID(targetId, 'all'))
      throw new BadRequestException(Exception.ID_INVALID);
    if (targetId !== userId) throw new ForbiddenException(Exception.PEMRISSION);

    const currentPage = page && page > 0 ? page : 1;
    const pageSize = limit && limit > 0 ? limit : 10;
    const skip = (currentPage - 1) * pageSize;

    const [totalCount, logs] = await this.prisma.$transaction([
      this.prisma.authLog.count({ where: { userId: targetId } }),
      this.prisma.authLog.findMany({
        where: { userId: targetId },
        select: {
          id: true,
          accountId: true,
          authBy: true,
          type: true,
          ipAddress: true,
          userAgent: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: skip,
        take: pageSize,
      }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: logs,
      pagination: {
        currentPage: currentPage,
        totalItems: totalCount,
        pageSize: pageSize,
        totalPages: totalPages,
      },
    };
  }
}
