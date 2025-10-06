import { NestFactory } from '@nestjs/core';
import { StockSplitsService } from '@optionswatch/shared';
import { AppModule } from '../src/app.module';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const splitService = app.get<StockSplitsService>(StockSplitsService);

    splitService.updateExecutionsWithNewSplits();

    // dynamically pickup  the versions

    process.exit(0);
}

// nx run-script server --name=stock-splits
bootstrap();
