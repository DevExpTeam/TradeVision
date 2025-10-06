import { useAtom, useAtomValue } from 'jotai';
import moment from 'moment-timezone';
import Image from 'next/image';
import { useMemo, useState } from 'react';

import {
    createTradesBulkMAtom,
    createWatchlistAfterImportAtom,
    selectedBrokerTabAtom
} from '@optionswatch/client/atom/trades';
import { Broker, Execution } from '@optionswatch/common';
import {
    parseETradeTrades,
    parseFidelityTrades,
    parseIBKRTrades,
    parseRobinhoodTrades,
    parseSchwabTrades,
    parseTastyTradeTrades,
    parseThinkOrSwimTrades,
    parseTrading212Trades,
    parseWebullTrades
} from '@optionswatch/utils';

import { FileDropzone } from '@optionswatch/client/components/common/file-dropzone';
import { OnboardingTooltip } from '@optionswatch/client/components/common/onboarding-tooltip';
import { useFbPixel } from '@optionswatch/client/hooks/useFbPixel';
import { useWatchlists } from '@optionswatch/client/hooks/useWatchlists';
import {
    TWCheckbox,
    TWLabel,
    TWModalContent,
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger,
    useDebouncedState,
    useToast
} from '@optionswatch/client/ui';
import { ChevronDown } from 'lucide-react';
import { brokerOptions, isBrokerOption } from '../config';
import Instructions from './Instructions';

const parserMap = {
    [Broker.INTERACTIVE_BROKERS]: parseIBKRTrades,
    [Broker.THINKORSWIM]: parseThinkOrSwimTrades,
    [Broker.SCHWAB]: parseSchwabTrades,
    [Broker.FIDELITY]: parseFidelityTrades,
    [Broker.ROBINHOOD]: parseRobinhoodTrades,
    [Broker.ETRADE]: parseETradeTrades,
    [Broker.TASTYTRADE]: parseTastyTradeTrades,
    [Broker.WEBULL]: parseWebullTrades,
    [Broker.TRADING212]: parseTrading212Trades
};

function getTimezonesWithOffsets() {
    // Get the list of all available timezones
    const timezones = moment.tz.names();

    // Map the timezones to their offsets
    const timezoneOffsets = timezones.map((timezone) => {
        // Get the current offset in minutes
        const offsetInMinutes = moment.tz(timezone).utcOffset();

        // Convert the offset to hours and minutes
        const offsetHours = Math.floor(Math.abs(offsetInMinutes) / 60);
        const offsetMinutes = Math.abs(offsetInMinutes) % 60;
        const sign = offsetInMinutes >= 0 ? '+' : '-';

        // Format the offset as +HH:mm or -HH:mm
        const formattedOffset = `${sign}${String(offsetHours).padStart(2, '0')}:${String(offsetMinutes).padStart(
            2,
            '0'
        )}`;

        return {
            name: timezone,
            offset: formattedOffset,
            offsetInMinutes: offsetInMinutes // Add this for sorting purposes
        };
    });

    // Sort the timezones by their offsets
    timezoneOffsets.sort((a, b) => a.offsetInMinutes - b.offsetInMinutes);

    // Remove the offsetInMinutes property before returning
    return timezoneOffsets.map(({ name, offset }) => ({ name, offset }));
}

export default function ImportTradesModal({ onClose }) {
    const { toast } = useToast();
    const { mutate: createTradesBulk, status } = useAtomValue(createTradesBulkMAtom);
    const [selected, setSelected] = useAtom(selectedBrokerTabAtom);
    const debouncedSelectedBroker = useDebouncedState(selected);
    const { trackEvent } = useFbPixel();

    const [tz, setTz] = useState(moment.tz.guess().toString());
    const timezones = useMemo(() => getTimezonesWithOffsets(), []);

    const isUploading = useMemo(() => status === 'pending', [status]);

    const [assetType, setAssetType] = useState<'options' | 'stocks' | null>(null);
    const [createWatchlistAfterImport, setCreateWatchlistAfterImport] = useAtom(createWatchlistAfterImportAtom);

    const { ableToCreateWatchlist, createWatchlist, addItems } = useWatchlists();

    const handleFileUploaded = async (files: File[], broker: keyof typeof parserMap) => {
        if (!files) return;
        if (files[0]) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const parseFunction = parserMap[broker];
                if (!parseFunction || !e.target?.result) return;
                let executions: Execution[] | null = null;
                try {
                    executions = parseFunction(e.target.result as string, tz);
                } catch (e) {
                    toast({
                        title: 'Error Importing Trades',
                        description: 'An error occured while reading the file.'
                    });
                    return;
                }
                if (executions == null) {
                    toast({
                        title: 'Error Importing Trades',
                        description: 'An error occured while reading the file.'
                    });
                    return;
                }
                if (!executions.length) {
                    toast({
                        title: 'No Trades Found',
                        description: 'No trades were found in the imported file.'
                    });
                    return;
                }

                createTradesBulk({
                    executions,
                    filter: assetType,
                    broker,
                    onSuccess: async (data) => {
                        toast({
                            title: 'Trades Imported',
                            description: data
                        });

                        onClose();
                        await trackEvent('TradesImport');

                        if (createWatchlistAfterImport && ableToCreateWatchlist) {
                            const watchlistName = `${moment().tz(tz).format('YYYY-MM-DD')} ${Broker[broker]} import`;
                            const newWatchlist = await createWatchlist(watchlistName);
                            if (newWatchlist?.id) {
                                addItems({
                                    id: newWatchlist.id,
                                    tickerString: [...new Set(executions.map(({ symbol }) => symbol))].join(','),
                                    onSuccess: () =>
                                        setTimeout(
                                            () =>
                                                toast({
                                                    title: 'Watchlist Created',
                                                    description: `"${watchlistName}" created with imported trade tickers.`
                                                }),
                                            2000
                                        )
                                });
                            }
                        }
                    }
                });
            };
            reader.readAsText(files[0]);
        }
    };

    return (
        <TWModalContent className="flex w-9/10 max-w-[1200px] max-h-[700px] h-full rounded-2xl overflow-hidden max-md:max-h-full max-md:h-full p-0 gap-0 py-1">
            <>
                <div
                    className="v-flex w-1/2 bg-gray-800 p-4 gap-8 data-manual-import:w-full"
                    data-manual-import={!isBrokerOption(debouncedSelectedBroker) || undefined}
                >
                    <span className="font-semibold text-2xl">Import Trades</span>

                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px'
                        }}
                    >
                        <span className="text-sm text-gray-400">Select a Broker</span>

                        <TWSelect
                            value={selected.label}
                            onValueChange={(v) => setSelected(brokerOptions.find((b) => b.label === v)!)}
                            disabled={isUploading}
                        >
                            <TWSelectTrigger className="group bg-gray-900 rounded-md text-xs font-semibold flex items-center p-3 gap-1 cursor-pointer hover:bg-gray-950 transition-colors duration-200">
                                {isBrokerOption(selected) && (
                                    <Image
                                        src={selected.smallLogoPath}
                                        alt={selected.label}
                                        width={16}
                                        height={16}
                                        style={{ marginRight: '4px' }}
                                    />
                                )}
                                {selected.label}
                                <ChevronDown className="stroke-gray-400 h-4 w-4 ml-auto group-data-[state=open]:rotate-180 transition-transform duration-200" />
                            </TWSelectTrigger>
                            <TWSelectContent className="bg-gray-900">
                                {brokerOptions
                                    .filter((b) => (isBrokerOption(b) ? !b.disabled : true))
                                    .map((option) => (
                                        <TWSelectItem
                                            key={option.value}
                                            value={option.label}
                                            className="flex items-center gap-2"
                                        >
                                            {isBrokerOption(option) && (
                                                <Image
                                                    src={option.smallLogoPath}
                                                    alt={option.label}
                                                    width={16}
                                                    height={16}
                                                    style={{ marginRight: '4px' }}
                                                />
                                            )}
                                            <TWSelectItemText>{option.label}</TWSelectItemText>
                                        </TWSelectItem>
                                    ))}
                            </TWSelectContent>
                        </TWSelect>
                    </div>

                    {!isBrokerOption(debouncedSelectedBroker) ? (
                        debouncedSelectedBroker.renderComponent({ onClose })
                    ) : (
                        <>
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px'
                                }}
                            >
                                <span className="text-sm text-gray-400">
                                    Upload {debouncedSelectedBroker.accept} file
                                </span>
                                <FileDropzone
                                    // can't accept manual import option for some reasons
                                    // @ts-ignore
                                    onDrop={(files) => handleFileUploaded(files, debouncedSelectedBroker.value)}
                                    title={`Upload ${debouncedSelectedBroker.accept} file`}
                                    className="mt-4 h-48"
                                    accept={debouncedSelectedBroker.accept}
                                    isLoading={isUploading}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <span className="text-sm text-gray-400">Assets to import</span>
                                <div className="flex items-center space-x-2 py-1">
                                    <TWCheckbox
                                        disabled={isUploading}
                                        id="stocks"
                                        checked={!assetType || assetType == 'stocks'}
                                        onCheckedChange={(value) => {
                                            if (value === 'indeterminate') return;
                                            if (value) {
                                                if (assetType == 'options') setAssetType(null);
                                            } else if (assetType == null) setAssetType('options');
                                        }}
                                    />
                                    <TWLabel htmlFor="stocks" className="text-sm">
                                        Stocks
                                    </TWLabel>
                                </div>
                                <div className="flex items-center space-x-2 py-1">
                                    <TWCheckbox
                                        disabled={isUploading}
                                        id="options"
                                        checked={!assetType || assetType == 'options'}
                                        onCheckedChange={(value) => {
                                            if (value === 'indeterminate') return;
                                            if (value) {
                                                if (assetType == 'stocks') setAssetType(null);
                                            } else if (assetType == null) setAssetType('stocks');
                                        }}
                                    />
                                    <TWLabel htmlFor="options" className="text-sm">
                                        Options
                                    </TWLabel>
                                </div>
                            </div>

                            {debouncedSelectedBroker.value == Broker.THINKORSWIM && (
                                <div className="v-flex gap-1">
                                    <span className="text-sm text-gray-400">Timezone</span>
                                    <TWSelect value={tz} onValueChange={setTz} disabled={isUploading}>
                                        <TWSelectTrigger className="group w-full bg-gray-900 text-xs font-semibold flex px-3 py-3 cursor-pointer">
                                            {tz}
                                            <ChevronDown className="w-4 h-4 stroke-gray-400 group-data-[state=open]:rotate-180 transition-transform duration-200 ml-auto" />
                                        </TWSelectTrigger>

                                        <TWSelectContent className="h-[400px] bg-gray-900" side="top" sideOffset={4}>
                                            {timezones.map(({ name, offset }) => (
                                                <TWSelectItem key={name} value={name} className="py-2">
                                                    <TWSelectItemText>{`${name} ${offset}`}</TWSelectItemText>
                                                </TWSelectItem>
                                            ))}
                                        </TWSelectContent>
                                    </TWSelect>
                                </div>
                            )}
                        </>
                    )}
                    <OnboardingTooltip
                        description={'You can easily create watchlists from your trades'}
                        featureHintKey={'auto-create-watchlist-feature-shown'}
                    >
                        <div className="flex items-center space-x-2 -mt-4 py-1">
                            <TWCheckbox
                                disabled={isUploading || !ableToCreateWatchlist}
                                id="create-watchlist"
                                checked={createWatchlistAfterImport}
                                onCheckedChange={(v) => {
                                    if (v === 'indeterminate') return;
                                    setCreateWatchlistAfterImport(v);
                                }}
                            />
                            <TWLabel htmlFor="create-watchlist" className="text-sm">
                                Create watchlist from imported trades
                            </TWLabel>
                        </div>
                        {/* <FormControlLabel
                            disabled={isUploading || !ableToCreateWatchlist}
                            sx={{ marginTop: '-16px' }}
                            control={
                                <Checkbox
                                    checked={createWatchlistAfterImport}
                                    onChange={() => {
                                        setCreateWatchlistAfterImport((prev) => !prev);
                                    }}
                                />
                            }
                            label={`Create watchlist from imported trades`}
                        /> */}
                    </OnboardingTooltip>
                </div>
                {isBrokerOption(debouncedSelectedBroker) && <Instructions selected={debouncedSelectedBroker} />}
            </>
        </TWModalContent>
    );
}
