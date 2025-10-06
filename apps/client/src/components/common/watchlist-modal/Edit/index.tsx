import { cn } from '@optionswatch/client/utils/cn';
import { useAtom } from 'jotai';
import { FC, KeyboardEvent, useCallback, useMemo, useState } from 'react';

import { getScreenerDataWithoutSettingsByIdQAtom } from '@optionswatch/client/atom/screener';
import {
    addWatchlistItemMAtom,
    bulkUpdateWatchlistMAtom,
    createWatchlistMAtom,
    deleteWatchlistItemMAtom
} from '@optionswatch/client/atom/watchlist';
import { useDebouncedCallback, useIsMobilePhone } from '@optionswatch/client/hooks';
import {
    InfoTooltip,
    Input,
    Spinner,
    TWButton,
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger,
    TWTooltip,
    TWTooltipContent,
    TWTooltipTrigger,
    useToast
} from '@optionswatch/client/ui';
import {
    EditWatchlistId,
    ScreenerRecord,
    SortDir,
    Watchlist,
    WatchlistSort,
    WatchlistSortOption
} from '@optionswatch/common';

import { TickersList } from '../TickerList';

import { TWTickerSearch } from '@optionswatch/client/components/pages/charts/left/top/selected-row-info/ticker-search';
import { ArrowUpFromLine, ChevronLeftIcon } from 'lucide-react';
import { getAddWatchlistItemsToastMessage } from '@optionswatch/client/utils/watchlist';

const sortConfig = [
    { id: WatchlistSortOption.NAME, title: 'Name' },
    { id: WatchlistSortOption.ID, title: 'Ticker symbol' },
    // { id: WatchlistSortOption.DATE_ADDED, title: 'Date added' },
    { id: WatchlistSortOption.CURRENT_CHANGE, title: 'Current change' },
    { id: WatchlistSortOption.CURRENT_PRICE, title: 'Current Price' },
    { id: WatchlistSortOption.MARKET_CAP, title: 'Market cap' }
];
interface IProps {
    onBack: () => void;
    editWatchlistName: Watchlist['name'];
    onChangeEditWatchlistName: (name: string) => void;
    editWatchlistId: EditWatchlistId;
    sortableWatchlistCopy: Watchlist[] | null;
    onSave: (tickersList: string, currentTickerList: string | undefined) => void;
    newWatchlistColor: string;
    updateWatchlistName: () => Promise<void>;
    updateWatchlistSort: (sort: WatchlistSort) => Promise<void>;
    createWatchlist: () => Promise<Watchlist | undefined>;
}

const errorDefaultState = { name: '', tickers: '' };

export const Edit: FC<IProps> = ({
    onBack,
    editWatchlistName,
    onChangeEditWatchlistName,
    editWatchlistId,
    sortableWatchlistCopy,
    updateWatchlistName,
    updateWatchlistSort,
    createWatchlist
}) => {
    const isNewWatchlist = useMemo(() => editWatchlistId === 'new', [editWatchlistId]);

    const [newTickersRow, setNewTickersRow] = useState<Array<string>>([]);
    const [error, setError] = useState<{ name: string; tickers: string }>(errorDefaultState);
    const [isNameInputFocused, setIsNameInputFocused] = useState(false);

    const [{ mutate: addItems, status: addWatchlistItemsStatus }] = useAtom(addWatchlistItemMAtom);
    const [{ mutate: deleteWatchlistItem }] = useAtom(deleteWatchlistItemMAtom);
    const [{ status: updateNameStatus }] = useAtom(bulkUpdateWatchlistMAtom);
    const [{ status: createWatchlistStatus }] = useAtom(createWatchlistMAtom);

    const { toast } = useToast();

    const screenerDataQueryAtom = useMemo(
        () => getScreenerDataWithoutSettingsByIdQAtom(isNewWatchlist ? undefined : editWatchlistId),
        [editWatchlistId, getScreenerDataWithoutSettingsByIdQAtom]
    );
    const [{ data, fetchNextPage, isLoading, isFetchingNextPage }] = useAtom(screenerDataQueryAtom);

    const watchlistItems = useMemo(() => data?.pages?.flatMap((page) => page?.data) ?? [], [data]);
    const totalMatches = useMemo(() => data?.pages?.[0]?.totalCount ?? 0, [data]);

    const watchlist = useMemo(
        () => sortableWatchlistCopy?.find(({ id }) => id === editWatchlistId),
        [editWatchlistId, sortableWatchlistCopy]
    );

    const [initialValue, setInitialValue] = useState<string | null>(null);

    const isPending = useMemo(
        () => [addWatchlistItemsStatus, updateNameStatus, createWatchlistStatus].some((status) => status === 'pending'),
        [addWatchlistItemsStatus, updateNameStatus, createWatchlistStatus]
    );

    const [debouncedOnSave, cancelDebouncedCallback] = useDebouncedCallback(
        isNewWatchlist ? createWatchlist : updateWatchlistName,
        1000
    );

    const onTickerDelete = useCallback(
        (id: ScreenerRecord['id']) => {
            deleteWatchlistItem({
                id: editWatchlistId,
                item_id: id,
                onSuccess: () => toast({ title: 'Watchlist item deleted' })
            });
        },
        [deleteWatchlistItem, editWatchlistId]
    );

    const onInputKeyDown = useCallback(
        async (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            if (e.key === 'Enter') {
                const { name } = e.target as HTMLInputElement;
                if (name === 'name') {
                    if (isNewWatchlist) {
                        createWatchlist();
                    } else {
                        updateWatchlistName();
                    }
                    cancelDebouncedCallback();
                }
            }
        },
        [updateWatchlistName, createWatchlist, cancelDebouncedCallback, isNewWatchlist]
    );

    const onChangeTickerRow = useCallback(
        (ticker: string | Array<string>) => {
            if (Array.isArray(ticker)) {
                setNewTickersRow((prev) => {
                    const newTickers = [...new Set([...prev, ...ticker])];
                    return newTickers;
                });
            } else {
                setNewTickersRow((prev) => {
                    const newTickers = [...prev];
                    const tickerIndex = newTickers.findIndex((id) => id === ticker);

                    if (tickerIndex === -1) {
                        newTickers.push(ticker);
                    } else {
                        newTickers.splice(tickerIndex, 1);
                    }
                    return newTickers;
                });
            }
            setError(errorDefaultState);
        },
        [setNewTickersRow, setError]
    );

    return (
        <>
            <div className="flex flex-col gap-2">
                <label htmlFor="name">
                    <p className="text-xs text-palette-white">Name</p>
                </label>
                <Input
                    name="name"
                    autoFocus={isNewWatchlist}
                    value={editWatchlistName}
                    placeholder="Watchlist name"
                    onChange={(e) => {
                        const name = e.target.value;
                        onChangeEditWatchlistName(name);
                        if (name) {
                            setError(errorDefaultState);
                            debouncedOnSave(name);
                        } else {
                            cancelDebouncedCallback();
                            setError((prev) => ({ ...prev, name: "Couldn't be empty" }));
                        }
                    }}
                    autoComplete="off"
                    onKeyDown={onInputKeyDown}
                    onFocus={() => {
                        setIsNameInputFocused(true);
                    }}
                    onBlur={() => {
                        setIsNameInputFocused(false);
                    }}
                    disabled={isPending}
                    className="h-12 focus-visible:ring-1 focus-visible:ring-palette-white hover:outline-none bg-palette-gray-800 px-3"
                />
                {error.name && <p className="text-xs text-palette-red-400">{error.name}</p>}
            </div>
            <div className="relative mt-6">
                <div className="flex items-center gap-2">
                    <p className="text-xs text-palette-white">Add Ticker(s)</p>
                    <InfoTooltip className="w-80">
                        <p className="text-xs font-semibold text-palette-white">Adding tickers</p>
                        <p className="text-xs text-palette-white">
                            {`You can add tickers in two ways:\n\n- by typing the symbol or name (AAPL or Tesla) and selecting from the list (or by pressing Enter if you entered the exact symbol)\n\n- or by entering tickers separated by commas (AAPL,TSLA) and pressing Enter`}
                        </p>
                    </InfoTooltip>
                </div>
                <TWTickerSearch
                    placeholder="TSLA, AAPL..."
                    className="h-10 mt-2 w-full ring-0 bg-gray-950 focus-within:ring-1 focus-within:ring-white"
                    onSearch={(ticker) => {
                        addItems({
                            id: editWatchlistId,
                            tickerString: ticker,
                            onSuccess: (resData) =>
                                resData &&
                                toast({
                                    title: '',
                                    description: getAddWatchlistItemsToastMessage(resData)
                                })
                        });
                        setInitialValue(initialValue == null ? '' : null);
                    }}
                    onClose={() => {
                        setInitialValue(initialValue == null ? '' : null);
                    }}
                    initialValue={initialValue}
                    blurOnSearch={false}
                    commaDelimited
                />
                {/* <TickerSearchInput
                    InputComponent={(props) => (
                        <TWTooltip>
                            <TWTooltipTrigger className="w-full">
                                <InputRow
                                    {...props}
                                    autoFocus={!isNameInputFocused && !isNewWatchlist}
                                    disabled={isNewWatchlist}
                                    name="tickers"
                                    placeholder={
                                        isMobilePhone && isNewWatchlist
                                            ? 'Add the watchlist name first'
                                            : 'AAPL, Tesla...'
                                    }
                                    autoComplete="off"
                                    showButton={!!newTickersRow.length}
                                    startAdornment={
                                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                            {newTickersRow.map((id) => (
                                                <Chip key={id}>
                                                    <p className="text-xs text-palette-gray-500">{id}</p>
                                                    <RemoveIcon
                                                        className="remove"
                                                        onClick={() => onChangeTickerRow(id)}
                                                    />
                                                </Chip>
                                            ))}
                                        </div>
                                    }
                                />
                            </TWTooltipTrigger>
                            {isNewWatchlist && (
                                <TWTooltipContent className="w-80">
                                    <>
                                        <p className="text-xs text-palette-gray-500">Add the watchlist name first</p>
                                    </>
                                </TWTooltipContent>
                            )}
                        </TWTooltip>
                    )}
                    SearchComponent={(props) => {
                        return anchorEl && !props.filterValue.includes(',') ? (
                            <SearchComponent
                                onSearchRowClick={async (id) => {
                                    await addItems({ id: editWatchlistId, tickerString: id });
                                    props.onReset?.();
                                }}
                                selectedTickers={newTickersRow}
                                watchlistTickers={watchlistItems}
                                {...props}
                            />
                        ) : null;
                    }}
                    searchComponentAlwaysVisible
                    onSubmitSearch={async (row) => {
                        await addItems({ id: editWatchlistId, tickerString: row.id });
                    }}
                    onSubmitSearchMultiple={async (rows, _inputRef, resetSearch) => {
                        await addItems({ id: editWatchlistId, tickerString: rows.map(({ id }) => id).join(',') });
                        resetSearch();
                    }}
                    clearFilterValueOnSubmit={true}
                /> */}
            </div>
            {watchlist && (
                <div className="flex items-center justify-between self-end border-b border-palette-gray-600 pb-2 mt-6">
                    <p className="text-sm text-palette-white font-medium">
                        <span className="text-palette-gray-500">Tickers count:</span> {watchlistItems?.length}
                    </p>
                    <div className="flex items-center font-medium gap-2">
                        <div className="flex items-center gap-1">
                            <p className="text-sm text-palette-gray-500">Sort:</p>
                            <TWSelect
                                value={Object.keys(watchlist.sort)[0]}
                                onValueChange={(val: WatchlistSortOption) =>
                                    updateWatchlistSort({ field: val, direction: watchlist.sort.direction })
                                }
                            >
                                <TWSelectTrigger asChild>
                                    <span className="w-fit h-auto text-sm cursor-pointer">
                                        {`${sortConfig.find(({ id }) => id === watchlist.sort.field)?.title ?? ''}`}
                                    </span>
                                </TWSelectTrigger>

                                <TWSelectContent className="min-w-60 z-[5000]">
                                    {sortConfig.map(({ id, title }) => (
                                        <TWSelectItem
                                            key={id}
                                            value={id}
                                            className="data-[state=checked]:bg-gray-700 hover:cursor-pointer"
                                        >
                                            <TWSelectItemText>{title}</TWSelectItemText>
                                        </TWSelectItem>
                                    ))}
                                </TWSelectContent>
                            </TWSelect>
                        </div>
                        <TWTooltip>
                            <TWTooltipTrigger>
                                <ArrowUpFromLine
                                    onClick={() =>
                                        updateWatchlistSort({
                                            field: watchlist.sort.field,
                                            direction:
                                                watchlist.sort.direction === SortDir.DESC ? SortDir.ASC : SortDir.DESC
                                        })
                                    }
                                    className={cn(
                                        'w-4 h-4 cursor-pointer text-palette-gray-500',
                                        watchlist.sort.direction === SortDir.DESC ? 'rotate-180' : ''
                                    )}
                                />
                            </TWTooltipTrigger>

                            <TWTooltipContent style={{ zIndex: 5000 }} className="shadow-black/30 shadow-md">{`${
                                watchlist.sort.direction === SortDir.DESC ? 'Descending' : 'Ascending'
                            }. Switch to ${
                                watchlist.sort.direction === SortDir.DESC ? 'Ascending' : 'Descending'
                            }`}</TWTooltipContent>
                        </TWTooltip>
                    </div>
                </div>
            )}
            <div className="flex flex-col min-h-[36px] overflow-y-auto overflow-x-hidden py-4 w-full h-[calc(8*36px)]">
                {isLoading ? (
                    <Spinner />
                ) : (
                    watchlistItems && (
                        <TickersList
                            rows={watchlistItems}
                            totalMatches={totalMatches}
                            onTickerDelete={onTickerDelete}
                            fetchNextPage={fetchNextPage}
                            isRefetching={isFetchingNextPage}
                        />
                    )
                )}
            </div>
            <TWButton
                variant="secondaryNew"
                onClick={() => {
                    onBack();
                    cancelDebouncedCallback();
                }}
                className="mt-6"
            >
                <ChevronLeftIcon className="w-4 h-4 text-palette-gray-500" />
                <p className="text-xs text-palette-gray-500">Back to list</p>
            </TWButton>
        </>
    );
};
