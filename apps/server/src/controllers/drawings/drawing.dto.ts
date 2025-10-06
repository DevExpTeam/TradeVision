import { IsNotEmpty } from 'class-validator';
import { DrawingJSON } from '@optionswatch/common';

export class DrawingListDto {
    @IsNotEmpty()
    readonly ticker: string;
    readonly list: DrawingJSON[];
}
