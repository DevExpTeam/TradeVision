import { Body, Controller, Delete, Get, Param, Post, Query, Req } from '@nestjs/common';

import { RequestModel, Role } from '@optionswatch/common';
import { TradesService } from '@optionswatch/shared';
import { Auth } from '../../controllers/auth/auth.decorator';
import { TradesListDto } from './trades.dto';

@Controller('trades')
export class TradesController {
    constructor(private readonly tradesService: TradesService) {}

    @Auth(Role.PaidTierOne)
    @Get('/get')
    getTrades(@Req() request: RequestModel, @Query() query) {
        const userId = request.userId;
        const tradesData = this.tradesService.getTrades(userId, query);
        if (tradesData) {
            return tradesData;
        }
        return [];
    }

    @Auth(Role.PaidTierOne)
    @Get('/get_singular_trade')
    getSingularTrade(@Req() request: RequestModel, @Query() query) {
        const userId = request.userId;
        return this.tradesService.getSingularTrade(userId, query);
    }

    @Auth(Role.PaidTierOne)
    @Get('/get_number_of_trades')
    getNumberOfTrades(@Req() request: RequestModel) {
        const userId = request.userId;
        return this.tradesService.getNumberOfTrades(userId);
    }

    @Auth(Role.PaidTierOne)
    @Post('/create_bulk')
    createTradesBulk(@Req() request: RequestModel, @Body() body: TradesListDto) {
        const userId = request.userId;
        return this.tradesService.createNewTrades(userId, body.executions, body.filter, body.broker);
    }

    @Auth(Role.PaidTierOne)
    @Delete('/delete_execution/:execution_id')
    deleteExecution(@Req() request: RequestModel, @Param('execution_id') executionId: string) {
        return this.tradesService.deleteExecution(request.userId, executionId);
    }

    @Auth(Role.PaidTierOne)
    @Post('/delete-all')
    deleteAllTrades(@Req() request: RequestModel, @Query() query) {
        const userId = request.userId;
        return this.tradesService.deleteAllTrades(userId, query);
    }

    @Auth(Role.PaidTierOne)
    @Get('/get_open_trades')
    getOpenTrades(@Req() request: RequestModel, @Query() query) {
        return this.tradesService.getOpenTrades(request.userId, query);
    }

    @Auth(Role.PaidTierOne)
    @Get('/get_daily_pnl')
    getDailyPNL(@Req() request: RequestModel, @Query() query) {
        return this.tradesService.getDailyPNL(request.userId, query);
    }

    @Auth(Role.PaidTierOne)
    @Get('/get_trade_stats')
    getTradeStats(@Req() request: RequestModel, @Query() query) {
        return this.tradesService.getTradeStats(request.userId, query);
    }

    @Auth(Role.PaidTierOne)
    @Post('/group_executions_into_custom_strategy')
    getTradeCustomStrategies(@Req() request: RequestModel, @Body() body) {
        return this.tradesService.groupExecutionsIntoCustomStrategy(request.userId, body.executionIds);
    }

    @Auth(Role.PaidTierOne)
    @Post('/ungroup_executions_from_custom_strategy')
    ungroupExecutionsFromCustomStrategy(@Req() request: RequestModel, @Body() body) {
        return this.tradesService.ungroupExecutionsFromCustomStrategy(request.userId, body.executionIds);
    }

    @Auth(Role.PaidTierOne)
    @Post('/move_executions_to_close')
    moveExecutionsToClose(@Req() request: RequestModel, @Body() body) {
        return this.tradesService.moveExecutionsToClose(request.userId, body.executionIds);
    }
}
