import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import { intervalAtom, tickerAtom, trendsAvailableAtom } from '@optionswatch/client/atom/visualizer';
import { _indicatorSwitchAtom } from '@optionswatch/client/atom/visualizer/stocks';
import { indicatorAtoms } from '@optionswatch/client/atom/visualizer/stocks/indicator';
import { InfoTooltip, TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { INDICATOR_COLOR_DISPLAY_NAME, TechnicalIndicatorType } from '@optionswatch/common';
import { cva } from 'class-variance-authority';
import { useAtom, useAtomValue } from 'jotai';
import { Fragment, useEffect, useMemo } from 'react';
import { MaIndicatorsSelect } from './ma-indicators-select';
import { SupportIndicatorsSelect } from './support-indicators-select';

const INDICATORS = [
    TechnicalIndicatorType.BB,
    TechnicalIndicatorType.RSI,
    TechnicalIndicatorType.MRSI,
    TechnicalIndicatorType.TREND,
    TechnicalIndicatorType.BREAKOUT
];

function TechnicalIndicatorSelectNew() {
    const { data: mrsiData } = useAtomValue(indicatorAtoms.mrsi);

    const [_selectedIndicator, _setSelectedIndicator] = useAtom(_indicatorSwitchAtom);
    const isTrendsAvailable = useAtomValue(trendsAvailableAtom);
    const isSubscribed = useAtomValue(authSubscribedAtom);
    const interval = useAtomValue(intervalAtom);
    const ticker = useAtomValue(tickerAtom);

    const onIndicatorSelect = (indicator: TechnicalIndicatorType) => {
        if (indicator === TechnicalIndicatorType.MRSI) {
            return _setSelectedIndicator({
                ..._selectedIndicator,
                [TechnicalIndicatorType.MRSI]: !_selectedIndicator[TechnicalIndicatorType.MRSI],
                [TechnicalIndicatorType.RSI]: false
            });
        }
        if (indicator === TechnicalIndicatorType.RSI) {
            return _setSelectedIndicator({
                ..._selectedIndicator,
                [TechnicalIndicatorType.RSI]: !_selectedIndicator[TechnicalIndicatorType.RSI],
                [TechnicalIndicatorType.MRSI]: false
            });
        }
        if (indicator === TechnicalIndicatorType.BREAKOUT) {
            return _setSelectedIndicator({
                ..._selectedIndicator,
                [TechnicalIndicatorType.BREAKOUT]: !_selectedIndicator[TechnicalIndicatorType.BREAKOUT],
                [TechnicalIndicatorType.TREND]: false
            });
        }
        if (indicator === TechnicalIndicatorType.TREND) {
            return _setSelectedIndicator({
                ..._selectedIndicator,
                [TechnicalIndicatorType.TREND]: !_selectedIndicator[TechnicalIndicatorType.TREND],
                [TechnicalIndicatorType.BREAKOUT]: false
            });
        }
        _setSelectedIndicator({
            ..._selectedIndicator,
            [indicator]: !_selectedIndicator[indicator]
        });
    };

    const indicators = useMemo(
        () =>
            !!ticker && ['SPX', 'SPY'].includes(ticker)
                ? INDICATORS.filter((i) => i !== TechnicalIndicatorType.MRSI)
                : INDICATORS,
        [ticker]
    );

    // If MRSI is selected but no data is available, deselect MRSI
    useEffect(() => {
        if (_selectedIndicator.mrsi && mrsiData && mrsiData.length == 0) {
            _setSelectedIndicator({
                ..._selectedIndicator,
                [TechnicalIndicatorType.MRSI]: false
            });
        }
    }, [mrsiData, _selectedIndicator.mrsi]);

    return (
        <div className="flex gap-2">
            <div className="flex gap-1 items-center justify-between text-xs font-medium text-gray-500 border-b-2 border-transparent">
                Indicators
                <InfoTooltip className="w-80 text-xs" side="top" align="start" sideOffset={14}>
                    <span className="mb-1 font-semibold">Indicators</span>
                    <span>
                        Indicators and strategies allow you to analyze the markets with different lenses. Whatever the
                        methodology you use to trade, chances are you&apos;ll find scripts that can help you.
                    </span>
                </InfoTooltip>
            </div>
            <div className="flex items-center gap-[6px]">
                <MaIndicatorsSelect />
                <SupportIndicatorsSelect />
                {indicators.map((indicator) => {
                    const { displayName } = INDICATOR_COLOR_DISPLAY_NAME[indicator];
                    const isSelected = _selectedIndicator[indicator] ?? false;

                    const disabled =
                        ((!isTrendsAvailable || interval !== '1D') && indicator === TechnicalIndicatorType.TREND) ||
                        (indicator === TechnicalIndicatorType.MRSI && mrsiData && mrsiData.length == 0);

                    const getTooltipContent = () => {
                        if (!disabled) return null;
                        // if (!isSubscribed) {
                        //     return (
                        //         <>
                        //             <Typography
                        //                 sx={{
                        //                     fontSize: '12px',
                        //                     lineHeight: '18px',
                        //                     marginBottom: '4px',
                        //                     fontWeight: 600
                        //                 }}
                        //             >
                        //                 Premium Feature
                        //             </Typography>
                        //             <Typography sx={{ fontSize: '12px', lineHeight: '18px' }}>
                        //                 These features are available
                        //                 <br />
                        //                 for the premium plan
                        //             </Typography>
                        //         </>
                        //     );
                        // }
                        if (indicator === TechnicalIndicatorType.TREND) {
                            if (!isTrendsAvailable) {
                                return 'No data available for this ticker';
                            }

                            if (interval !== '1D') {
                                return 'Trend is only available on 1D interval';
                            }
                        }

                        if (indicator === TechnicalIndicatorType.MRSI) {
                            return 'No data available for this ticker';
                        }
                    };

                    const tooltipContent = getTooltipContent();
                    return (
                        <Fragment key={indicator}>
                            {indicator === TechnicalIndicatorType.RSI && <span className="w-[1px] h-5 bg-gray-700" />}
                            <TWTooltip>
                                {!!tooltipContent && (
                                    <TWTooltipContent className="text-[11px] font-medium py-3">
                                        {tooltipContent}
                                    </TWTooltipContent>
                                )}
                                <TWTooltipTrigger asChild>
                                    <div
                                        className={cva(
                                            'flex items-center gap-1 px-1 py-2 text-xs border-b-2 whitespace-nowrap leading-5 select-none not-data-[state=selected]:border-transparent not-data-[state=selected]:text-palette-gray-400 data-[state=disabled]:text-gray-500 not-data-[state=disabled]:cursor-pointer',
                                            {
                                                variants: {
                                                    indicator: {
                                                        [TechnicalIndicatorType.RSI]: 'border-palette-indicator-rsi-15',
                                                        [TechnicalIndicatorType.MRSI]: 'border-palette-indicator-mrsi',
                                                        [TechnicalIndicatorType.BREAKOUT]:
                                                            'border-palette-indicator-breakout',
                                                        [TechnicalIndicatorType.TREND]:
                                                            'border-palette-indicator-trend',
                                                        [TechnicalIndicatorType.BB]: 'border-palette-indicator-bb-20'
                                                    } as Record<TechnicalIndicatorType, string>
                                                }
                                            }
                                        )({
                                            indicator
                                        })}
                                        data-state={disabled ? 'disabled' : isSelected ? 'selected' : undefined}
                                        onClick={() => !disabled && onIndicatorSelect(indicator)}
                                    >
                                        {displayName}
                                        {/* {!isSubscribed && <SvgIcon sx={{ height: 12, width: 12 }}>{lockIcon}</SvgIcon>} */}
                                    </div>
                                </TWTooltipTrigger>
                            </TWTooltip>
                        </Fragment>
                    );
                })}
            </div>
        </div>
    );
}

export default TechnicalIndicatorSelectNew;
