export enum UpdatesColEnum {
    TITLE = 'title',
    SUBTITLE = 'subtitle',
    IMAGE_URL = 'image_url',
    BUTTON_1_TEXT = 'button_1_text',
    BUTTON_1_LINK = 'button_1_link',
    BUTTON_2_TEXT = 'button_2_text',
    EXPIRATION_EPOCH = 'expiration_epoch',
    IS_IT_HELPFUL = 'is_it_helpful',
    SCHEDULE_TS = 'schedule_ts',
    TRIGGER_TOOLTIP = 'trigger_tooltip'
}

export const UpdateCol = { ...UpdatesColEnum };
export type UpdateCol = (typeof UpdateCol)[keyof typeof UpdateCol];
