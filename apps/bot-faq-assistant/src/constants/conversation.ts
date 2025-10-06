export const CONVERSATION_STATUS = {
    BOT: 'bot',
    BOT_CONVERSATION: 'bot_conversation',
    PERSON: 'person'
};

export const BOT_TYPE = {
    BILLING: 'BILLING',
    CORE: 'CORE',
    CHART: 'CHART',
    EMAIL: 'EMAIL',
    FEEDBACK: 'FEEDBACK',
    UNKNOWN: 'UNKNOWN'
};

export const BOT_ASSISTANT_ID = {
    BILLING: process.env.OPENAI_BOT_BILLING_ASSISTANT_ID,
    CORE: process.env.OPENAI_BOT_CORE_ASSISTANT_ID,
    CHART: process.env.OPENAI_BOT_CHART_ASSISTANT_ID,
    EMAIL: process.env.OPENAI_BOT_EMAIL_ASSISTANT_ID,
    FEEDBACK: process.env.OPENAI_BOT_FEEDBACK_ASSISTANT_ID,
    UNKNOWN: 'unknown'
};

export const BOT_SLACK_CHANNELS = {
    BILLING: '#user-billing-support',
    CORE: '#user-core-system-support',
    FEEDBACK: '#user-feedback-support',
    EMAIL: '#user-email-support'
};
