import { NestFactory } from '@nestjs/core';
import { TrendsService, config } from '@optionswatch/shared';
import sgClient from '@sendgrid/client';
import { AppModule } from '../src/app.module';
import { TRENDS_AI_AVAILABLE_VERSIONS } from '@optionswatch/common';

const envConfig = config();

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const date = process.argv[2];
    console.log(`RUNNING TRENDS ALERT: ${date}`);
    sgClient.setApiKey(envConfig.sendGridApiKey);

    const trendsService = app.get<TrendsService>(TrendsService);
    for (const trendsAiVersion of TRENDS_AI_AVAILABLE_VERSIONS) {
        await trendsService.sendTrendsEmail({ midDay: false, trendsAiVersion, isTest: true, date });
    }
    process.exit(0);
}

// nx run-script server --name=trends-alert --params='2024-08-01'
bootstrap();
