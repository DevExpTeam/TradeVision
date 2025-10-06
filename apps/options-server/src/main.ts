import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { SentryInterceptor } from '@ntegral/nestjs-sentry';
import { config } from '@optionswatch/shared';
import { AppModule } from './app.module';

const envConfig = config();

async function bootstrap() {
    const app = await NestFactory.create(AppModule, { rawBody: true });

    const configurationService = app.get(ConfigService);
    const port = configurationService.get('port');

    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.enableCors();
    app.useGlobalInterceptors(new SentryInterceptor());

    await app.listen(port);
    console.log(`PORT: ${port}`);
    console.log(`NODE_ENV: ${envConfig.nodeEnv}`);
}

bootstrap()
    .then(() => console.log('Started Server'))
    .catch((err) => console.log(err));
