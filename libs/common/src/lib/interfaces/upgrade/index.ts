export interface PeriodType {
    id: string;
    title: string;
    discount?: string;
}

export interface SubscriptionPlan {
    name: string;
    price: { [key: string]: string };
    fullPrice?: { [key: string]: string };
    pricePer?: { [key: string]: string };
    description: string;
    // features: { id: string; title: string; description: string; isComingSoon?: boolean }[];
    stripePriceId?: { [key: string]: string | undefined };
    logoColor: 'main' | 'red';
}
