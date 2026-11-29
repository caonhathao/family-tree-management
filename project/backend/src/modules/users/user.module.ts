import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { StorageModule } from 'src/common/config/storage/storage.module';
import { UserGetService } from './services/user-get.service';
import { UserUpdateService } from './services/user-update.service';
// import { CloudinaryModule } from 'src/common/config/cloudinary/cloudinary.module';

@Module({
  // imports: [CloudinaryModule],
  imports: [StorageModule],
  controllers: [UserController],
  providers: [UserService, UserGetService, UserUpdateService],
  exports: [UserService],
})
export class UserModule {}
