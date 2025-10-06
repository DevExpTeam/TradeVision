import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';

import { RequestModel, Role, TOP_5_TICKERS } from '@optionswatch/common';
import { BreakOutService, EventQuery, LastPriceQuery, PriceQuery, StocksService } from '@optionswatch/shared';
import { Auth } from '../auth/auth.decorator';
import { SecretUserGuard } from '../auth/secretUser.guard';

@Controller('stocks')
export class StocksController {
    constructor(private readonly stocksService: StocksService, private readonly breakOutService: BreakOutService) {}

    @Auth(Role.User)
    @Get('/events/:ticker')
    getStockEvent(@Param('ticker') ticker: string, @Query() query: EventQuery) {
        if (query.event_type == 'earnings') {
            return this.stocksService.getEarnings(ticker);
        }
        if (query.event_type == 'dividends') {
            return this.stocksService.getDividends(ticker);
        }
    }

    @Get('/news/:ticker')
    getNewsByTicker(@Param('ticker') ticker: string) {
        return this.stocksService.getNewsByTicker(ticker);
    }

    @Get('/last_stock_price')
    getLastStockPrice(@Query() query: LastPriceQuery) {
        const tickers = query.ticker.split(',');
        return this.stocksService.getLastStockPrice(tickers, query.delayed);
    }

    @Get('/breakouts/:symbol')
    getBreakOutsBySymbol(@Param('symbol') symbol: string) {
        return this.breakOutService.getBreakOutsBySymbol(symbol);
    }

    @UseGuards(SecretUserGuard)
    @Get('/get_prices')
    getPrices(@Req() request: RequestModel, @Query() query: PriceQuery) {
        const userId = request.userId;
        return this.stocksService.getPrices({
            ticker: query.ticker,
            userId,
            interval: query.interval,
            fromDate: query.fromDate,
            toDate: query.toDate,
            saveInPopularTickers: query.saveInPopularTickers,
            limit: query.limit
        });
    }

    @UseGuards(SecretUserGuard)
    @Get('/latest_stock_candle')
    latestStockCandle(@Req() request: RequestModel, @Query() query: PriceQuery) {
        return this.stocksService.latestStockCandle({
            ticker: query.ticker,
            interval: query.interval
        });
    }

    @UseGuards(SecretUserGuard)
    @Get('/get_prices_last_bar')
    getPricesLast(@Query() query: PriceQuery) {
        return this.stocksService.getPriceLast({
            ticker: query.ticker,
            interval: query.interval
        });
    }

    // use for landing page
    @Get('/get_prices_free')
    getPricesFree(@Req() request: RequestModel, @Query() query: PriceQuery) {
        const userId = request.userId;
        const { ticker, fromDate, interval, saveInPopularTickers } = query;

        if (TOP_5_TICKERS.includes(ticker)) {
            return this.stocksService.getPrices({
                ticker,
                userId,
                interval,
                fromDate,
                saveInPopularTickers
            });
        } else {
            throw new Error('Ticker is not available for not auth request');
        }
    }

    @Auth(Role.User)
    @Get('/grok-news/:ticker')
    getStockSummaryByGrok(@Param('ticker') ticker: string) {
        return this.stocksService.getStockSummaryByGrok(ticker);
    }
}
