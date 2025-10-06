import { Controller, Post, Body, HttpException, HttpStatus, Logger, Res } from '@nestjs/common';
import { ConversationService } from '../services/conversation.service';
import type { Response } from 'express';
import type { IntercomWebhookData } from '../interfaces/conversations.interfaces';

@Controller('webhook/intercom')
export class ConversationController {
    private readonly logger = new Logger(ConversationController.name);
    constructor(private readonly conversationService: ConversationService) {
        this.logger.log('ConversationService initialized');
    }

    @Post()
    async handleWebhook(@Body() payload: IntercomWebhookData, @Res() res: Response): Promise<void> {
        if (!payload || !payload.topic) {
            this.logger.error('Invalid payload received', payload);
            throw new HttpException('Invalid payload', HttpStatus.BAD_REQUEST);
        }

        this.logger.log('PAYLOAD TOPIC', payload.topic);

        try {
            switch (payload.topic) {
                case 'conversation.admin.replied':
                    await this.conversationService.handleAdminReply(payload.data);
                    break;
                case 'conversation.user.created':
                    await this.conversationService.handleUserCreated(payload.data);
                    break;
                case 'conversation.user.replied':
                    await this.conversationService.handleUserReply(payload.data);
                    break;
                case 'conversation.admin.closed':
                    await this.conversationService.handleAdminClosed(payload.data);
                    break;
                default:
                    this.logger.error('Unhandled event', payload.topic);
            }
            this.logger.log('Success handled the controller');
            res.status(HttpStatus.OK).send({
                message: 'Webhook processed successfully'
            });
        } catch (error: any) {
            this.logger.error('Error processing webhook', error.message);
            throw new HttpException(
                typeof error === 'string' ? error : 'Error processing webhook',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
}
