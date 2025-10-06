import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { RequestModel, Role } from '@optionswatch/common';
import { BreakOutQuery, BreakOutService, ScreenerDataQuery, ScreenerService } from '@optionswatch/shared';
import { Auth } from '../../controllers/auth/auth.decorator';
import { SecretUserGuard } from '../auth/secretUser.guard';

@Controller('screener')
export class ScreenerController {
    constructor(
        private readonly screenerService: ScreenerService,
        private readonly breakOutService: BreakOutService,
    ) {}

    @Auth(Role.User)
    @Get('/recent_tickers')
    getRecentTickers(@Req() request: RequestModel, @Query('limit') limit?: number) {
        const userId = request.userId;
        return this.screenerService.getRecentTickers(userId, limit);
    }

    @Get('/screener_breakouts')
    getBreakouts(@Query() query: BreakOutQuery) {
        return this.screenerService.getBreakOutScreenerData(query.date);
    }

    @Get('/recent_breakout_dates')
    getRecentBreakoutDates() {
        return this.breakOutService.getRecentBreakOutDates();
    }

    @Auth(Role.User)
    @Get('/popular_tickers')
    getPopularTickers(@Query('limit') limit?: number) {
        return this.screenerService.getPopularTickers(limit);
    }

    @Get('/get_new_screener_ticker_name')
    getNewScreenerTickerName() {
        return this.screenerService.getScreenerTickerName();
    }

    @UseGuards(SecretUserGuard)
    @Get('/get_new_screener_data')
    getScreenerNewDataAuth(@Req() request: RequestModel, @Query() query: ScreenerDataQuery) {
        const userId = request.userId;
        return this.screenerService.getScreenerData({ userId, query });
    }

    // TODO: DELETE THIS AFTER AUTH MIGRATION
    @Get('/sandbox_get_new_screener_data')
    getScreenerNewData(@Query() query: ScreenerDataQuery) {
        const sandboxUserId = '24008b07-10bf-481e-a43f-4b9d2ec744a2';
        return this.screenerService.getScreenerData({ userId: sandboxUserId, query });
    }

    @Get('/get_new_screener_data/:ticker')
    getNewOneScreenerRow(@Param('ticker') ticker: string) {
        return this.screenerService.getOneScreenerRow(ticker);
    }

    // TODO: DEPRECATE THIS
    @Get('/homepage_new_data')
    getHomePageNewTickerData() {
        return this.screenerService.getHomePageData();
    }
}
