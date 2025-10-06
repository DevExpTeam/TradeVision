export interface PolygonNewsArticle {
    id?: string;
    publisher: {
        name: string;
        logo_url?: string;
    };
    title: string;
    author: string;
    published_utc: string;
    description: string;
    tickers: string[];
    article_url: string;
    insights: {
        ticker: string;
        sentiment: string;
        sentiment_reasoning: string;
    }[];
}

export interface MarketauxNewsArticle {
    uuid: string;
    title: string;
    description: string;
    snippet: string;
    url: string;
    published_at: string;
    image_url: string;
    source: string;
    tickers: string[];
}

export interface StockNewsApiArticle {
    news_url: string;
    image_url: string;
    title: string;
    text: string;
    source_name: string;
    date: string;
    topics: string[];
    sentiment: 'Negative' | 'Positive' | 'Neutral';
    type: 'Article' | 'Video' | 'Podcast';
    tickers: string[];
}

export interface GrokSummaryResponse {
    content: {
        news_summary_recent: Array<string>;
        forecast_range: Array<string>;
        key_factors_impacting_range?: Array<string>;
    };
    updatedAt: number;
    createdAt: number;
    last_updated: number;
    symbol: string;
}
