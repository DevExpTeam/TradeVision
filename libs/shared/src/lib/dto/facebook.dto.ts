import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class UserDTO {
    @IsOptional()
    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    email: string;

    @IsOptional()
    @IsString()
    phone: string;
}

export class CreateFaceBookEventDTO {
    @IsString()
    eventName: string;

    @IsOptional()
    @IsString()
    fbclid: string;

    @IsOptional()
    @IsString()
    fbp: string;

    @IsOptional()
    @IsString()
    ip: string;

    @IsOptional()
    @IsString()
    eventId: string;

    @ValidateNested()
    @Type(() => UserDTO)
    user?: UserDTO;
}
