import { Injectable, Logger } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { IntercomService } from './intercom.service';
import { OpenAIService } from './openAi.service';
import { UserService } from './userData.servise';
import { IntercomConversationData } from '../interfaces/conversations.interfaces';
import { BOT_ASSISTANT_ID, BOT_TYPE, CONVERSATION_STATUS } from '../constants/conversation';

@Injectable()
export class ConversationService {
    private readonly logger = new Logger(ConversationService.name);

    constructor(
        private readonly messagingService: MessagingService,
        private readonly openAiService: OpenAIService,
        private readonly intercomService: IntercomService,
        private readonly userService: UserService
    ) {}

    private stripHtmlTags(html: string): string {
        return html.replace(/<\/?[^>]+(>|$)/g, '');
    }

    private generateId() {
        return Math.floor(Math.random() * Date.now()).toString(16);
    }

    async handleAdminReply(data: IntercomConversationData): Promise<void> {
        const conversationId = data.item.id;
        this.logger.log(`Handling admin reply data: ${JSON.stringify(data)}`);
        let message = data.item.conversation_parts.conversation_parts[0].body;

        const humanKeywords = ['hello, dear', 'hello dear', 'hi dear', 'greetings'];

        const shouldAssignToHuman = humanKeywords.some((keyword) => message.toLowerCase().includes(keyword));

        if (shouldAssignToHuman) {
            await this.messagingService.updateConversationPendingHumanResponse(
                conversationId,
                CONVERSATION_STATUS.PERSON
            );
            await this.messagingService.updateConversation(conversationId, {
                is_human_replied: true,
                last_message_time: new Date().toISOString()
            });
        }

        const conversation = await this.messagingService.getConversationById(conversationId);

        if (conversation.is_pending_human_response) {
            await this.messagingService.updateConversation(conversationId, {
                is_human_replied: true,
                last_message_time: new Date().toISOString()
            });
        }

        const messageId = this.generateId();
        message = this.stripHtmlTags(message);

        this.logger.log(`Handling admin reply for conversation ID: ${conversationId}`);
        await this.openAiService.addMessageToThread(conversation.thread_id, message);
        await this.messagingService.sendMessage(conversationId, message, messageId);
        await this.messagingService.markMessageAsReplied(conversationId, messageId);
    }

    async handleUserCreated(data: IntercomConversationData): Promise<void> {
        this.logger.log('Data for created conversation:', data.item);

        const conversationId = data.item.id;
        const email = data.item.source.author.email;
        const url = data.item.source.url;
        const message = this.stripHtmlTags(data.item.source.body);
        const messageId = data.item.conversation_parts.conversation_parts[0].id;

        this.logger.log(`Message ID: ${messageId}`);
        if (await this.messagingService.isMessageReplied(conversationId, messageId)) {
            this.logger.log('Message already replied to, exiting.');
            return;
        }

        const userInfo = await this.userService.getUserInfoByEmail(email);
        this.logger.log(`User payment status: ${userInfo?.isPayedUser}`);

        const openAIReply = await this.openAiService.createAndRunThread(
            message,
            process.env.OPENAI_BOT_ROUTING_ASSISTANT_ID
        );
        this.logger.log(`OpenAI reply: ${openAIReply.message}`);

        const conversationStatus = CONVERSATION_STATUS.BOT;

        const routingResultFromOpenAiInUpperCase = openAIReply.message.toUpperCase();
        this.logger.log(`OpenAI reply In UpperCase: ${routingResultFromOpenAiInUpperCase}`);

        const botType = Object.keys(BOT_TYPE).includes(routingResultFromOpenAiInUpperCase)
            ? BOT_TYPE[routingResultFromOpenAiInUpperCase as keyof typeof BOT_TYPE]
            : BOT_TYPE.UNKNOWN;

        this.logger.log(`OpenAI BOT TYPE: ${routingResultFromOpenAiInUpperCase}`);

        const bot_id = BOT_ASSISTANT_ID[botType as keyof typeof BOT_TYPE];

        const conversationDetails = {
            conversationId,
            email,
            last_slack_notification: '',
            bot_type: botType,
            is_free_user: !userInfo?.isPayedUser,
            status: conversationStatus,
            is_thread_run: false,
            last_message_time: new Date(data.item.created_at * 1000).toISOString(),
            is_human_replied: false,
            thread_id: '',
            is_closed: false
        };

        this.logger.log(`OpenAI conversationDetails: ${conversationDetails}`);

        await this.messagingService.saveConversation(conversationDetails);
        this.logger.log(`Conversation details saved for ID: ${conversationId}`);

        await this.messagingService.updateConversation(conversationId, { is_thread_run: true });

        const openAIBotReply =
            bot_id !== 'unknown'
                ? await this.openAiService.createAndRunThread(message, bot_id)
                : { thread_id: '', message: '' };

        await this.messagingService.updateConversation(conversationId, {
            is_thread_run: false,
            thread_id: openAIBotReply.thread_id
        });

        this.logger.log(`OpenAI thread_id: ${openAIBotReply.thread_id}`);

        await this.messagingService.sendMessage(conversationId, message, messageId);
        this.logger.log(`Message saved for conversation ID: ${conversationId}`);

        if (bot_id !== 'unknown') {
            await this.intercomService.sendReply(conversationId, openAIBotReply.message, url);
            await this.messagingService.markMessageAsReplied(conversationId, messageId);
            this.logger.log('Reply sent and message marked as replied.');
        } else {
            await this.messagingService.updateConversationPendingHumanResponse(
                conversationId,
                CONVERSATION_STATUS.PERSON
            );
            this.logger.log('Waiting for a human response.');
        }
    }

    async handleUserReply(data: IntercomConversationData): Promise<void> {
        const conversationId = data.item.id;
        const url = data.item.source.url;
        const message = this.stripHtmlTags(data.item.conversation_parts.conversation_parts[0].body);
        const messageId = data.item.conversation_parts.conversation_parts[0].id;

        this.logger.log(`Handling user reply with message ID: ${messageId}`);
        if (await this.messagingService.isMessageReplied(conversationId, messageId)) {
            this.logger.log(`Message ID: ${messageId} already replied to, exiting.`);
            return;
        }

        const conversation = await this.messagingService.getConversationById(conversationId);
        if (!conversation) {
            this.logger.log(`No conversation found with ID: ${conversationId}. Exiting.`);
            return;
        }

        if (conversation.status === CONVERSATION_STATUS.PERSON) {
            this.logger.log(`User waiting for the human response`);
            return;
        }

        if (conversation.is_thread_run) {
            this.logger.log(`Thread is running, please wait`);
            return;
        }

        const bot_id = BOT_ASSISTANT_ID[conversation.bot_type as keyof typeof BOT_TYPE] || '';

        this.logger.log(`Conversation bot_id: ${bot_id}.`);

        await this.messagingService.updateConversation(conversationId, { is_thread_run: true });

        const openAIReply =
            bot_id !== 'unknown'
                ? await this.openAiService.createAndRunThread(message, bot_id, conversation.thread_id)
                : { message: 'human' };

        await this.messagingService.updateConversation(conversationId, { is_thread_run: false });

        this.logger.log(`openAIReply: ${openAIReply}.`);

        const humanKeywords = ['human', 'agent'];

        const shouldAssignToHuman = humanKeywords.some((keyword) =>
            openAIReply.message.toLowerCase().includes(keyword)
        );

        this.logger.log(`openAI Should Assign to human?: ${shouldAssignToHuman}.`);

        if (shouldAssignToHuman) {
            await this.messagingService.updateConversationPendingHumanResponse(
                conversationId,
                CONVERSATION_STATUS.PERSON
            );
        } else {
            await this.messagingService.sendMessage(conversationId, message, messageId);
            this.logger.log(`Message saved for conversation ID: ${conversationId}`);
            await this.messagingService.markMessageAsReplied(conversationId, messageId);
            this.logger.log('Reply sent and message marked as replied.');
            await this.intercomService.sendReply(conversationId, openAIReply.message, url);
            this.logger.log('Send the reply.');
        }
    }

    async handleAdminClosed(data: IntercomConversationData): Promise<void> {
        const conversationId = data.item.id;
        this.logger.log(`conversationId: ${conversationId}`);

        await this.messagingService.updateConversation(conversationId, {
            is_closed: true
        });
        this.logger.log(`Conversation: ${conversationId} Succesfully closed`);
    }
}
