import {
    groupTradesIntoCustomStrategyMAtom,
    singularTradeQAtom,
    tradeDetailLastPricesAtom,
    tradeDetailStockIdAtom,
    tradeDetailStockInfoAtom,
    ungroupTradesFromCustomStrategyMAtom
} from '@optionswatch/client/atom/trades';
import { getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useMemo, useState } from 'react';

import { ExecutionRecord, columns } from './columns';
import ExecutionsTable from './table';

import {
    Spinner,
    TWButton,
    TWModal,
    TWModalContent,
    TWPopover,
    TWPopoverContent,
    TWPopoverTrigger,
    TWTooltip,
    TWTooltipContent,
    TWTooltipTrigger,
    useToast
} from '@optionswatch/client/ui';
import { Execution, Trade } from '@optionswatch/common';
import {
    brokerLacksTimeInformation,
    calculateCostBasis,
    calculatePNL,
    getOptionSymbol,
    isExerciseOrAssign,
    isOptionTrade
} from '@optionswatch/utils';
import { ChevronDown } from 'lucide-react';
import router from 'next/router';
import TradeDetailStockChart from './chart';
import StatsPane from './stats-pane';
import { setStrategies } from './strategy';
import Topbar from './topbar';

function getIntervalAndRange(trade: Trade) {
    // calculate the lowest highest timestamp from executions
    // get the difference between the two timestamps
    // add this difference to highest and minus from lowest
    // for interval, our target is 50 bars
    // calculate the closest interval to the target, out of 1D, 1H 15min, 5min

    const timestamps = trade.executions.map((exec) => exec.ts);
    const lowestTimestamp = Math.min(...timestamps);
    const highestTimestamp = trade.isOpen ? new Date().getTime() / 1000 : Math.max(...timestamps);
    const timeDifference = highestTimestamp - lowestTimestamp;

    let interval = '1D';
    let intervalS = 60 * 60 * 24;

    if (timeDifference < 60 * 60 * 4) {
        interval = '1m'; // this could be 1m
        intervalS = 60 * 1;
    } else if (timeDifference < 60 * 60 * 24) {
        interval = '5m';
        intervalS = 60 * 5;
    } else if (timeDifference < 60 * 60 * 24 * 4) {
        interval = '15m';
        intervalS = 60 * 15;
    } else if (timeDifference < 60 * 60 * 24 * 10) {
        interval = '1h';
        intervalS = 60 * 60;
    }

    // this is too wide in some scenarios;
    const extendedLowestTimestamp = lowestTimestamp - intervalS * 21;
    const extendedHighestTimestamp = highestTimestamp + intervalS * 20;
    const fromDate = new Date(extendedLowestTimestamp * 1000).toISOString().split('T')[0].replace(/-/g, '-');
    const toDate = new Date(extendedHighestTimestamp * 1000).toISOString().split('T')[0].replace(/-/g, '-');

    return { interval, fromDate, toDate, intervalS };
}

function combineExecutions(executions: Execution[]) {
    const tsSum = executions.reduce((curr, row) => (curr += row.ts), 0);
    const quantitySum = executions.reduce((curr, row) => (curr += row.quantity), 0);
    const priceSum = executions.reduce((curr, row) => (curr += row.price), 0);
    const commissionSum = executions.reduce((curr, row) => (curr += row.commission), 0);
    return {
        ...executions[0],
        ts: Math.round(tsSum / executions.length),
        quantity: quantitySum,
        price: priceSum,
        commission: commissionSum
    };
}

function getStrategySymbol(executions: Execution[]) {
    const optionExecutions = executions.filter((row) => !!row.optionSymbol);
    const contracts = optionExecutions.map((exec) => {
        const [symbol, expiry, strike, type] = exec.optionSymbol!.split(' ');
        return { symbol, expiry, strike, type };
    });

    let symbol = `${contracts[0].symbol} ${contracts[0].expiry} `;

    const strikes = new Set(contracts.map((contract) => contract.strike));
    symbol += Array.from(strikes).join('/');

    symbol += ' ';

    const types = new Set(contracts.map((contract) => (contract.type == 'C' ? 'CALL' : 'PUT')));
    symbol += Array.from(types).join('/');

    return symbol;
}

function getExecutionGroup(executions: ExecutionRecord[], lastPrices: { [key: string]: { lastPrice?: number } }) {
    const group = {
        ...executions[0],
        optionSymbol: getStrategySymbol(executions as Execution[]),
        price: executions.reduce((curr, row) => (curr += row.price), 0),
        subRows: executions,
        unrealizedPNL: 0,
        realizedPNL: 0,
        costBasis: calculateCostBasis(executions as Execution[])
    };

    const symbols = new Set(executions.map((exec) => (!exec.optionSymbol ? exec.symbol : getOptionSymbol(exec))));

    for (const symbol of symbols) {
        const contracts = executions.filter((row) =>
            !row.optionSymbol ? row.symbol == symbol : getOptionSymbol(row) == symbol
        );

        const contractSymbol = getOptionSymbol(contracts[0]) ?? contracts[0].symbol;
        const isOption = !!getOptionSymbol(contracts[0]);

        const lastPriceObj = lastPrices[contractSymbol];
        const lastPrice =
            lastPriceObj && lastPriceObj.lastPrice
                ? isOption
                    ? lastPriceObj.lastPrice * 100
                    : lastPriceObj.lastPrice
                : 0;
        const [realized, unrealized] = calculatePNL(contracts, lastPrice);
        group.realizedPNL += realized;
        group.unrealizedPNL += unrealized;
    }

    // if no price data is available for any contract in this, return NaN so we can show that we don't have data for this
    if (Array.from(symbols).reduce((cnt, sym) => (!lastPrices[sym!] ? cnt + 1 : cnt), 0)) {
        group.unrealizedPNL = NaN;
    }
    return group;
}

function getAccordionGrouping(records: ExecutionRecord[], lastPrices: { [key: string]: { lastPrice?: number } }) {
    const groupedExecutions = new Set();
    const newExecutions: ExecutionRecord[] = [];

    for (const exec of records) {
        if (!exec.strategy) continue;
        if (groupedExecutions.has(exec)) continue;
        const executionsOfThisStrategy = records.filter((other) => exec.strategy == other.strategy);

        if (executionsOfThisStrategy.some((row) => isExerciseOrAssign(row))) {
            const stocks = records.filter(
                (row) => !groupedExecutions.has(row) && !row.optionSymbol && row.symbol == exec.symbol
            );
            executionsOfThisStrategy.push(...stocks);
        }

        executionsOfThisStrategy.sort((a, b) => a.ts - b.ts);

        const executionGroup = getExecutionGroup(executionsOfThisStrategy, lastPrices);

        for (const usedExec of executionsOfThisStrategy) {
            groupedExecutions.add(usedExec);
        }
        newExecutions.push(executionGroup);
    }

    const finalRecords = records.filter((exec) => !groupedExecutions.has(exec));
    finalRecords.push(...newExecutions);
    return finalRecords.toSorted((a, b) => a.ts - b.ts);
}

export default function TradeDetail() {
    const { data: trade, isPending } = useAtomValue(singularTradeQAtom);
    const { toast } = useToast();

    const setStockInfo = useSetAtom(tradeDetailStockInfoAtom);
    const setTradeId = useSetAtom(tradeDetailStockIdAtom);
    const { data: lastPrices } = useAtomValue(tradeDetailLastPricesAtom);

    const {
        mutateAsync: groupTradesIntoCustom,
        isSuccess: isGroupSuccess,
        status: groupStatus
    } = useAtomValue(groupTradesIntoCustomStrategyMAtom);
    const {
        mutateAsync: ungroupTradesFromCustom,
        isSuccess: isUngroupSuccess,
        status: ungroupStatus
    } = useAtomValue(ungroupTradesFromCustomStrategyMAtom);

    const [rowsClicked, setRowsClicked] = useState<{ [key: string]: { clicked: boolean; partOfCustom: boolean } }>({});

    useEffect(() => {
        setRowsClicked({});
    }, [trade]);

    const rowsToModify = useMemo(
        () =>
            Object.entries(rowsClicked)
                .filter(([, val]) => val.clicked)
                .map(([key]) => key),
        [rowsClicked]
    );

    useEffect(() => {
        if (isGroupSuccess || isUngroupSuccess) {
            toast({
                title: 'Success',
                description: `Executions are ${isGroupSuccess ? 'grouped' : 'ungrouped'}`
            });
        }
    }, [isGroupSuccess, isUngroupSuccess]);

    const handleRegroupExecutions = async (onSuccess: () => void) => {
        await groupTradesIntoCustom({ executionIds: rowsToModify });
        setRowsClicked({});
        onSuccess();
    };

    const handleUngroupExecutions = async (onSuccess: () => void) => {
        await ungroupTradesFromCustom({ executionIds: rowsToModify });
        setRowsClicked({});
        onSuccess();
    };

    const executionsAreTheSameTimestamp =
        trade?.executions.reduce((curr, row) => (row.ts == trade.executions[0].ts ? curr + 1 : curr), 0) ==
        trade?.executions.length;

    const groupDisabled = useMemo(
        () => rowsToModify.length == 0 || rowsToModify.some((row) => rowsClicked[row].partOfCustom),
        [rowsClicked, rowsToModify]
    );
    const ungroupDisabled = useMemo(
        () => rowsToModify.length == 0 || rowsToModify.some((row) => !rowsClicked[row].partOfCustom),
        [rowsClicked, rowsToModify]
    );
    const noSelection = useMemo(() => !Object.values(rowsClicked).some((row) => row.clicked), [rowsClicked]);

    useEffect(() => {
        if (trade) {
            const { interval, fromDate, toDate, intervalS } = getIntervalAndRange(trade);
            setStockInfo({ ticker: trade.symbol, interval, intervalS, fromDate, toDate });
        }
    }, [trade]);

    useEffect(() => {
        if (router.query.id) {
            setTradeId(router.query.id as string);
        }
    }, [router.query.id]);

    const finalData = useMemo(() => {
        if (!trade) return [];

        let executionRecords: ExecutionRecord[] = trade.executions.map((exec) => ({
            ...exec,
            ts: parseInt(exec.ts.toString()),
            price: parseFloat(exec.price.toString()),
            commission: parseFloat(exec.commission.toString()),
            quantity: parseFloat(exec.quantity.toString()),
            broker: trade.broker
        }));
        // const newTrade = {
        //     ...trade,
        //     executions: trade.executions.map((exec) => ({
        //         ...exec,
        //         ts: parseInt(exec.ts.toString()),
        //         price: parseFloat(exec.price.toString()),
        //         commission: parseFloat(exec.commission.toString()),
        //         quantity: parseFloat(exec.quantity.toString())
        //     }))
        // };

        // grouping logic for multiple legs
        // group until the position moves in the opposite direction or 8 hours elapses, then finalize that group and make a new one if there are more
        if (isOptionTrade(trade)) {
            const newExecutions: Execution[] = [];
            const contractPositionMap: { [key: string]: { position: number; executions: Execution[] } } = {};
            for (const exec of executionRecords) {
                const key = getOptionSymbol(exec) ?? exec.symbol;

                const prevTS = contractPositionMap[key]?.executions.at(-1)?.ts ?? null;

                if (!contractPositionMap[key]) {
                    contractPositionMap[key] = {
                        executions: [],
                        position: 0
                    };
                } else if (
                    Math.sign(contractPositionMap[key].position) != Math.sign(exec.quantity) ||
                    (prevTS && exec.ts - prevTS >= 60 * 60 * 8)
                ) {
                    newExecutions.push(combineExecutions(contractPositionMap[key].executions));
                    contractPositionMap[key].executions = [];
                    contractPositionMap[key].position = 0;
                }
                contractPositionMap[key].executions.push(exec);
                contractPositionMap[key].position += exec.quantity;
            }
            for (const contractPosition of Object.values(contractPositionMap)) {
                newExecutions.push(combineExecutions(contractPosition.executions));
            }
            executionRecords = newExecutions.toSorted((a, b) => a.ts - b.ts);
        }

        const recordsWithStrategies = setStrategies(executionRecords);
        const finalRecords = getAccordionGrouping(recordsWithStrategies, lastPrices);

        // sort desc
        return finalRecords.toReversed();
    }, [trade, lastPrices]);

    const filteredColumns = useMemo(() => {
        const columnsToFilter: string[] = [];
        if (finalData && finalData.reduce((curr, exec) => (exec.strategy ? curr + 1 : curr), 0) == 0) {
            columnsToFilter.push('strategy');
        }
        if (!finalData.some((row) => Number.isNaN(row.unrealizedPNL) || !!row.unrealizedPNL)) {
            columnsToFilter.push('unrealizedPNL');
        }
        if (!finalData.some((row) => !!row.realizedPNL)) {
            columnsToFilter.push('realizedPNL');
        }

        return columns.filter((col) => !columnsToFilter.includes(col.accessorKey));
    }, [finalData]);

    const table = useReactTable({
        data: finalData,
        columns: filteredColumns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        // getExpandedRowModel: getExpandedRowModel(),
        getSubRows: (row) => row.subRows ?? []
    });

    useEffect(() => {
        table.toggleAllRowsExpanded(false);
    }, [trade]);

    return (
        <TWModal open={!!router.query.id} onOpenChange={() => router.back()}>
            <TWModalContent className="h-[600px] min-h-[400px] rounded-lg bg-gray-800 w-[1218px] p-0 max-w-9/10 max-md:h-screen">
                <div className="v-flex w-full h-full p-2 gap-1 pt-8 overflow-y-hidden">
                    {isPending ? (
                        <Spinner className="m-auto" />
                    ) : !trade ? (
                        <span className="m-auto text-gray-400 text-lg">Trade not found</span>
                    ) : (
                        <>
                            <Topbar trade={trade} />
                            <div style={{ display: 'flex', gap: '4px', height: '50%' }}>
                                <StatsPane trade={trade} />
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '50%' }}>
                                    {(!executionsAreTheSameTimestamp ||
                                        brokerLacksTimeInformation(trade.broker) ||
                                        trade.isOpen) && (
                                        <div className="v-flex bg-gray-900 rounded-md w-full h-full">
                                            <TradeDetailStockChart />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div
                                style={{
                                    display: 'flex',
                                    gap: '8px',
                                    position: 'relative'
                                }}
                            >
                                <TWPopover>
                                    <TWPopoverTrigger className="h-8 cursor-pointer hover:bg-gray-950 rounded-lg font-medium bg-gray-900 text-sm w-40 flex items-center group px-4 justify-between">
                                        Actions
                                        <ChevronDown className="w-4 h-4 stroke-gray-500 group-data-[state=open]:rotate-180 transition-transform duration-200" />
                                    </TWPopoverTrigger>
                                    <TWPopoverContent className="v-flex p-0 w-40 bg-gray-900" align="start">
                                        {[
                                            { value: 'group', label: 'Group selected' },
                                            { value: 'ungroup', label: 'Ungroup selected' }
                                        ].map(({ value, label }) => {
                                            const tooltipText = noSelection
                                                ? 'No selection'
                                                : groupDisabled && value === 'group'
                                                ? 'Selected legs are already grouped'
                                                : ungroupDisabled && value === 'ungroup'
                                                ? 'Selected legs are already ungrouped'
                                                : null;

                                            return (
                                                <TWTooltip key={value}>
                                                    <TWTooltipTrigger className="flex">
                                                        <TWButton
                                                            value={value}
                                                            className="flex justify-between"
                                                            onClick={() => {
                                                                if (value === 'group') {
                                                                    handleRegroupExecutions(close);
                                                                } else if (value === 'ungroup') {
                                                                    handleUngroupExecutions(close);
                                                                }
                                                            }}
                                                            disabled={
                                                                (value === 'group' && groupDisabled) ||
                                                                (value === 'ungroup' && ungroupDisabled)
                                                            }
                                                        >
                                                            <span className="text-sm font-normal">{label}</span>
                                                            {((value === 'group' && groupStatus === 'pending') ||
                                                                (value === 'ungroup' &&
                                                                    ungroupStatus === 'pending')) && (
                                                                <Spinner size={16} />
                                                            )}
                                                        </TWButton>
                                                    </TWTooltipTrigger>
                                                    {tooltipText && (
                                                        <TWTooltipContent side="right">{tooltipText}</TWTooltipContent>
                                                    )}
                                                </TWTooltip>
                                            );
                                        })}
                                    </TWPopoverContent>
                                </TWPopover>
                                {Object.values(rowsClicked).some((row) => row.clicked) && (
                                    <TWButton
                                        variant="ghost"
                                        className="text-xs font-medium h-8"
                                        onClick={() => setRowsClicked({})}
                                    >
                                        Clear selection
                                    </TWButton>
                                )}
                            </div>
                            <div className="v-flex bg-gray-900 rounded-md w-full h-1/2 overflow-auto">
                                <ExecutionsTable
                                    table={table}
                                    rowsClicked={rowsClicked}
                                    setRowsClicked={setRowsClicked}
                                    isOpen={trade.isOpen}
                                />
                            </div>
                        </>
                    )}
                </div>
            </TWModalContent>
        </TWModal>
    );
}
