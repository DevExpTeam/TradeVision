import { Body, Controller, Delete, Get, Post } from '@nestjs/common';
import { Role } from '@optionswatch/common';
import { MailService } from '@optionswatch/shared';
import { Auth } from '../../controllers/auth/auth.decorator';

@Controller('mail')
export class MailController {
    constructor(private readonly mailService: MailService) {}

    @Auth(Role.Admin)
    @Post('/send_welcome_email')
    sendWelcomeMail(@Body('email') email: string) {
        return this.mailService.sendWelcomeEmail(email);
    }

    @Auth(Role.Admin)
    @Get('/get_unsubscribe_user_statuses')
    async getUnsubscribeUserStatuses(@Body('email') email: string) {
        return await this.mailService.getUnsubscribeStatuses(email);
    }

    @Auth(Role.Admin)
    @Post('/add_user_to_unsubscribe')
    addUserToMarketingEmail(@Body('email') email: string, @Body('groupId') groupId: number) {
        return this.mailService.addUserToMarketingEmail(email, groupId);
    }

    @Auth(Role.Admin)
    @Delete('/delete_user_from_unsubscribe')
    deleteUserFromMarketingEmail(@Body('email') email: string, @Body('groupId') groupId: number) {
        return this.mailService.deleteUserFromMarketingEmail(email, groupId);
    }
}
