import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { isUUID } from 'class-validator';
// import { UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
// import { CloudinaryService } from 'src/common/config/cloudinary/cloudinary.service';
import { EnvConfigService } from 'src/common/config/env/env-config.service';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from '../dto/user-update.dto';
import { IUserData } from '../types/user-response.type';
import { StorageService } from 'src/common/config/storage/storage.service';

@Injectable()
export class UserUpdateService {
  constructor(
    private prisma: PrismaService,
    // private cloudinaryService: CloudinaryService,
    private storageService: StorageService,
    private envConfig: EnvConfigService,
  ) {}

  async update(
    targetId: string,
    userId: string,
    data: UpdateUserDto,
    file?: Express.Multer.File,
  ): Promise<IUserData> {
    console.log('data in update user service:', data);
    console.log('file in user update serivce:', file);
    if (!isUUID(targetId)) throw new NotFoundException(Exception.NOT_EXIST);
    if (targetId !== userId) throw new ForbiddenException(Exception.PEMRISSION);

    const profileUpdate: Prisma.UserProfileUpdateInput = {};
    const userUpdate: Prisma.UserUpdateInput = {};

    if (data.fullName) profileUpdate.fullName = data.fullName;
    if (data.biography) profileUpdate.biography = data.biography;
    if (data.memorableName !== undefined)
      profileUpdate.memorableName = data.memorableName;
    if (data.address !== undefined) profileUpdate.address = data.address;
    if (data.dateOfBirth) {
      const date = new Date(data.dateOfBirth);
      if (isNaN(date.getTime())) {
        throw new BadRequestException('Định dạng ngày tháng không hợp lệ');
      } else {
        profileUpdate.dateOfBirth = date;
      }
    }

    // //for cloudinary
    // if (file) {
    //   const upload: UploadApiResponse | UploadApiErrorResponse =
    //     await this.cloudinaryService.uploadFile(
    //       file,
    //       this.envConfig.folderUserName,
    //     );
    //   if ('secure_url' in upload && upload.secure_url) {
    //     profileUpdate.avatar = upload.secure_url as string;
    //   } else {
    //     throw new BadRequestException(Exception.UPLOAD_FAILED);
    //   }
    // }

    //for local storage
    if (file) {
      const url = await this.storageService.uploadMedia(file);
      if (!url) throw new BadRequestException(Exception.UPLOAD_FAILED);
      profileUpdate.avatar = url;
    }
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const userProfileResult = await tx.userProfile.update({
          where: { userId: targetId },
          data: profileUpdate,
          select: {
            fullName: true,
            avatar: true,
            biography: true,
            dateOfBirth: true,
          },
        });

        let userResult: { email: string } | null;
        if (Object.keys(userUpdate).length > 0) {
          userResult = await tx.user.update({
            where: { id: targetId },
            data: userUpdate,
            select: { email: true },
          });
        } else {
          userResult = await tx.user.findUnique({
            where: { id: targetId },
            select: { email: true },
          });
        }

        return {
          id: targetId,
          email: userResult?.email,
          userProfile: {
            ...userProfileResult,
            dateOfBirth: userProfileResult.dateOfBirth?.toISOString() ?? null,
          },
        };
      });

      return result;
    } catch (err) {
      console.log('transaction failed at update user: ', err);
      throw err;
    }
  }
}
