export interface IntercomWebhookData {
    topic: string;
    data: IntercomConversationData;
}

export interface IntercomConversationData {
    item: IntercomConversationItem;
}

export interface IntercomConversationItem {
    id: string;
    source: IntercomSource;
    conversation_parts: IntercomConversationParts;
    created_at: number;
}

export interface IntercomSource {
    body: string;
    author: IntercomAuthor;
    url: string;
}

export interface IntercomAuthor {
    email: string;
    name: string;
}

export interface IntercomConversationParts {
    conversation_parts: IntercomPart[];
}

export interface IntercomPart {
    id: string;
    body: string;
}

export interface UserInfo {
    isPayedUser: boolean;
}

export interface ConversationDetails {
    conversationId: string;
    name: string;
    email: string;
    is_free_user: boolean;
    is_pending_human_response: boolean;
    last_message_time: string;
    is_human_replied: boolean;
    last_slack_notification: string;
    is_closed: boolean;
}
