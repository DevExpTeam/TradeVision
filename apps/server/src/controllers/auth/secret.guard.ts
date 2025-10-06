import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class SecretGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers['authorization'];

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
            throw new HttpException('Access Denied', HttpStatus.FORBIDDEN);
        }

        return true;
    }
}
