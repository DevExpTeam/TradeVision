export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const pageview = (url: string) => {
    if (typeof (window as any).gtag !== 'function') {
        return console.warn('gtag not loaded');
    }

    return (window as any).gtag('config', GA_MEASUREMENT_ID as string, {
        page_path: url
    });
};

type GTagEvent = {
    action: string;
    category: string;
    label: string;
    value: number;
};

// https://developers.google.com/analytics/devguides/collection/gtagjs/events
export const event = ({ action, category, label, value }: GTagEvent): void => {
    if (typeof (window as any).gtag !== 'function') {
        return console.error('gtag not loaded');
    }

    return (window as any).gtag('event', action, {
        event_category: category,
        event_label: label,
        value
    });
};
