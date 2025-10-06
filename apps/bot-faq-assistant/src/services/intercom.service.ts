import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class IntercomService {
    private readonly logger = new Logger(IntercomService.name);
    private readonly intercomApiUrl = 'https://api.intercom.io';
    private readonly allowedUrl =
        process.env.IS_PROD === 'true'
            ? 'https://www.tradevision.io/'
            : 'https://optionswatch-next-staging.herokuapp.com/';

    async sendReply(conversationId: string, message: string, url: string): Promise<void> {
        const intercomAccessToken = process.env.INTERCOM_ACCESS_TOKEN;

        this.logger.log('isPROD', process.env.IS_PROD, 'allowedUrl', this.allowedUrl);

        if (!intercomAccessToken) {
            this.logger.error('Intercom Access Token is not set');
            throw new Error('Intercom Access Token is required to send replies');
        }

        this.logger.log('Current Url starts with staging', url.startsWith(this.allowedUrl));

        try {
            this.logger.log('Id', '7705675');
            if (url.startsWith(this.allowedUrl)) {
                this.logger.log('ANSWER', message);
                const response = await axios.post(
                    `${this.intercomApiUrl}/conversations/${conversationId}/reply`,
                    {
                        message_type: 'comment',
                        type: 'admin',
                        admin_id: '7705675',
                        body: message
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${intercomAccessToken}`,
                            'Content-Type': 'application/json',
                            'Intercom-Version': '2.11'
                        }
                    }
                );
                this.logger.log(`Reply sent to Intercom conversation ID: ${conversationId}`);
                return response.data;
            }
        } catch (error: any) {
            this.logger.error(`Failed to send reply to Intercom conversation ID: ${conversationId}`, error.stack);
            throw error;
        }
    }
}
