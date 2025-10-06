import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class PaginatedQuery {
    readonly q?: string;

    @IsOptional()
    @Transform((x) => parseInt(x.value))
    @IsInt()
    @Min(1)
    readonly limit?: number;

    @IsOptional()
    @Transform((x) => parseInt(x.value))
    @IsInt()
    @Min(1)
    readonly offset?: number;

    readonly sort?: string;
    readonly direction?: string;
}
