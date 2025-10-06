import { TrendAiEmailSetting } from '@optionswatch/common';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class ApplyCouponDTO {
    @IsNotEmpty()
    couponCode: string;
}

export class SataEmailOptInDTO {
    @IsNotEmpty()
    optIn: TrendAiEmailSetting;
}

export class GotAcademyDTO {
    @IsOptional()
    @IsString()
    email?: string;

    @IsOptional()
    @IsString()
    name?: string;
}

export class AdapterUserWithoutIdDTO {
    @IsNotEmpty()
    @IsEmail()
    email: string | null;

    name: string | null;
    emailVerified: string | null;
    image: string | null;
    createdAt: number;
    updatedAt: number;
}

export class AdapterUserPartialDTO {
    email?: string;
    name?: string;
    emailVerified?: string;
    image?: string;
    createdAt?: number;
    updatedAt?: number;
}

export class ProviderProviderAccountDTO {
    provider: string;
    providerAccountId: string;
}

export class AdapaterAccountDTO {
    providerAccountId: string;
    userId: string;
    provider: string;
    type: 'oauth' | 'email' | 'credentials';
}

export class CreateSessionDTO {
    sessionToken: string;
    userId: string;
    expires: string;
}

export class UpdateSessionDTO {
    sessionToken: string;
    userId: string;
    expires: string;
}

export class VerificationTokenDTO {
    identifier: string;
    expires: string;
    token: string;
}

export class UseVerificationTokenDTO {
    identifier: string;
    token: string;
}

export class VerifyResetEmailVerficationCodeDTO {
    code: string;
}

export class SetResetBoundEmailDTO {
    @IsEmail()
    email: string;
    code: string;
}

export class SetResetBoundEmailWithoutConfirmationDTO {
    @IsEmail()
    email: string;
}

export class ConfirmBindingEmailDTO {
    token: string;
}

export class ConfirmEmailDTO {
    token: string;
}

export class CheckEmailDTO {
    @IsEmail()
    email: string;
}

export class RegisterDto {
    @IsEmail()
    email: string;

    @MinLength(6)
    password: string;
}

export class AccountLoginDTO {
    @IsEmail()
    email: string;

    @MinLength(6)
    password: string;
}

export class CreateFindPasswordVerificationCodeDTO {
    @IsEmail()
    email: string;
}

export class VeirfyFindPasswordVerificationCodeDTO {
    @IsEmail()
    email: string;

    code: string;
}

export class FindPasswordDTO {
    @IsEmail()
    email: string;

    @MinLength(6)
    password: string;

    code: string;
}

export class ResetPasswordAuthorizedDTO {
    @IsEmail()
    email: string;

    @MinLength(6)
    password: string;

    userId: string;
}

export class UpdateUserEmailDTO {
    @IsEmail()
    emailFrom: string;

    @IsEmail()
    emailTo: string;
}

export class UpdateUserEmailAndPasswordDTO {
    @IsEmail()
    email: string;

    @MinLength(6)
    password: string;
}

export class UpdateUserSurveyDataDTO {
    name: string;
    phone: string;
    whatDescribesYouBest: string;
    howDidYouFindOutAboutUs: string;
}

export class GetUserSubscriptionsDTO {
    @IsEmail()
    email: string;
}

export class CheckAccountExistsDTO {
    @IsEmail()
    email: string;
}

export class CheckUserCreateWithoutPasswordDTO {
    @IsEmail()
    email: string;

    @IsNotEmpty()
    uid: string;

    @IsOptional()
    name?: string;
}

export class ResetPasswordDTO {
    @MinLength(6)
    password: string;

    @MinLength(6)
    newPassword: string;
}

export class GetAllUsersDTO {
    @IsNotEmpty()
    @Transform(({ value }) => parseInt(value))
    page: number;

    @IsNotEmpty()
    @Transform(({ value }) => parseInt(value))
    page_size: number;

    @IsOptional()
    startDate?: string;

    @IsOptional()
    endDate?: string;
}
