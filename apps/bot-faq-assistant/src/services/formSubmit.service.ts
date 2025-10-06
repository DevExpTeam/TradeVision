import { Injectable, Logger } from '@nestjs/common';
import { UserSubmitFormFeedback, UserSubmitFormInterface } from '../interfaces/formSubmit.interfaces';
import { UserService } from './userData.servise';
import { SlackCoreService } from './slackCore.service';

@Injectable()
export class FormSubmitService {
    private readonly logger = new Logger(FormSubmitService.name);

    constructor(private readonly userService: UserService, private readonly slackService: SlackCoreService) {}

    private async getUserStatusMessage(
        user_email: string,
        user_name: string,
        userInfo: any,
        issueDescription: string,
        issueType?: string
    ): Promise<string> {
        const userStatus = userInfo?.isPayedUser ? 'a premium' : 'a free';
        return (
            `The user with email: ${user_email} and name: ${user_name} is ${userStatus} user.` +
            (issueType ? ` They have an issue with ${issueType}.` : '') +
            ` The main reason is: ${issueDescription}.`
        );
    }

    async handleUserPaymentFormSubmit(data: UserSubmitFormInterface): Promise<void> {
        this.logger.log('Handling payment form submission');

        const { user_email, user_payment_description, user_name, user_issue_type } = data;
        const userInfo = await this.userService.getUserInfoByEmail(user_email);
        const message = await this.getUserStatusMessage(
            user_email,
            user_name,
            userInfo,
            user_payment_description,
            user_issue_type
        );

        await this.slackService.sendNotification(message, '#user-billing-support');
        this.logger.log('User payment form notification sent');
    }

    async handleUserEmailFormSubmit(data: UserSubmitFormInterface): Promise<void> {
        this.logger.log('Handling email form submission');

        const { user_email, user_payment_description, user_name, user_issue_type } = data;
        const userInfo = await this.userService.getUserInfoByEmail(user_email);
        const message = await this.getUserStatusMessage(
            user_email,
            user_name,
            userInfo,
            user_payment_description,
            user_issue_type
        );

        await this.slackService.sendNotification(message, '#user-email-support');
        this.logger.log('User email form notification sent');
    }

    async handleFeedBackFormSubmit(data: UserSubmitFormFeedback): Promise<void> {
        this.logger.log('Handling feedback form submission');

        const { user_email, user_description, user_name } = data;
        const userInfo = await this.userService.getUserInfoByEmail(user_email);
        const message = await this.getUserStatusMessage(user_email, user_name, userInfo, user_description);

        await this.slackService.sendNotification(message, '#user-feedback-support');
        this.logger.log('User feedback form notification sent');
    }

    async handleCoreFormSubmit(data: UserSubmitFormFeedback): Promise<void> {
        this.logger.log('Handling feedback form submission');

        const { user_email, user_description, user_name } = data;
        const userInfo = await this.userService.getUserInfoByEmail(user_email);
        const message = await this.getUserStatusMessage(user_email, user_name, userInfo, user_description);

        await this.slackService.sendNotification(message, '#user-core-system-support');
        this.logger.log('User feedback form notification sent');
    }
}
