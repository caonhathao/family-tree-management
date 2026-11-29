import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/user-update.dto';
import { UserUpdateService } from './services/user-update.service';
import { UserGetService } from './services/user-get.service';
import {
  IAuthLogListData,
  IAuthProviderData,
  IUserData,
  IUserListData,
} from './types/user-response.type';

@Injectable()
export class UserService {
  constructor(
    private userUpdateService: UserUpdateService,
    private userGetService: UserGetService,
  ) {}

  async update(
    ...args: [string, string, UpdateUserDto, Express.Multer.File?]
  ): Promise<IUserData> {
    return this.userUpdateService.update(...args);
  }

  async getAll(
    ...args: [string, number?, number?, string?, string?]
  ): Promise<IUserListData> {
    return this.userGetService.getAll(...args);
  }

  async get(...args: [string, string, string?]): Promise<IUserData> {
    return this.userGetService.get(...args);
  }

  async getAuthProviders(
    ...args: [string, string]
  ): Promise<IAuthProviderData[]> {
    return this.userGetService.getAuthProviders(...args);
  }

  async getAuthLogs(
    ...args: [string, string, number?, number?]
  ): Promise<IAuthLogListData> {
    return this.userGetService.getAuthLogs(...args);
  }
}
