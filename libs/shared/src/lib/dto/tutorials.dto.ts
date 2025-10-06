import { IsNotEmpty } from 'class-validator';

export class CreateTutorialDto {
    @IsNotEmpty()
    readonly title: string;

    @IsNotEmpty()
    readonly description: string;

    readonly video_url: string;

    @IsNotEmpty()
    readonly category: string;
}

export class UpdateTutorialDto extends CreateTutorialDto {
    @IsNotEmpty()
    readonly id: string;
}

export class UpdateCategoryOrderDto {
    @IsNotEmpty()
    readonly categoryId: string;

    @IsNotEmpty()
    readonly order: number;
}
