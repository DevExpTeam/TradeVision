import { Injectable, Inject, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { Observable } from 'rxjs';
import { UserService } from '@optionswatch/shared';

@Injectable()
export class SecretUserGuard implements CanActivate {
    constructor(
        @Inject(UserService)
        private readonly userService: UserService
    ) {}

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers['authorization'];
        const promiseList: Array<Promise<boolean>> = [];
        // Check if the Authorization header exists
        if (!authHeader) {
            throw new HttpException('Authorization header is missing', HttpStatus.UNAUTHORIZED);
        }

        // Extract the token from the Authorization header
        const [bearer, token] = authHeader.split(' ');

        // Check if the token is correctly formatted
        if (bearer !== 'Bearer' || !token) {
            throw new HttpException('Invalid token format', HttpStatus.UNAUTHORIZED);
        }

        // Compare the provided token with the secret from the environment
        const secret = process.env.SECRET_INTEGRATION_KEY;
        if (token !== secret) {
            promiseList.push(
                new Promise(async (res) => {
                    const userId = await this.userService.getVerifiedUserId(token);
                    if (userId) {
                        request.userId = userId;
                        return res(true);
                    }
                    return res(false);
                })
            );
            if (promiseList.length > 0) {
                return new Promise(async (res) => {
                    return Promise.all(promiseList).then((listRes) => {
                        res(listRes.some(Boolean));
                    });
                });
            }
            throw new HttpException('Access Denied', HttpStatus.FORBIDDEN);
        }
        
        return true;
    }
}
