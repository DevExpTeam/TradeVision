import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import BarChartBrowser from './screener-scraper/entities/Browser';
import { ScreenerScraper } from './screener-scraper/screener-scraper.cron';
import { l, LogType } from '@optionswatch/common';
// Need to implicit import this package for Nx graph correct work on build stage
import 'pg';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    await app.listen(process.env.PORT || 8080);

    const scraper = app.get<ScreenerScraper>(ScreenerScraper);

    const browser = new BarChartBrowser();
    // eslint-disable-next-line no-constant-condition
    while (true) {
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => {
                reject(new Error('Task timed out'));
            }, 3 * 60 * 1000);
        });
        const taskPromise = scraper.runTask(browser);

        try {
            await Promise.race([taskPromise, timeoutPromise]);
        } catch (error) {
            l(LogType.SCRAPER, `**** ERRORED OUT: ${error}`);
            await browser.close();
            await scraper.dataSource.destroy();
            await scraper.dataSource.initialize();
        }
    }
}
bootstrap();
