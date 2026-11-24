import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { envValidationSchema } from './common/config/env/env';
import config from './common/config/env/config';
import { TreeModule } from './modules/tree/tree.module';
import { EnvConfigModule } from './common/config/env/env-config.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

import { GroupModule } from './modules/group/group.module';
import { UserModule } from './modules/users/user.module';
import { MemberModule } from './modules/members/members.module';
import { InviteModule } from './modules/invite/invite.module';
import { ScheduleModule } from '@nestjs/schedule';
import { TaskModule } from './schedule/task-schedule.module';
import { PassportModule } from '@nestjs/passport';
import { HealthCheckModule } from './modules/health-check/health-check.module';
import { EventsModule } from './modules/events/events.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { StorageModule } from './common/config/storage/storage.module';
import { TrashModule } from './modules/trash/trash.module';
import { AlbumModule } from './modules/albums/albums.module';
import { MediaModule } from './modules/media/media.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      expandVariables: true,
      envFilePath: ['.env.local', '.env'],
      load: [config],
      validationSchema: envValidationSchema,
    }),
    EnvConfigModule,
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    TreeModule,
    // CloudinaryModule,
    GroupModule,
    UserModule,
    MemberModule,
    InviteModule,
    TaskModule,
    PassportModule,
    HealthCheckModule,
    EventsModule,
    NotificationsModule,
    StorageModule,
    TrashModule,
    AlbumModule,
    MediaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
  exports: [],
})
export class AppModule {}
