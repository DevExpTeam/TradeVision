import { NestFactory } from '@nestjs/core';
import { TRENDS_AI_AVAILABLE_VERSIONS } from '@optionswatch/common';
import { config, MailService, TrendsService } from '@optionswatch/shared';
import sgClient from '@sendgrid/client';
import { AppModule } from '../src/app.module';

const envConfig = config();

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const date = process.argv[2];
    console.log(`RUNNING TRENDS EMAIL: ${date}`);
    sgClient.setApiKey(envConfig.sendGridApiKey);

    const trendsService = app.get<TrendsService>(TrendsService);
    const mailService = app.get<MailService>(MailService);

    // dynamically pickup  the versions
    for (const trendsAiVersion of TRENDS_AI_AVAILABLE_VERSIONS) {
        const { up_data, down_data } = await trendsService.getTrendsAiAlerts(date, trendsAiVersion);
        console.log(
            `[${trendsAiVersion}] Started TRENDS Email Job - UP/DOWN LENGTH: ${up_data.length} / ${
                down_data.length
            }  - FIRST: ${JSON.stringify(up_data[0])}`
        );

        if (!up_data.length && !down_data.length) continue;
        const breakout_data = undefined;
        const midDay = false;
        const [numUser, errorList] = await mailService.sendTrendsEmailToUsers({
            date,
            data: {
                up_data,
                down_data,
                breakout_data,
                version: trendsAiVersion,
                title_prefix: midDay ? 'Mid-day' : 'Market Close'
            },
            isTest: true
        });
        console.log(`[${trendsAiVersion}] Sent email to ${numUser} users . # Errors: ${errorList.length}`);
    }
    process.exit(0);
}

// nx run-script server --name=trends-email --params='2025-02-07'
bootstrap();
