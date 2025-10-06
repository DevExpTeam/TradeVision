import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { CommissionValue, RequestModel, Role } from '@optionswatch/common';
import {
    AccountLoginDTO,
    AdapaterAccountDTO,
    AdapterUserPartialDTO,
    AdapterUserWithoutIdDTO,
    CheckAccountExistsDTO,
    CheckEmailDTO,
    CheckUserCreateWithoutPasswordDTO,
    ConfirmBindingEmailDTO,
    ConfirmEmailDTO,
    CreateFindPasswordVerificationCodeDTO,
    CreateSessionDTO,
    FindPasswordDTO,
    FirebaseService,
    GetAllUsersDTO,
    GetUserSubscriptionsDTO,
    ProviderProviderAccountDTO,
    RegisterDto,
    ResetPasswordAuthorizedDTO,
    SataEmailOptInDTO,
    SetResetBoundEmailDTO,
    StripeService,
    UpdateSessionDTO,
    UpdateUserEmailAndPasswordDTO,
    UpdateUserEmailDTO,
    UpdateUserSurveyDataDTO,
    UseVerificationTokenDTO,
    UserService,
    VeirfyFindPasswordVerificationCodeDTO,
    VerificationTokenDTO,
    VerifyResetEmailVerficationCodeDTO,
    GotAcademyDTO
} from '@optionswatch/shared';
import { Auth } from '../auth/auth.decorator';
import { SecretGuard } from '../auth/secret.guard';

@Controller({ path: 'user' })
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly stripeService: StripeService,
        private readonly firebaseService: FirebaseService
    ) {}

    @Auth(Role.Admin)
    @Get('/get_all_users')
    getAllUsers(@Query() query: GetAllUsersDTO) {
        const { page, page_size, startDate, endDate } = query;
        return this.userService.getAllUsers({ page: page, pageSize: page_size }, startDate, endDate);
    }

    @Auth(Role.Admin)
    @Post('/admin_reset_password')
    adminResetPassword(@Body() body: FindPasswordDTO) {
        return this.userService.adminResetPassword(body);
    }

    @Auth(Role.Admin)
    @Patch('/admin_update_user_email')
    async adminUpdateUserEmail(@Body() body: UpdateUserEmailDTO) {
        const user = await this.userService.getUserByEmail(body.emailFrom);
        // Didn't find user to update
        if (!user) return { success: false };

        await this.userService.updateUserEmail({
            oldEmail: body.emailFrom,
            newEmail: body.emailTo,
            userId: user.id
        });
        await this.stripeService.updateSubscriptionEmail({ userId: user.id, email: body.emailTo });

        return { success: true };
    }

    @Auth(Role.User)
    @Get('/user_subscriptions_by_user_id')
    async getUserSubscript(@Req() request: RequestModel) {
        const userId = request.userId;
        return await this.userService.getUserSubscriptionsById(userId);
    }

    @Auth(Role.Admin)
    @Get('/user_subscriptions_by_email')
    async async(@Body() body: GetUserSubscriptionsDTO) {
        const user = await this.userService.getUserByEmail(body.email, ['subscriptions']);
        return { user };
    }

    @Auth(Role.Admin)
    @Delete('/delete_user/:id')
    async deleteUser(@Param('id') id: string) {
        await this.firebaseService.deleteUser(id);
        return this.userService.deleteUser(id);
    }

    @Delete('/delete/:id')
    @Auth(Role.User)
    deleteUserByUserRole(@Param('id') id: string) {
        return this.userService.deleteUser(id);
    }

    @Post('/upsert_got_academy_students')
    createGotAcademyUser(@Query() query: GotAcademyDTO) {
        const { name, email } = query;
        return this.userService.createGotAcademyUser({ name, email });
    }

    @Auth(Role.Admin)
    @Get('/master_password')
    getMasterPassword() {
        return this.userService.generateAndSaveMasterPassword();
    }

    @Post('/update_sata_email_opt_in')
    @Auth(Role.User)
    updateDataEmailOptIn(@Req() request: RequestModel, @Body() body: SataEmailOptInDTO) {
        const userId = request.userId;
        return this.userService.updateSataEmailOptIn(userId, body.optIn);
    }

    @Post('/create_user')
    createUser(@Body() body: AdapterUserWithoutIdDTO) {
        return this.userService.createUser(body);
    }

    @Get('/get_user/:id')
    getUser(@Param('id') id: string) {
        return this.userService.getUser(id);
    }

    @Auth(Role.User)
    @Post('/update-commission')
    updateCommission(@Req() request: RequestModel, @Body() body: { commission: CommissionValue }) {
        const userId = request.userId;

        return this.userService.updateCommission({ userId, commission: body.commission });
    }

    @Post('/generate_user_token_by_email/:email')
    generateUserTokenByEmail(@Param('email') email: string) {
        const decodedEmail = decodeURIComponent(email);
        return this.userService.generateUserTokenByEmail(decodedEmail);
    }

    @Get('/get_user_by_email/:email')
    getUserByEmail(@Param('email') email: string) {
        const decodedEmail = decodeURIComponent(email);
        return this.userService.getUserByEmail(decodedEmail);
    }

    @Get('/get_user_by_firebase_id/:firebaseId')
    getUserByFirebaseId(@Param('firebaseId') firebaseId: string) {
        const decodedFirebaseId = decodeURIComponent(firebaseId);
        return this.userService.getUserByFirebaseId(decodedFirebaseId);
    }

    @Get('/get_user_by_account')
    getUserByAccount(@Query('provider') provider: string, @Query('providerAccountId') providerAccountId: string) {
        return this.userService.getUserByAccount({
            provider,
            providerAccountId
        } as ProviderProviderAccountDTO);
    }

    @Post('/link_account')
    linkAccount(@Body() body: AdapaterAccountDTO) {
        return this.userService.linkAccount(body);
    }

    @Post('/create_session')
    createSession(@Body() body: CreateSessionDTO) {
        return this.userService.createSession(body);
    }

    @Get('/get_session_and_user/:sessionToken')
    getSessionAndUser(@Param('sessionToken') sessionToken: string) {
        return this.userService.getSessionAndUser(sessionToken);
    }

    @Post('/update_session')
    updateSession(@Body() body: UpdateSessionDTO) {
        return this.userService.updateSession(body);
    }

    @Post('/delete_session/:sessionToken')
    deleteSession(@Param('sessionToken') sessionToken: string) {
        return this.userService.deleteSession(sessionToken);
    }

    @Post('/update_user')
    updateUser(@Body() body: AdapterUserPartialDTO) {
        return this.userService.updateUser(body);
    }

    @Post('/create_verification_token')
    createVerificationToken(@Body() body: VerificationTokenDTO) {
        return this.userService.createVerificationToken(body);
    }

    @Post('/use_verification_token')
    useVerificationToken(@Body() body: UseVerificationTokenDTO) {
        return this.userService.useVerificationToken(body);
    }

    @Auth(Role.User)
    @Post('/create_reset_email_verification_code')
    createResetEmailVerficationCode(@Req() request: RequestModel) {
        const userId = request.userId;
        return this.userService.createResetEmailVerficationCode({ userId });
    }

    @Auth(Role.User)
    @Patch('/verify_reset_email_verification_code')
    verifyResetEmailVerficationCode(@Req() request: RequestModel, @Body() body: VerifyResetEmailVerficationCodeDTO) {
        const userId = request.userId;

        return this.userService.verifyResetEmailVerficationCode({ userId, ...body });
    }

    // @Auth(Role.User)
    // @Patch('/set_reset_bound_email')
    // setResetBoundEmail(@Req() request: RequestModel, @Body() body: SetResetBoundEmailDTO) {
    //     const userId = request.userId;

    //     return this.userService.setResetBoundEmail({ userId, ...body });
    // }

    @Auth(Role.User)
    @Patch('/update_user_email_without_confirmation')
    updateUserEmailWithoutConfirmation(@Req() request: RequestModel, @Body() body: SetResetBoundEmailDTO) {
        const userId = request.userId;

        return this.userService.resetEmailWithoutConfirmation({ userId, ...body });
    }

    @Auth(Role.User)
    @Patch('/confirm_binding_email')
    async confirmBindingEmail(@Req() request: RequestModel, @Body() body: ConfirmBindingEmailDTO) {
        const userId = request.userId;
        const res = await this.userService.confirmBindingEmail({ userId, ...body });

        if (res.success) {
            this.stripeService.updateSubscriptionEmail({ userId, email: res?.email });
        }

        return res;
    }

    @Auth(Role.User)
    @Patch('/confirm_email')
    async confirmEmail(@Req() request: RequestModel, @Body() body: ConfirmEmailDTO) {
        const userId = request.userId;
        const res = await this.userService.confirmEmail({ userId, ...body });

        // if (res.success) {
        //     this.stripeService.updateSubscriptionEmail({ userId, email: res?.email });
        // }

        return res;
    }

    @Auth(Role.User)
    @Patch('/update_user_email_and_password')
    async updateUserEmailAndPassword(@Req() request: RequestModel, @Body() body: UpdateUserEmailAndPasswordDTO) {
        const userId = request.userId;
        const res = await this.userService.updateUserEmailAndPassword({ userId, ...body });

        // if (res.success) {
        //     this.stripeService.updateSubscriptionEmail({ userId, email: res?.email });
        // }

        return res;
    }

    @Auth(Role.User)
    @Patch('/update_user_survey_data')
    async updateUserSurveyData(@Req() request: RequestModel, @Body() body: UpdateUserSurveyDataDTO) {
        const userId = request.userId;
        const res = await this.userService.updateUserSurveyData(userId, { ...body });

        // if (res.success) {
        //     this.stripeService.updateSubscriptionEmail({ userId, email: res?.email });
        // }

        return res;
    }

    @Auth(Role.User)
    @Post('/send_confirm_email_email')
    async sendConfirmEmailEmail(@Req() request: RequestModel) {
        const userId = request.userId;
        const res = await this.userService.sendConfirmEmailEmail(userId);

        return res;
    }

    @Post('/check_email')
    async checkEmail(@Body() { email }: CheckEmailDTO) {
        return this.userService.checkEmail(email);
    }

    @Post('/register')
    async register(@Body() body: RegisterDto) {
        return this.userService.register(body);
    }

    @Post('/account/login')
    async accountLogin(@Body() body: AccountLoginDTO) {
        return this.userService.accountLogin(body);
    }

    @Post('/create_find_password_verification_code')
    async createFindPasswordVerificationCode(@Body() body: CreateFindPasswordVerificationCodeDTO) {
        return this.userService.createFindPasswordVerificationCode(body);
    }

    @Post('/verify_find_password_verification_code')
    async verifyFindPasswordVerificationCode(@Body() body: VeirfyFindPasswordVerificationCodeDTO) {
        return this.userService.verifyFindPasswordVerificationCode(body);
    }

    @Patch('/find_password')
    async findPassword(@Body() body: FindPasswordDTO) {
        return this.userService.findPassword(body);
    }

    @Auth(Role.User)
    @Patch('/reset_password_authorized')
    async resetPasswordAuthorized(@Req() request: RequestModel, @Body() body: ResetPasswordAuthorizedDTO) {
        const userId = request.userId;
        return this.userService.resetPasswordAuthorized({ ...body, userId });
    }

    @Post('/check_account_exists')
    async checkAccountExists(@Body() body: CheckAccountExistsDTO) {
        return this.userService.checkAccountExists(body);
    }

    @Post('/create_user_without_password')
    @UseGuards(SecretGuard)
    async createUserWithoutPassword(@Body() body: CheckUserCreateWithoutPasswordDTO) {
        return this.userService.createUserWithoutPassword(body);
    }
}
