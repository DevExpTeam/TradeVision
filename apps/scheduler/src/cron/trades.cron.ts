import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { LogType, l } from '@optionswatch/common';
import { StockSplitsService } from '@optionswatch/shared';
import { DataSource } from 'typeorm';

@Injectable()
export class TradeCronJob {
    constructor(
        @InjectDataSource() readonly dataSource: DataSource,
        private readonly splitService: StockSplitsService
    ) {}

    // mon-fri @ 10:30am
    @Cron('0 30 10 * * 1-5')
    async updateExecutionsFromStockSplits() {
        l(LogType.TRADES, 'Running stock split cron job');
        await this.splitService.updateExecutionsWithNewSplits();
    }
}
