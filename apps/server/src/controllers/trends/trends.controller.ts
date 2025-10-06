import { Controller, Get, Query } from '@nestjs/common';
import { TrendsAiVersion } from '@optionswatch/common';
import { TrendsService } from '@optionswatch/shared';

@Controller('trends')
export class TrendsController {
    constructor(private readonly trendsService: TrendsService) {}

    @Get('/all_predictions')
    getAllPredictions(
        @Query('ticker') ticker: string,
        @Query('trends_ai_version') trendsAiVersion: TrendsAiVersion
    ) {
        return this.trendsService.getAllTrendsPredictions(ticker, trendsAiVersion);
    }

    @Get('/summary')
    getTrendsAiPredictionSummary(
        @Query('ticker') ticker: string,
        @Query('trends_ai_version') trendsAiVersion: TrendsAiVersion
    ) {
        return this.trendsService.getTrendsAiPredictionSummary(ticker, trendsAiVersion);
    }

    @Get('/last_updated_at')
    getLastUpdatedAt(@Query('trends_ai_version') trendsAiVersion: TrendsAiVersion) {
        return this.trendsService.getLastUpdatedAt(trendsAiVersion);
    }
}
