import { mixPanelLoadedAtom } from '@optionswatch/client/atom/global';
import { screenerRowAtom, VisualizerViewType, visualizerViewTypeAtom } from '@optionswatch/client/atom/visualizer';
import { vizGeneralEAtom, vizUrlEAtom } from '@optionswatch/client/atom/visualizer/common/effect';
import { legsAggEAtom } from '@optionswatch/client/atom/visualizer/common/effect/leg';
import LeftPanel from '@optionswatch/client/components/pages/charts/left';
import RightPanel from '@optionswatch/client/components/pages/charts/right';
import { ScreenerRecord } from '@optionswatch/common';
import { useAtom, useAtomValue } from 'jotai';
import mixpanel from 'mixpanel-browser';
import { useEffect, useState } from 'react';

function Charts() {
    useAtom(vizGeneralEAtom);
    useAtom(vizUrlEAtom);
    useAtomValue(legsAggEAtom);

    const [lastViewedTickerId, setLastViewedTickerId] = useState<ScreenerRecord['id'] | null>(null);
    const selectedScreenerRow = useAtomValue(screenerRowAtom);
    const mixPanelLoaded = useAtomValue(mixPanelLoadedAtom);

    useEffect(() => {
        if (selectedScreenerRow?.id && lastViewedTickerId !== selectedScreenerRow.id && mixPanelLoaded) {
            mixpanel.track('Ticker viewed', { Ticker: selectedScreenerRow.id });
            setLastViewedTickerId(selectedScreenerRow.id);
        }
    }, [selectedScreenerRow, lastViewedTickerId, mixPanelLoaded]);

    const [viewType, setViewType] = useAtom(visualizerViewTypeAtom);

    useEffect(() => {
        if (selectedScreenerRow && !selectedScreenerRow.hasOptions && viewType === VisualizerViewType.OPTIONS) {
            setViewType(VisualizerViewType.NEWS);
        }
    }, [selectedScreenerRow, viewType]);

    return (
        <div className="relative flex flex-auto overflow-hidden gap-1">
            <LeftPanel />
            <RightPanel />
        </div>
    );
}

export default Charts;
