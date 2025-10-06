import { PolygonNewsArticle } from '@optionswatch/common';
import { TailwindColorRecord } from '../../../../../../atom/global/theme';
import { useAtomValue } from 'jotai';
import { tailwindColorsAtom } from '../../../../../../atom/global/theme';

const getSentimentColor = (sentiment: string, twColors: TailwindColorRecord) => {
    switch (sentiment.toLowerCase()) {
        case 'positive':
            return twColors['--color-palette-green-400'];
        case 'negative':
            return twColors['--color-palette-red-400'];
        case 'neutral':
            return twColors['--color-palette-gray-500'];
        default:
            return twColors['--color-palette-gray-500'];
    }
};

export const NewsCard = ({ article, ticker }: { article: PolygonNewsArticle; ticker?: string }) => {
    const insight = article.insights?.find((i) => i.ticker === ticker);
    const twColors = useAtomValue(tailwindColorsAtom);
    return (
        <a href={article.article_url} target="_blank" rel="noopener noreferrer" className="block group">
            <div className="mb-4 flex gap-2">
                <div
                    className="h-2 w-2 rounded-full bg-palette-gray-500 flex-shrink-0 mt-[7px]"
                    style={{ background: insight ? getSentimentColor(insight.sentiment, twColors) : undefined }}
                />
                <div>
                    <div className="text-sm/[18px] text-palette-gray-500">
                        {article.publisher.name} • {new Date(article.published_utc).toLocaleDateString()}
                    </div>
                    <span className="text-sm font-medium text-palette-white group-hover:underline">
                        {article.title}
                    </span>
                    {insight && <p className="text-sm text-palette-gray-400 mt-1">{insight.sentiment_reasoning}</p>}
                </div>
            </div>
        </a>
    );
};
