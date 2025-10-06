import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectRepository } from '@nestjs/typeorm';
import {
    AssetType,
    Broker,
    Execution,
    ExecutionWithBackup,
    SortDir,
    Trade,
    TradeCol,
    TradeDataInfo
} from '@optionswatch/common';
import {
    CustomTradeStrategyEntity,
    DailyPNLEntity,
    ExecutionEntity,
    ScreenerEntity,
    TradeEntity,
    UserEntity
} from '@optionswatch/entities';
import {
    applySplitsToExecutions,
    calculateCostBasis,
    calculateTradePNL,
    convertEpochToDateString,
    getOptionSymbol,
    getPaginationSort,
    getStockSplits,
    getTrades,
    isOptionTrade
} from '@optionswatch/utils';
import _ from 'lodash';
import { DataSource, In, MoreThanOrEqual, Repository } from 'typeorm';
import { config } from '../configurations';
import { TradesQuery } from '../dto/trades.params';

@Injectable()
export class TradesService {
    constructor(
        @InjectRepository(UserEntity)
        public userRepository: Repository<UserEntity>,

        @InjectRepository(TradeEntity)
        public tradeRepository: Repository<TradeEntity>,

        @InjectRepository(ExecutionEntity)
        public executionRepository: Repository<ExecutionEntity>,

        @InjectRepository(ScreenerEntity)
        public screenerRepository: Repository<ScreenerEntity>,

        @InjectRepository(DailyPNLEntity)
        public dailyPNLRepository: Repository<DailyPNLEntity>,

        @InjectRepository(CustomTradeStrategyEntity)
        public customTradeStrategyRepository: Repository<CustomTradeStrategyEntity>,

        @InjectConnection()
        protected readonly dataSource: DataSource
    ) {}

    async getOpenTrades(userId: string, query: { from: number; asset: string }): Promise<Trade[]> {
        const { from, asset } = query;
        const entityData = await this.tradeRepository.find({
            where: {
                ownerId: userId,
                isOpen: true,
                assetType: asset == 'options' ? AssetType.OPTION : asset == 'stocks' ? AssetType.STOCK : undefined,
                ts: from ? MoreThanOrEqual(from) : undefined
            },
            relations: ['executions']
        });

        const data = entityData.map((trade) => ({
            id: trade.id,
            ts: trade.ts,
            symbol: trade.symbol,
            isOpen: trade.isOpen,
            broker: trade.broker,
            assetType: trade.assetType,
            executions: trade.executions.map((execution) => ({
                ts: execution.ts,
                symbol: execution.symbol,
                quantity: execution.quantity,
                price: execution.price,
                optionSymbol: execution.optionSymbol,
                commission: execution.commission
            }))
        }));
        return data;
    }

    async getTrades(userId: string, query: TradesQuery): Promise<{ data: Trade[]; total: number }> {
        const { limit, offset, sort, direction, from, asset, isOpen } = query;
        const order = getPaginationSort({
            sort,
            direction,
            defaultSort: TradeCol.TS,
            defaultDirection: SortDir.DESC
        });

        const ormQuery = {
            ownerId: userId,
            isOpen,
            assetType: asset == 'options' ? AssetType.OPTION : asset == 'stocks' ? AssetType.STOCK : undefined,
            ts: from ? MoreThanOrEqual(from) : undefined
        };

        const [entityData, total] = await this.tradeRepository.findAndCount({
            where: ormQuery,
            order,
            take: limit ?? 10,
            skip: offset ?? 0,
            relations: ['executions']
        });

        const data = entityData.map((trade) => ({
            id: trade.id,
            ts: trade.ts,
            symbol: trade.symbol,
            isOpen: trade.isOpen,
            broker: trade.broker,
            assetType: trade.assetType,
            executions: trade.executions.map((execution) => ({
                ts: execution.ts,
                symbol: execution.symbol,
                quantity: execution.quantity,
                price: execution.price,
                optionSymbol: execution.optionSymbol,
                commission: execution.commission
            }))
        }));
        return { data, total };
    }
    async getSingularTrade(userId: string, query: { id: string }) {
        const trade = await this.tradeRepository.findOne({
            where: { id: query.id, ownerId: userId },
            relations: ['executions']
        });

        if (!trade) return null;

        const executions: Execution[] = trade.executions;

        const customStrategies = await this.customTradeStrategyRepository.find({
            where: { ownerId: userId },
            relations: ['executions']
        });

        for (const exec of executions) {
            const customStrategy = customStrategies.find((s) => s.executions.map((e) => e.id).includes(exec.id));
            if (customStrategy) {
                exec.customStrategyId = customStrategy.id;
            }
        }

        return {
            id: trade.id,
            ts: trade.ts,
            symbol: trade.symbol,
            isOpen: trade.isOpen,
            broker: trade.broker,
            executions: executions.map((execution) => ({
                id: execution.id,
                ts: execution.ts,
                symbol: execution.symbol,
                quantity: execution.quantity,
                price: execution.price,
                optionSymbol: execution.optionSymbol,
                commission: execution.commission,
                customStrategyId: execution.customStrategyId,
                settlementId: execution.settlementId
            }))
        };
    }

    private getKey(trade: Trade) {
        const lastExecution = trade.executions[trade.executions.length - 1];
        const date = new Date(lastExecution.ts * 1000);
        date.setHours(0, 0, 0, 0);
        const timestamp = date.getTime();
        return `${timestamp}${isOptionTrade(trade) ? 'O' : 'S'}`;
    }

    private async updatePNLValues(userId: string) {
        // get all closed trades, and update the daily PNL for the user
        const allClosedTrades = await this.tradeRepository.find({
            where: { ownerId: userId, isOpen: false },
            relations: ['executions']
        });
        // key is the timestamp + 'O'/'S' for option/stock
        const tableMap: { [key: string]: { pnl: number; costBasis: number } } = {};
        for (const trade of allClosedTrades) {
            const key = this.getKey(trade);

            if (!tableMap[key]) {
                tableMap[key] = {
                    pnl: 0,
                    costBasis: 0
                };
            }

            tableMap[key].costBasis += calculateCostBasis(trade.executions);

            for (const exec of trade.executions) {
                tableMap[key].pnl += exec.price - exec.commission;
            }
        }

        const openTrades = await this.tradeRepository.find({
            where: { ownerId: userId, isOpen: true },
            relations: ['executions']
        });

        for (const trade of openTrades) {
            const key = this.getKey(trade);

            const [pnl] = calculateTradePNL(trade as Trade);
            if (!pnl) continue;

            if (!tableMap[key]) {
                tableMap[key] = {
                    pnl: 0,
                    costBasis: 0
                };
            }
            tableMap[key].costBasis += calculateCostBasis(trade.executions);
            tableMap[key].pnl += pnl;
        }

        const dailyPNLs = Object.entries(tableMap).map(([key, value]) => ({
            ts: parseInt(key.slice(0, -1)) / 1000,
            pnl: value.pnl,
            costBasis: value.costBasis,
            isOption: key.slice(-1) === 'O',
            ownerId: userId
        }));

        // save & delete any records with 0 PNL
        await this.dailyPNLRepository.delete({
            ownerId: userId
        });
        await this.dailyPNLRepository.save(dailyPNLs);
    }

    async createNewTrades(
        userId: string,
        importedExecutions: Execution[],
        filter: 'options' | 'stocks' | null,
        broker: Broker
    ) {
        // loose cap of 10000 trades (still allows people to go over, but the next import won't work)
        const numTrades = await this.getNumberOfTrades(userId);
        if (numTrades.options + numTrades.stocks > 10_000) {
            return { quantity_added: 0, quantity_ignored: importedExecutions };
        }

        // add originalQuantity and originalStrike to each execution
        // acts as a fallback should stock split processing fail/malfunction
        const executions: ExecutionWithBackup[] = importedExecutions.map((exec) => ({
            ...exec,
            originalQuantity: exec.quantity,
            originalStrike: exec.optionSymbol ? parseFloat(exec.optionSymbol.split(' ')[2]) : null
        }));

        executions.sort((a, b) => a.ts - b.ts);

        // Handle any stock splits that the scheduler has already dealt with
        //
        const tickers = new Set(executions.map((exec) => exec.symbol));
        const startDate = convertEpochToDateString({ epoch: executions[0].ts, slashOrDash: 'dash' });

        // this logic prevents us from applying splits that will be dealt with by the scheduler later today
        const lastStockSplitUpdate = await this.dataSource.query('SELECT MAX(ts) as latest FROM stock_splits');
        const latestSchedulerSplitEpoch = lastStockSplitUpdate[0] ? lastStockSplitUpdate[0].latest : null;
        // const endEpoch = Math.min(executions[executions.length - 1].ts, latestSchedulerSplitEpoch);
        const endDate = convertEpochToDateString({ epoch: latestSchedulerSplitEpoch, slashOrDash: 'dash' });

        const envConfig = config();
        const splits = await getStockSplits(Array.from(tickers), startDate, endDate, envConfig);

        for (const tickerSplit of splits) {
            if (tickerSplit.length == 0) continue;
            const ticker = tickerSplit[0].ticker;
            const executionsForTicker = executions.filter((exec) => exec.symbol === ticker);
            applySplitsToExecutions(tickerSplit, executionsForTicker);
        }

        // pull the users previous trades + executions
        const allPreviousTrades = await this.tradeRepository.find({
            where: {
                ownerId: userId
            },
            relations: ['executions']
        });
        const allPreviousExecutions = allPreviousTrades.flatMap((t) => t.executions);
        const openExecutions = allPreviousTrades.filter((t) => t.isOpen).flatMap((t) => t.executions);

        // merge the users open executions with the imported executions, ignoring duplicates
        const mergedExecutions = _.concat(
            executions,
            _.filter(
                openExecutions,
                (openExec) =>
                    !_.some(
                        executions,
                        (exec) =>
                            exec.ts === openExec.ts &&
                            exec.symbol === openExec.symbol &&
                            exec.optionSymbol === openExec.optionSymbol &&
                            exec.quantity === openExec.quantity &&
                            exec.price === openExec.price
                    )
            )
        );

        // run the primary logic to convert into trades
        const { trades, settlements } = getTrades(mergedExecutions, broker);

        if (!trades) {
            return { quantity_added: 0, quantity_ignored: executions.length };
        }

        const filteredTrades = trades.filter(
            (trade) =>
                filter === null ||
                (filter === 'options' && isOptionTrade(trade)) ||
                (filter === 'stocks' && !isOptionTrade(trade))
        );

        if (filteredTrades.length === 0) {
            return { quantity_added: 0, quantity_ignored: executions.length };
        }

        const importResults = await Promise.all(
            filteredTrades.map(async (trade) => {
                let tradeEntity = allPreviousTrades.find(
                    (t) =>
                        t.symbol == trade.symbol &&
                        t.broker == trade.broker &&
                        t.assetType == trade.assetType &&
                        t.ts == trade.ts
                );
                if (!tradeEntity) {
                    // this is a new trade
                    tradeEntity = await this.tradeRepository.save({ ...trade, ownerId: userId });
                } else if (trade.isOpen != tradeEntity.isOpen) {
                    // open status is the only field that may have updated, so we need to check and update
                    tradeEntity.isOpen = trade.isOpen;
                    await this.tradeRepository.save(tradeEntity);
                }

                const executionsToSave = [];
                for (const execution of trade.executions as ExecutionEntity[]) {
                    const executionEntity = allPreviousExecutions.find(
                        (e) =>
                            e.ts == execution.ts &&
                            e.optionSymbol == execution.optionSymbol &&
                            e.symbol == execution.symbol &&
                            e.quantity == execution.quantity &&
                            Math.abs(e.price - execution.price) < 0.01
                    );
                    if (executionEntity) continue;

                    const settlement = settlements.find((s) => s[0] == execution || s[1] == execution);
                    if (settlement) {
                        const otherExecution = settlement[0] == execution ? settlement[1] : settlement[0];

                        const otherExecutionEntity = await this.executionRepository.findOne({
                            where: {
                                ts: otherExecution.ts,
                                symbol: otherExecution.symbol,
                                optionSymbol: otherExecution.optionSymbol,
                                quantity: otherExecution.quantity,
                                price: otherExecution.price
                            },
                            relations: ['parentTrade']
                        });

                        if (otherExecutionEntity) {
                            execution.settlementId = otherExecutionEntity.parentTrade.id;
                            otherExecutionEntity.settlementId = tradeEntity.id;

                            execution.parentTrade = tradeEntity;
                            await this.executionRepository.save([execution, otherExecutionEntity]);
                            continue;
                        }
                    }

                    execution.parentTrade = tradeEntity;
                    executionsToSave.push(execution);
                }
                if (executionsToSave.length == 0) return false;
                await this.executionRepository.save(executionsToSave);

                return executionsToSave.length > 0;
            })
        );

        // delete any dangling empty trades (This is a bit hacky; not sure why there are empty trades)
        await this.tradeRepository
            .createQueryBuilder()
            .delete()
            .from(TradeEntity, 'trade')
            .where('trade."ownerId" = :userId AND trade.id NOT IN (SELECT execution."parentTradeId" FROM execution)', {
                userId
            })
            .execute();

        const quantity_added = importResults.filter((result) => result === true).length;
        const quantity_ignored = importResults.length - quantity_added;

        if (quantity_added > 0) {
            await this.updatePNLValues(userId);
        }

        return { quantity_added, quantity_ignored };
    }

    async getNumberOfTrades(userId: string) {
        const numStockTrades =
            (await this.tradeRepository.count({
                where: { ownerId: userId, assetType: AssetType.STOCK }
            })) || 0;

        const numTrades = (await this.tradeRepository.count({ where: { ownerId: userId } })) || 0;

        return { stocks: numStockTrades, options: numTrades - numStockTrades };
    }

    // async deleteTrade(tradeId: string) {
    //     const foundTrade = await this.tradeRepository.findOne({ where: { id: tradeId } });
    //     if (!foundTrade) {
    //         throw new Error('trade does not exist.');
    //     }
    //     this.tradeRepository.delete({ id: tradeId });
    // }

    async deleteExecution(userId: string, executionId: string) {
        const execution = await this.executionRepository.findOne({
            where: { id: executionId, parentTrade: { ownerId: userId } },
            relations: ['parentTrade']
        });
        if (!execution) throw new Error('Execution does not exist.');
        await this.executionRepository.delete({ id: executionId });

        const trade = await this.tradeRepository.findOne({
            where: { id: execution.parentTrade.id },
            relations: ['executions']
        });

        if (trade.executions.length == 0) {
            await this.tradeRepository.delete({ id: trade.id });
        } else {
            const groups = _.values(_.groupBy(trade.executions, (row) => getOptionSymbol(row) ?? row.symbol));
            const positions = groups.map((group) => group.reduce((curr, row) => curr + row.quantity, 0));
            trade.isOpen = positions.some((position) => position !== 0);

            await this.tradeRepository.save(trade);
        }
        await this.updatePNLValues(userId);
    }

    async deleteAllTrades(userId: string, query: { asset: string }) {
        await this.tradeRepository.delete({
            ownerId: userId,
            assetType: query.asset == 'options' ? AssetType.OPTION : AssetType.STOCK
        });
        await this.dailyPNLRepository.delete({ ownerId: userId, isOption: query.asset == 'options' });
    }

    async getDailyPNL(userId: string, query: { from: number; asset: string }) {
        const entities = await this.dailyPNLRepository.find({
            where: {
                ownerId: userId,
                ts: MoreThanOrEqual(query.from || 0),
                isOption: query.asset == 'options' ? true : false
            },
            order: { ts: 'ASC' }
        });
        return entities.map((entity) => ({
            ts: entity.ts,
            pnl: entity.pnl,
            costBasis: entity.costBasis
        }));
    }

    async getTradeStats(
        userId: string,
        query: { from: number; asset: 'options' | 'stocks' | 'all' }
    ): Promise<TradeDataInfo> {
        const trades = await this.tradeRepository.find({
            where: {
                ownerId: userId,
                isOpen: false,
                ts: MoreThanOrEqual(query.from || 0),
                assetType:
                    query.asset == 'stocks' ? AssetType.STOCK : query.asset == 'options' ? AssetType.OPTION : undefined
            },
            relations: ['executions']
        });

        if (trades.length == 0) {
            return null;
        }

        let [profitLossSum, numWinningTrades, numLosingTrades, largestWinner, largestLoser] = [0, 0, 0, 0, 0];
        for (const row of trades) {
            const pnl = row.executions.reduce((acc, exec) => acc + exec.price - exec.commission, 0);
            profitLossSum += pnl;
            if (pnl > 0) {
                numWinningTrades += 1;
                if (!largestWinner || largestWinner < pnl) {
                    largestWinner = pnl;
                }
            } else if (pnl < 0) {
                numLosingTrades += 1;
                if (!largestLoser || largestLoser > pnl) {
                    largestLoser = pnl;
                }
            }
        }

        return {
            avgTradeProfit: profitLossSum / trades.length,
            numWinners: numWinningTrades,
            numLosers: numLosingTrades,
            winPct: (numWinningTrades / trades.length) * 100,
            losePct: (numLosingTrades / trades.length) * 100,
            largestWinner,
            largestLoser
        };
    }

    async groupExecutionsIntoCustomStrategy(userId: string, executionIds: string[]) {
        const executions = await this.executionRepository.find({
            where: { id: In(executionIds), parentTrade: { ownerId: userId } }
        });

        if (executions.length != executionIds.length) {
            throw new Error('Some executions do not exist.');
        }

        const customStrategy = await this.customTradeStrategyRepository.save({ ownerId: userId, executions });

        for (const execution of executions) {
            execution.customStrategy = customStrategy;
        }

        await this.executionRepository.save(executions);
    }

    async ungroupExecutionsFromCustomStrategy(userId: string, executionIds: string[]) {
        const executions = await this.executionRepository.find({
            where: { id: In(executionIds), parentTrade: { ownerId: userId } },
            relations: ['customStrategy']
        });

        for (const execution of executions) {
            execution.customStrategy = null;
        }

        await this.executionRepository.save(executions);

        const usersCustomStrategies = await this.customTradeStrategyRepository.find({
            where: { ownerId: userId },
            relations: ['executions']
        });

        for (const customStrategy of usersCustomStrategies) {
            if (customStrategy.executions.length == 0) {
                this.customTradeStrategyRepository.delete({ id: customStrategy.id });
            }
        }
    }

    async moveExecutionsToClose(userId: string, executionIds: string[]) {
        const executions = await this.executionRepository.find({
            where: { id: In(executionIds), parentTrade: { ownerId: userId } },
            relations: ['parentTrade']
        });

        if (executions.length == 0) {
            throw new Error('no executions found');
        }

        const oldTrade = executions[0].parentTrade;

        if (!oldTrade.isOpen) {
            throw new Error('Attempted to close an already closed trade');
        }

        // if were moving this to closed, then it has to be closed already (we don't need to check)
        const newTrade = {
            ts: Math.min(...executions.map((row) => row.ts)),
            symbol: executions[0].symbol,
            volume: executions.reduce((acc, row) => acc + row.quantity, 0),
            isOpen: false,
            broker: oldTrade.broker,
            assetType: oldTrade.assetType,
            ownerId: userId,
            executions
        };

        const tradeEntity = await this.tradeRepository.save(newTrade);

        for (const execution of executions) {
            execution.parentTrade = tradeEntity;
        }

        await this.executionRepository.save(executions);
    }
}
