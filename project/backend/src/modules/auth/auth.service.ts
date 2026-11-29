import { Injectable } from '@nestjs/common';
import { AuthActivitiesService } from './services/auth-activities.service';
import { AuthLoginService } from './services/auth-login.service';
import { AuthPasswordService } from './services/auth-password.service';
import { AuthProviderService } from './services/auth-provider.service';
import {
  IAuthActionData,
  IAuthForgotPasswordData,
  IAuthLoginInfoData,
  IAuthResetPasswordData,
  IAuthResult,
  IAuthStatusData,
} from './types/auth-response.type';
import { RegisterDto } from './dto/register.dto';
import { AuthRegisterService } from './services/auth-register.service';
import { GoogleLoginDto } from './dto/google-login.dto';
import { LoginBaseDto } from './dto/login.dto';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyPasswordDto,
} from './dto/password.dto';
import { CreateBaseAuthDto } from './dto/create-base-auth.dto';
// import { DeleteAccountDto } from './dto/delete-account.dto';
import { ChangeEmailDto } from './dto/change-email.dto';
import { UnlinkProviderDto } from './dto/unlink-provider.dto';
import { VerifyGoogleDto } from './dto/verify-google.dto';

@Injectable()
export class AuthService {
  constructor(
    private authActivities: AuthActivitiesService,
    private authLogin: AuthLoginService,
    private authProvider: AuthProviderService,
    private authPassword: AuthPasswordService,
    private authRegister: AuthRegisterService,
  ) {}

  refresh(...args: [string, string]): Promise<IAuthResult> {
    return this.authActivities.refresh(...args);
  }

  register(
    ...args: [RegisterDto, { ipAddress: string; userAgent: string }]
  ): Promise<IAuthResult> {
    return this.authRegister.register(...args);
  }

  loginBase(
    ...args: [LoginBaseDto, { userAgent: string; ipAddress: string }]
  ): Promise<IAuthResult> {
    return this.authLogin.loginBase(...args);
  }

  loginGoogle(
    ...args: [GoogleLoginDto, { userAgent: string; ipAddress: string }]
  ): Promise<IAuthResult> {
    return this.authLogin.loginGoogle(...args);
  }

  resetPassword(...args: [ResetPasswordDto]): Promise<IAuthResetPasswordData> {
    return this.authPassword.resetPassword(...args);
  }

  forgotPassword(
    ...args: [ForgotPasswordDto]
  ): Promise<IAuthForgotPasswordData> {
    return this.authPassword.forgotPassword(...args);
  }

  changePassword(
    ...args: [string, ChangePasswordDto, string]
  ): Promise<IAuthActionData> {
    return this.authPassword.changePassword(...args);
  }

  createBaseAuth(
    ...args: [string, CreateBaseAuthDto]
  ): Promise<IAuthActionData> {
    return this.authProvider.createBaseAuth(...args);
  }

  logout(...args: [string, string]): Promise<IAuthStatusData> {
    return this.authActivities.logout(...args);
  }

  // deleteAccount(...args: [string, DeleteAccountDto]): Promise<IAuthStatusData> {
  //   return this.authActivities.deleteAccount(...args);
  // }

  changeEmail(
    ...args: [string, ChangeEmailDto, string]
  ): Promise<IAuthActionData> {
    return this.authProvider.changeEmail(...args);
  }

  unlinkProvider(
    ...args: [string, UnlinkProviderDto]
  ): Promise<IAuthActionData> {
    return this.authProvider.unlinkProvider(...args);
  }

  linkGoogle(...args: [string, GoogleLoginDto]): Promise<IAuthActionData> {
    return this.authProvider.linkGoogle(...args);
  }

  verifyPassword(
    ...args: [string, VerifyPasswordDto]
  ): Promise<IAuthLoginInfoData> {
    return this.authPassword.verifyPassword(...args);
  }

  verifyGoogle(
    ...args: [string, VerifyGoogleDto]
  ): Promise<IAuthLoginInfoData> {
    return this.authProvider.verifyGoogle(...args);
  }
}
