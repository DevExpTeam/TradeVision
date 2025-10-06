import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(protected readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const roles = this.reflector.get<string[]>('roles', context.getHandler());

        if (!roles) {
            return true;
        }

        const request = context.switchToHttp().getRequest();

        return new Promise(async (res) => {
            return this.matchRoles(request).then((resp: any) => {
                return res(resp);
            });
        });
    }

    async matchRoles(req: Request) {
        try {
            return req;
        } catch (err) {
            return false;
        }
    }
}
