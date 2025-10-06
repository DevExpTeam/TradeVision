export interface ConversationDetails {
    conversationId: string;
    email: string;
    is_free_user: boolean;
    status: string;
    last_message_time: string;
    is_human_replied: boolean;
    bot_type: string;
    last_slack_notification?: string;
    is_closed?: boolean;
    thread_id?: string;
    is_thread_run?: boolean;
}

export interface GetConversationDetails {
    id: string;
    email: string;
    is_free_user: boolean;
    status: string;
    last_message_time: string;
    is_human_replied: boolean;
    last_slack_notification?: string;
    is_closed?: boolean;
    thread_id?: string;
}

export interface MessageData {
    message_id: string;
    content: string;
    timestamp?: Date;
    is_replied?: boolean;
}

export interface ConversationUpdate {
    last_slack_notification: string;
    bot_type: string;
    is_closed: boolean;
    is_human_replied: boolean;
    last_message_time: string;
}
