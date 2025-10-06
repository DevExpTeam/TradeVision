import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
    ValidationPipe,
    VersioningType
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { SentryService } from '@ntegral/nestjs-sentry';
import { RequestModel } from '@optionswatch/common';
import { config } from '@optionswatch/shared';
import { json as ExpressJson } from 'express';
import { Observable } from 'rxjs';
import { AppModule } from './app.module';
// Need to implicit import this package for Nx graph correct work on build stage
import 'pg';

@Injectable()
class SentryInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler<any>): Observable<any> | Promise<Observable<any>> {
        const { userId } = context.switchToHttp().getRequest<RequestModel>();

        if (userId) {
            SentryService.SentryServiceInstance().instance().setUser({ id: userId });
        }

        return next.handle();
    }
}

const envConfig = config();

async function bootstrap() {
    const app = await NestFactory.create(AppModule, { rawBody: true });

    const configurationService = app.get(ConfigService);
    const port = configurationService.get('port');

    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1'
    });
    app.enableCors();
    app.useGlobalInterceptors(new SentryInterceptor());

    app.use((req, res, next) => {
        if (req.headers['content-type'] === 'application/json') {
            ExpressJson({
                limit: '1mb',
                type: 'application/json'
            })(req, res, next);
        } else {
            next();
        }
    });

    await app.listen(port);
    const postgres = configurationService.get('databaseUrl');
    console.log(`Postgres: ${postgres}`);
    console.log(`NODE_ENV: ${envConfig.nodeEnv}`);
}

bootstrap()
    .then(() => console.log('started server'))
    .catch((err) => console.log(err));
