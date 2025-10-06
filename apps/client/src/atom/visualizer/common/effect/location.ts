import { ClientRoutes } from '@optionswatch/common';
import { makeNonOptionUrlQueries, makeOptionUrlQueries } from '@optionswatch/utils';
import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import Router from 'next/router';
import { ParsedUrlQueryInput } from 'querystring';
import {
    commissionAtom,
    expirationDateAtom,
    intervalAtom,
    optionStrategyAtom,
    rawLegsAtom,
    screenerRowAtom
} from '../../shared';
import { indicatorSwitchAtom } from '../../stocks';
import { axisOverlayAtom } from '../../strike-axis';

const vizUrlLegSyncEAtom = atomEffect((get, set) => {
    const rawLegs = get(rawLegsAtom);

    const [selectedScreenerRow, expirationDate, optionStrategy, axisOverlay, indicatorSwitch, interval, commission] = [
        get(screenerRowAtom),
        get(expirationDateAtom),
        get(optionStrategyAtom),
        get(axisOverlayAtom),
        get(indicatorSwitchAtom),
        get(intervalAtom),
        get(commissionAtom)
    ];

    let query;

    if (!selectedScreenerRow) return;

    if (!expirationDate || !optionStrategy) {
        query = makeNonOptionUrlQueries({
            selectedScreenerRow,
            expirationDate,
            optionStrategy,
            rawLegs,
            axisOverlay,
            indicatorSwitch,
            interval,
            commission
        });
    }

    if (expirationDate && optionStrategy) {
        query = makeOptionUrlQueries({
            selectedScreenerRow,
            expirationDate,
            optionStrategy,
            rawLegs,
            axisOverlay,
            indicatorSwitch,
            interval,
            commission
        });
    }

    Router.replace({
        pathname: ClientRoutes.VISUALIZER,
        query: query as ParsedUrlQueryInput
    });
});

export const vizUrlEAtom = atom((get) => {
    get(vizUrlLegSyncEAtom);
});
