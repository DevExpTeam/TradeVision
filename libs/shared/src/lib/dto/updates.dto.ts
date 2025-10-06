import { IsNotEmpty } from 'class-validator';

export class CreateUpdateDto {
    @IsNotEmpty()
    readonly title: string;

    @IsNotEmpty()
    readonly subtitle: string;

    readonly image_url?: string;

    readonly button_1_text?: string;

    readonly button_1_link?: string;

    readonly button_2_link?: string;

    readonly expiration_epoch?: number;

    readonly schedule_ts?: number;

    readonly trigger_tooltip?: boolean;
}

export class UpdateUpdateDto extends CreateUpdateDto {
    @IsNotEmpty()
    readonly id: string;
}

export class RateResourceDto {
    readonly id: string;
    readonly is_it_helpful: boolean;
}
