import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IAuthResult, IAuthStatusData } from '../types/auth-response.type';
import { BusinessException } from 'src/common/errors/business.exception';
import { ErrorCode } from 'src/common/errors/error-codes.enum';
import { UserProfileDto } from 'src/modules/users/dto/user-create.dto';
import { EnvConfigService } from 'src/common/config/env/env-config.service';
// import { CloudinaryService } from 'src/common/config/cloudinary/cloudinary.service';
import { AuthFunctionsService } from './auth-functions.service';

@Injectable()
export class AuthActivitiesService {
  constructor(
    private prisma: PrismaService,
    private envConfig: EnvConfigService,
    // private cloudinaryService: CloudinaryService,
    private functions: AuthFunctionsService,
  ) {}

  async logout(userId: string, token: string): Promise<IAuthStatusData> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({ where: { id: userId } });
        if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

        await tx.session.deleteMany({
          where: {
            userId: user.id,
            token: token,
          },
        });

        return { success: true };
      });
    } catch (err) {
      console.log('error at logout service:', err);
      throw err;
    }
  }

  async refresh(userId: string, refreshToken: string): Promise<IAuthResult> {
    try {
      const sessions = await this.prisma.session.findMany({
        where: { userId: userId },
      });

      const currentSession = sessions.find((s) => s.token === refreshToken);

      if (!currentSession) {
        throw new BusinessException(ErrorCode.SESSION_BAD_ACCESS, {
          httpStatus: HttpStatus.FORBIDDEN,
        });
      }

      if (currentSession.expiresAt < new Date()) {
        await this.prisma.session.delete({ where: { id: currentSession.id } });
        throw new BusinessException(ErrorCode.EXPIRED, {
          httpStatus: HttpStatus.FORBIDDEN,
        });
      }

      const user = await this.prisma.user.findUnique({
        where: {
          id: userId,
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
        },
      });

      if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

      const tokens = await this.functions.getTokens({
        id: user.id,
        role: user.role,
      });

      await this.prisma.session.update({
        where: { id: currentSession.id },
        data: {
          token: tokens.refreshToken,
          expiresAt: new Date(
            Date.now() + this.envConfig.refreshExpires * 1000,
          ),
        },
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
      console.log('error at refresh service:', err);
      throw err;
    }
  }

  // async deleteAccount(
  //   userId: string,
  //   data: DeleteAccountDto,
  // ): Promise<IAuthStatusData> {
  //   try {
  //     const user = await this.prisma.user.findUnique({
  //       where: { id: userId },
  //       select: {
  //         id: true,
  //         userProfile: { select: { avatar: true } },
  //         accounts: {
  //           where: { authProvider: { provider: PROVIDERS.USER } },
  //           select: { password: true },
  //           take: 1,
  //         },
  //       },
  //     });
  //     if (!user) throw new BusinessException(ErrorCode.NOT_EXIST);

  //     // Yêu cầu nhập mật khẩu nếu tài khoản có đăng nhập bằng mật khẩu
  //     const baseAccount = user.accounts[0];
  //     if (baseAccount?.password) {
  //       if (!data.password) {
  //         throw new BusinessException(ErrorCode.PASSWORD_INCORRECT, {
  //           httpStatus: HttpStatus.UNAUTHORIZED,
  //         });
  //       }
  //       const isMatch = await bcrypt.compare(
  //         data.password,
  //         baseAccount.password,
  //       );
  //       if (!isMatch) {
  //         throw new BusinessException(ErrorCode.PASSWORD_INCORRECT, {
  //           httpStatus: HttpStatus.UNAUTHORIZED,
  //         });
  //       }
  //     }

  //     await this.prisma.$transaction(async (tx) => {
  //       // Chuyển quyền leader cho thành viên khác trước khi xóa
  //       const ledGroups = await tx.member.findMany({
  //         where: { id: userId, role: MEMBER_ROLE.OWNER },
  //         select: {
  //           group: {
  //             select: {
  //               id: true,
  //               ownerId: true,
  //               tree: { select: { id: true, ownerId: true } },
  //               members: {
  //                 select: { id: true, role: true },
  //               },
  //             },
  //           },
  //         },
  //       });

  //       for (const { group } of ledGroups) {
  //         const otherMembers = group.groupMembers.filter(
  //           (member) => member.memberId !== userId,
  //         );
  //         const successor =
  //           otherMembers.find((member) => member.role === MEMBER_ROLE.OWNER) ||
  //           otherMembers.find((member) => member.role === MEMBER_ROLE.MEMBER) ||
  //           otherMembers[0];

  //         if (successor) {
  //           await tx.groupMember.update({
  //             where: { id: successor.id },
  //             data: { role: MEMBER_ROLE.OWNER },
  //           });
  //           if (group.ownerId === userId) {
  //             await tx.group.update({
  //               where: { id: group.id },
  //               data: { ownerId: successor.memberId },
  //             });
  //           }
  //           if (group.tree && group.tree.ownerId === userId) {
  //             await tx.tree.update({
  //               where: { id: group.tree.id },
  //               data: { ownerId: successor.memberId },
  //             });
  //           }
  //         } else {
  //           // Không còn ai trong nhóm → xóa luôn cả nhóm
  //           await tx.group.delete({ where: { id: group.id } });
  //         }
  //       }

  //       await tx.authLog.deleteMany({ where: { userId } });
  //       await tx.activityLog.deleteMany({ where: { actorId: userId } });
  //       await tx.session.deleteMany({ where: { userId } });
  //       await tx.user.delete({ where: { id: userId } });
  //     });

  //     // Xóa media cá nhân trên Cloudinary (best-effort, không chặn việc xóa DB)
  //     if (user.userProfile?.avatar) {
  //       try {
  //         await this.cloudinaryService.destroyFile(
  //           user.userProfile.avatar,
  //           this.envConfig.folderUserName,
  //         );
  //       } catch (avatarErr) {
  //         console.log('failed to delete avatar on cloudinary:', avatarErr);
  //       }
  //     }

  //     return { success: true };
  //   } catch (err) {
  //     console.log('error at delete account service:', err);
  //     throw err;
  //   }
  // }
}
