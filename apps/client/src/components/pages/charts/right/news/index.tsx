import { useMemo, useState } from 'react';
import { useAtomValue } from 'jotai';
import moment from 'moment';

import { PolygonNewsArticle } from '../../../../../../../../libs/common/src/lib/interfaces/news/index';
import { screenerRowAtom } from '../../../../../atom/visualizer';
import { grokQueryAtom, newsQueryAtom } from '../../../../../atom/visualizer/shared/data';
import { GROK_AI_TOP_50_TICKERS } from '@optionswatch/common';
import { cn } from '@optionswatch/client/utils/cn';

import { NewsCard } from './components/NewsCard';
import { NewsCardSkeleton } from './components/NewsCardSkeleton';
import { NewsHeaderWrapper } from './components/NewsHeaderWrapper';

const AISummaryTabs = [
    { value: 'recent', label: 'Recent' },
    { value: 'key_drivers', label: 'Key Drivers' }
];

const getFormattedText = (str: string) => {
    const regex = /^[^:]+:/;
    const tempStr = str.replaceAll('u2019', '’');
    const subtitle = tempStr.match(regex);
    if (subtitle) {
        return (
            <>
                <span className="text-sm font-medium text-palette-white">{subtitle[0]}</span>
                <br />
                <p className="text-sm text-palette-gray-400 mt-1">{tempStr.replace(regex, '')}</p>
            </>
        );
    } else {
        return tempStr;
    }
};

export const News = () => {
    const { data: newsData, isLoading: isNewsLoading } = useAtomValue(newsQueryAtom);
    const { data: grokSummaryData, isLoading: isGrokSummaryLoading } = useAtomValue(grokQueryAtom);
    const screenerRow = useAtomValue(screenerRowAtom);

    const [selectedAiSummaryTab, setSelectedAiSummaryTab] = useState<(typeof AISummaryTabs)[number]['value']>('recent');

    const aiSummaryTickerEnabled = useMemo(
        () => !!(screenerRow && GROK_AI_TOP_50_TICKERS.includes(screenerRow.id)),
        [screenerRow]
    );
    return (
        <div className="flex flex-col px-4">
            {aiSummaryTickerEnabled && (
                <div className="w-[375px] h-[65%] relative flex flex-col overflow-hidden">
                    <NewsHeaderWrapper
                        useBorder={false}
                        sectionTitle="TradeVision Analysis"
                        sectionDescription={
                            grokSummaryData?.last_updated
                                ? `Updated at: ${moment(grokSummaryData.last_updated * 1000).from(moment.utc())}`
                                : undefined
                        }
                    />
                    <div className="flex w-full p-0.5 bg-palette-gray-700 rounded-sm mb-2">
                        {AISummaryTabs.map((tab) => (
                            <div
                                className={cn(
                                    'flex-1 text-center text-sm text-palette-gray-400 w-1/2 rounded-xs border-palette-gray-700 cursor-pointer py-1.5 font-semibold transition-all duration-100',
                                    selectedAiSummaryTab === tab.value && 'bg-palette-black text-palette-white'
                                )}
                                onClick={() => setSelectedAiSummaryTab(tab.value)}
                                key={tab.value}
                            >
                                {tab.label}
                            </div>
                        ))}
                    </div>
                    <div className="overflow-auto flex-1">
                        {isGrokSummaryLoading && Array.from({ length: 5 }).map((_, i) => <NewsCardSkeleton key={i} />)}
                        {!isGrokSummaryLoading &&
                            grokSummaryData?.content &&
                            grokSummaryData.content[
                                selectedAiSummaryTab === 'recent' ? 'news_summary_recent' : 'forecast_range'
                            ].map((item, index) => (
                                <div className="mb-4 flex gap-2" key={`${item}_${index}`}>
                                    <div className="h-2 w-2 rounded-full bg-palette-gray-500 flex-shrink-0 mt-[7px]" />
                                    <div>{getFormattedText(item)}</div>
                                </div>
                            ))}
                    </div>
                </div>
            )}
            <div
                className={cn(
                    'w-[375px] h-[65%] relative flex flex-col overflow-hidden',
                    aiSummaryTickerEnabled ? 'h-[35%]' : 'h-full'
                )}
            >
                <NewsHeaderWrapper
                    sectionTitle="News Articles"
                    className={aiSummaryTickerEnabled ? 'bg-palette-gray-700 py-1.5 px-4 mb-0' : ''}
                />
                <div className="overflow-auto flex-1 pt-2">
                    {isNewsLoading && Array.from({ length: 5 }).map((_, i) => <NewsCardSkeleton key={i} />)}
                    {!isNewsLoading &&
                        newsData?.results.map((article: PolygonNewsArticle) => (
                            <NewsCard key={article.id} article={article} ticker={screenerRow?.id} />
                        ))}
                </div>
            </div>
        </div>
    );
};
