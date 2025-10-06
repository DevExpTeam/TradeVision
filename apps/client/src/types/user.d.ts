import { CommissionValue, SubscriptionClientPayload, TrendAiEmailSetting, TutorialRecord } from '@optionswatch/common';

export interface IUser {
    id: string;
    name?: string;
    email?: string;
    image?: string | null;
    subscriptions: Array<SubscriptionClientPayload>;
    createdAt: number;
    sessionToken?: string;
    eligibleForFreeTrial: boolean;
    featurebase_hash?: string;
    emailVerified?: string;
    isOauthUser: boolean;
    flags?: { beta: boolean; commission?: CommissionValue };
    email_sata_opted_in: TrendAiEmailSetting;
    surveyData: { [key: string]: string };
    firebaseId: string;
    favoriteTutorials: Array<TutorialRecord>;
    free_month_granted: boolean;
    fbclid: string | null;
    fbp: string | null;
    coupon: string | null;
}

export type Session = {
    user: IUser;
    isMatchDbSession: boolean;
};
