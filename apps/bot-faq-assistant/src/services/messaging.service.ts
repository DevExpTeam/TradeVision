import { Injectable } from '@nestjs/common';
import { FirebaseDbService } from './firebaseDb.service';

@Injectable()
export class MessagingService {
    constructor(private firebaseService: FirebaseDbService) {}

    async saveConversation(conversationDetails: any) {
        await this.firebaseService.saveConversationDetails(conversationDetails);
    }

    async updateConversation(
        conversationId: string,
        updates: Partial<{
            last_slack_notification: string;
            is_closed: boolean;
            is_thread_run: boolean;
            is_human_replied: boolean;
            thread_id: string;
            last_message_time: string;
        }>
    ): Promise<void> {
        await this.firebaseService.updateConversation(conversationId, updates);
    }

    async sendMessage(conversationId: string, message: string, message_id: string): Promise<void> {
        await this.firebaseService.saveMessage(conversationId, {
            content: message,
            message_id,
            timestamp: new Date()
        });
    }

    async getMessages(conversationId: string): Promise<any[]> {
        return this.firebaseService.getMessages(conversationId);
    }

    async getConversationById(conversationId: string): Promise<any> {
        return this.firebaseService.getConversationDetails(conversationId);
    }

    async updateConversationPendingHumanResponse(conversationId: string, conversationStatus: string): Promise<void> {
        await this.firebaseService.updateConversationPendingHumanResponse(conversationId, conversationStatus);
    }

    async markMessageAsReplied(conversationId: string, message_id: string): Promise<void> {
        await this.firebaseService.markMessageAsReplied(conversationId, message_id);
    }

    async isMessageReplied(conversationId: string, message_id: string): Promise<boolean> {
        return await this.firebaseService.isMessageReplied(conversationId, message_id);
    }
}
