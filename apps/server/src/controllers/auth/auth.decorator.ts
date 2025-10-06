import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../controllers/auth/auth.guard';
import { RolesGuard } from '../../controllers/auth/roles.guard';

export function Auth(...roles: string[]) {
    return applyDecorators(SetMetadata('roles', roles), UseGuards(AuthGuard, RolesGuard));
}
