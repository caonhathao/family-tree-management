import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { envValidationSchema } from './common/config/env/env';
import config from './common/config/env/config';
import { FamilyModule } from './modules/tree/tree.module';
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
    FamilyModule,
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
