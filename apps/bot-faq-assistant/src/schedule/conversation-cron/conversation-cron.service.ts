import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { SlackService } from '../slack/slack.service';
import { FirebaseDbService } from '../../services/firebaseDb.service';
import { CONVERSATION_STATUS } from '../../constants/conversation';

@Injectable()
export class ConversationCronService {
    private readonly logger = new Logger(ConversationCronService.name);

    constructor(private readonly firebaseService: FirebaseDbService, private readonly slackService: SlackService) {}

    @Cron('*/15 * * * *')
    async checkPendingConversations() {
        this.logger.log('Running cron job to check pending conversations...');

        const allConversations = await this.firebaseService.getAllConversations();

        for (const conversation of allConversations) {
            this.logger.log(`conversation notify ${conversation.id}`, conversation.status, conversation.is_free_user);
            if (
                conversation.status === CONVERSATION_STATUS.PERSON &&
                !conversation.is_human_replied &&
                !conversation.last_slack_notification &&
                !conversation.is_closed
            ) {
                await this.firebaseService.updateConversation(conversation.id, {
                    last_slack_notification: new Date().toISOString()
                });

                const message = `Conversation with ID: ${conversation.id} is waiting for your response. The user is ${
                    conversation.is_free_user ? 'a free user' : 'a premium user'
                }. Link: ${process.env.INTERCOM_LINK}${conversation.id}`;
                try {
                    await this.slackService.sendNotification(message);
                    this.logger.log('Notification sent');
                } catch (err) {
                    this.logger.log('err', err);
                }
            }
        }
    }
}
