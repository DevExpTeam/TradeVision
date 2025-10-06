import { IsString, IsEmail, IsOptional, IsObject } from 'class-validator';

class RewardfulObjectDTO {
    @IsString()
    id: string;

    @IsString()
    first_name: string;

    @IsString()
    last_name: string;

    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    stripe_customer_id?: string;
}

class RewardfulEventDTO {
    @IsString()
    id: string;

    @IsString()
    type: string;

    @IsString()
    created_at: string;

    @IsString()
    api_version: string;
}

export class CreateRewardfulUserDTO {
    @IsObject()
    object: RewardfulObjectDTO;

    @IsObject()
    event: RewardfulEventDTO;

    @IsOptional()
    request?: {
        id: string;
    };
}

export class CreateTaxDTO {
    @IsString()
    postal_code: string;

    @IsString()
    country: string;

    @IsString()
    stripe_product_id;

    @IsString()
    stripe_amount;
}
