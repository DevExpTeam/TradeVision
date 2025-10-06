import { Injectable } from '@nestjs/common';
import { WebClient } from '@slack/web-api';

@Injectable()
export class SlackCoreService {
    private slackClient: WebClient;

    constructor() {
        this.slackClient = new WebClient(process.env.SLACK_TOKEN);
    }

    async sendNotification(message: string, channel = '#support'): Promise<void> {
        await this.slackClient.chat.postMessage({
            text: message,
            channel
        });
    }
}
