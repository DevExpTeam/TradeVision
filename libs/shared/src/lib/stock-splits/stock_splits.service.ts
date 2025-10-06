import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectRepository } from '@nestjs/typeorm';
import { LogType, l } from '@optionswatch/common';
import { ExecutionEntity, StockSplitEntity, TradeEntity } from '@optionswatch/entities';
import { applySplitsToExecutions, convertEpochToDateString, getAllStockSplits } from '@optionswatch/utils';
import { DataSource, Repository } from 'typeorm';
import { config } from '../configurations';

@Injectable()
export class StockSplitsService {
    constructor(
        @InjectRepository(TradeEntity)
        public tradeRepository: Repository<TradeEntity>,

        @InjectRepository(ExecutionEntity)
        public executionRepository: Repository<ExecutionEntity>,

        @InjectRepository(StockSplitEntity)
        public stockSplitRepository: Repository<StockSplitEntity>,

        @InjectConnection() protected readonly dataSource: DataSource
    ) {}

    async addNewSplit(ts: number, symbol: string, ratio: number) {
        await this.stockSplitRepository.insert({ ts, symbol, ratio });
    }

    async getLatestSplitTime() {
        const latest = await this.dataSource.query('SELECT MAX(ts) as latest FROM stock_splits');
        return latest[0].latest;
    }

    async updateExecutionsWithNewSplits() {
        const unixOneDayAfterLatestSplit = (await this.getLatestSplitTime()) + 60 * 60 * 24;
        const startDate = convertEpochToDateString({
            epoch: unixOneDayAfterLatestSplit,
            slashOrDash: 'dash',
            timezone: 'UTC'
        });

        const endDate = convertEpochToDateString({ epoch: new Date().getTime() / 1000, slashOrDash: 'dash' });
        l(LogType.TRADES, `start date: ${startDate} end date: ${endDate}`);

        const envConfig = config();

        const splits = await getAllStockSplits(startDate, endDate, envConfig);

        l(LogType.TRADES, `found ${splits.length} splits`);

        for (const split of splits) {
            const ticker = split.ticker;
            const executions = await this.executionRepository.find({ where: { symbol: ticker } });
            if (executions.length == 0) continue;

            applySplitsToExecutions([split], executions);

            await this.executionRepository.save(executions);
            await this.stockSplitRepository.save({
                ts: new Date(split.execution_date).getTime() / 1000,
                symbol: ticker,
                ratio: split.split_to / split.split_from
            });

            l(LogType.TRADES, `finished applying splits for ${ticker}`);
        }
    }
}
