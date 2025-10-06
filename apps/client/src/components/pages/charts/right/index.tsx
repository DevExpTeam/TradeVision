import { useAtomValue } from 'jotai';
import { VisualizerViewType, visualizerViewTypeAtom } from '../../../../atom/visualizer/shared';

import { News } from './news';
import { Options } from './options';
import { Watchlists } from './watchlists';

function RightPanel() {
    const viewType = useAtomValue(visualizerViewTypeAtom);

    if (viewType === VisualizerViewType.CHART) {
        return <></>;
    }

    return (
        <div className="flex gap-1 h-full">
            {viewType === 'watchlists' && <Watchlists />}
            {viewType === 'news' && <News />}
            {viewType === 'options' && <Options />}
        </div>
    );
}

export default RightPanel;
