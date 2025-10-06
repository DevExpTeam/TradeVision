import { IsNotEmpty } from 'class-validator';

export class SupportMailDTO {
    @IsNotEmpty()
    readonly user_id: string;
    @IsNotEmpty()
    readonly content: string;
}
