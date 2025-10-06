export interface Update {
    id: string;
    title: string;
    subtitle: string;
    image_url?: string;
    button_1_text?: string;
    button_2_text?: string;
    button_1_link?: string;
    expiration_epoch?: number;
    schedule_ts?: number;
    is_it_helpful: number;
    is_not_helpful: number;
    trigger_tooltip: boolean;
}
