import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { validateAdmin } from '../../controllers/auth/auth.validator';
import { Role } from '@optionswatch/common';
import { UserService } from '@optionswatch/shared';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        protected readonly reflector: Reflector,
        @Inject(UserService)
        private readonly userService: UserService
    ) {}

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const roles = this.reflector.get<string[]>('roles', context.getHandler());

        if (!roles) {
            return true;
        }

        const promiseList: Array<Promise<boolean>> = [];

        const request = context.switchToHttp().getRequest();

        if (roles.indexOf(Role.Admin) > -1) {
            promiseList.push(
                new Promise(async (res) => {
                    return validateAdmin(request).then((resp: any) => {
                        res(resp);
                    });
                })
            );
        }

        if (roles.indexOf(Role.User) > -1) {
            const sessionToken = request.headers.authorization ? request.headers.authorization.split(' ')[1] : null;

            promiseList.push(
                new Promise(async (res) => {
                    const userId = await this.userService.getVerifiedUserId(sessionToken);
                    if (userId) {
                        request.userId = userId;
                        return res(true);
                    }
                    return res(false);
                })
            );
        }

        if (roles.indexOf(Role.PaidTierOne) > -1) {
            const sessionToken = request.headers.authorization ? request.headers.authorization.split(' ')[1] : null;

            promiseList.push(
                new Promise(async (res) => {
                    const userId = await this.userService.getVerifiedUserId(sessionToken);
                    if (!userId) {
                        return res(false);
                    }
                    const isValid = await this.userService.validateUserSubscriptionTier(userId, 1);
                    if (isValid) {
                        request.userId = userId;
                        return res(true);
                    }
                    return res(false);
                })
            );
        }

        if (promiseList.length > 0) {
            return new Promise(async (res) => {
                return Promise.all(promiseList).then((listRes) => {
                    res(listRes.some(Boolean));
                });
            });
        }

        return true;
    }
}
