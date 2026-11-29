// src/modules/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { EnvConfigModule } from 'src/common/config/env/env-config.module';
// import { CloudinaryModule } from 'src/common/config/cloudinary/cloudinary.module';
import { AtStrategy, RtStrategy } from './strategies/jwt.strategy';
import { AuthActivitiesService } from './services/auth-activities.service';
import { AuthFunctionsService } from './services/auth-functions.service';
import { AuthLoginService } from './services/auth-login.service';
import { AuthPasswordService } from './services/auth-password.service';
import { AuthProviderService } from './services/auth-provider.service';
import { AuthRegisterService } from './services/auth-register.service';

@Module({
  // imports: [JwtModule.register({}), EnvConfigModule, CloudinaryModule],
  imports: [JwtModule.register({}), EnvConfigModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    AtStrategy,
    RtStrategy,
    AuthActivitiesService,
    AuthFunctionsService,
    AuthLoginService,
    AuthPasswordService,
    AuthProviderService,
    AuthRegisterService,
  ],
  exports: [AuthService],
})
export class AuthModule {}
