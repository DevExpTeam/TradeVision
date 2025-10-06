import { MOBILE_PHONE_CHARTS } from '@optionswatch/common';
import { atom } from 'jotai';

export const isMobileAtom = atom<boolean>(false);

export const mobileChartDisplayAtom = atom<MOBILE_PHONE_CHARTS>(MOBILE_PHONE_CHARTS.Options);

export const showMobileOptionsChartAtom = atom<boolean>((get) => {
    const mobileChartDisplay = get(mobileChartDisplayAtom);
    const isMobile = get(isMobileAtom);
    return isMobile && mobileChartDisplay === MOBILE_PHONE_CHARTS.Options;
});

export const showMobileStocksChartAtom = atom<boolean>((get) => {
    const mobileChartDisplay = get(mobileChartDisplayAtom);
    const isMobile = get(isMobileAtom);
    return isMobile && mobileChartDisplay === MOBILE_PHONE_CHARTS.Stocks;
});
