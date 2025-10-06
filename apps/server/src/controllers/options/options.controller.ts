import { Controller, Get, Param, Query } from '@nestjs/common';
import { Role } from '@optionswatch/common';
import { OptionsChainQuery, OptionsService, OptionsStrikeQuery, UnusualTradeQuery } from '@optionswatch/shared';
import { Auth } from '../auth/auth.decorator';

@Controller('options')
export class OptionsController {
    constructor(private readonly optionsService: OptionsService) {}

    @Get('/gex/:ticker')
    getGexKeyPoints(@Param('ticker') ticker: string) {
        return this.optionsService.getGex(ticker);
    }

    @Get('/support_history/:ticker')
    getSupportHistory(@Param('ticker') ticker: string) {
        return this.optionsService.getSupportHistory(ticker);
    }

    @Get('/interest_rate')
    getInterestRate() {
        return this.optionsService.getInterestRate();
    }

    @Get('/get_unusual_trades')
    getUnusualTrades(@Query() query: UnusualTradeQuery) {
        return this.optionsService.getUnusalTrades(query);
    }

    @Auth(Role.PaidTierOne)
    @Get('/get_options_chain')
    async getOptions(@Query() query: OptionsChainQuery) {
        return this.optionsService.getGeneralOptionsChain({
            ticker: query.ticker,
            expirationDate: query.expirationDate
        });
    }

    // TODO: remove if we don't need this
    @Auth(Role.Admin)
    @Get('/get_options_chain_admin')
    async getOptionsAdmin(@Query() query: OptionsChainQuery) {
        return this.optionsService.getGeneralOptionsChain({
            ticker: query.ticker,
            expirationDate: query.expirationDate
        });
    }

    @Auth(Role.User)
    @Get('/get_options_chain_delayed')
    async getDelayedOptions(@Query() query: OptionsChainQuery) {
        return this.optionsService.getDelayedOptionsChain({
            ticker: query.ticker,
            expirationDate: query.expirationDate
        });
    }

    @Get('/get_latest_options_prices')
    async getLatestOptionPrices(@Query() query: { contracts: any }) {
        return this.optionsService.getLatestOptionsPrices(JSON.parse(query.contracts));
    }
    @Auth(Role.User)
    @Get('/get_options_strikes')
    async getOptionsStrikes(@Query() query: OptionsChainQuery) {
        const strikes = await this.optionsService.getOptionsStrikes({
            ticker: query.ticker,
            expirationDate: query.expirationDate
        });
        return { strikes };
    }

    // @Auth(Role.User)
    @Get('/get_options_expiration_dates')
    async getExpirationStrike(@Query() query: OptionsStrikeQuery) {
        const expirationDates = await this.optionsService.getOptionsExpirationsDates(query.ticker);
        return { expirationDates };
    }
}
