import { autoScaleAtom } from '@optionswatch/client/atom/visualizer';
import { TWButton } from '@optionswatch/client/ui';
import { useAtom } from 'jotai';

export default function AutoScaleButton() {
    const [autoScale, setAutoScale] = useAtom(autoScaleAtom);

    return (
        <TWButton
            className="p-1 ml-4 mr-[-6px] rounded-sm border bg-palette-black border-palette-gray-700 text-palette-gray-500 transition-none data-enabled:text-palette-white data-enabled:border-palette-white"
            data-enabled={autoScale || undefined}
            onClick={() => setAutoScale(!autoScale)}
        >
            Autoscale
        </TWButton>
    );
}
