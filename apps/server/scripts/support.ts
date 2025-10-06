import { NestFactory } from '@nestjs/core';
import { OptionsService, ScreenerService } from '@optionswatch/shared';
import { AppModule } from '../src/app.module';

// TODO: THIS IS DEPRECATED
async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const symbol = process.argv[2];

    const screenerService = app.get<ScreenerService>(ScreenerService);
    const optionsService = app.get<OptionsService>(OptionsService);

    if (symbol !== 'ALL') {
        console.log(`${symbol} PAYLOAD`, await optionsService.getGex(symbol));
        process.exit(0);
    }

    const screenerRows = (await screenerService.getScreenerTickerName()).rows;
    console.log(`Starting Support / Resistance job for ${screenerRows.length} tickers`);
    let promises = [];
    let counter = 0;
    for (const screenerRow of screenerRows) {
        promises.push(optionsService.getGex(screenerRow.id));
        if (promises.length >= 10) {
            counter += promises.length;
            console.log(`Counter: ${counter} ...`);
            await Promise.all(promises);
            promises = [];
        }
    }
    if (promises.length) {
        await Promise.all(promises);
    }
    console.log(`Starting Support / Resistance job for ${screenerRows.length} tickers`);

    process.exit(0);
}

// nx run-script server --name=support --params='AAPL'
// nx run-script server --name=support --params='ALL'
bootstrap();
