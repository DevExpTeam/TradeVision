import { AxisOverlayType, MOBILE_PHONE_CHARTS } from '@optionswatch/common';
import { atom } from 'jotai';
import _ from 'lodash';
import { isMobileAtom, mobileChartDisplayAtom } from '../../global';
import { leftPanelDimensionAtom } from '../shared';

const axisWidthAtom = atom<number>((get) => {
    const isMobile = get(isMobileAtom);
    const mobileChartDisplay = get(mobileChartDisplayAtom);
    return isMobile ? (mobileChartDisplay === MOBILE_PHONE_CHARTS.Options ? 100 : 40) : 150;
});
export const axisDimensionAtom = atom<{ width: number; height?: number }>((get) => {
    const leftPanelDimension = get(leftPanelDimensionAtom);
    const axisWidth = get(axisWidthAtom);
    if (_.isNil(leftPanelDimension)) {
        return { width: axisWidth };
    }
    return {
        width: axisWidth,
        height: leftPanelDimension?.height
    };
});

// overlay
export const axisOverlayAtom = atom<AxisOverlayType>(AxisOverlayType.OPEN_INTEREST);
