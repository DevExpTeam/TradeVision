import { optionLegsAtom, rawLegsAtom } from '@optionswatch/client/atom/visualizer';
import { TWContextMenuContent, TWContextMenuItem, TWContextMenuSeparator } from '@optionswatch/client/ui';
import { useAtomValue, useSetAtom } from 'jotai';

type Options = 'C' | 'P';
type Actions = 'B' | 'S';

export const ContextMenu = ({ mark, setMark }) => {
    const optionLegs = useAtomValue(optionLegsAtom);
    const setRawLegs = useSetAtom(rawLegsAtom);

    const options: Options[] = ['C', 'P'];
    const actions: Actions[] = ['B', 'S'];

    const addLeg = (callOrPut: 'C' | 'P', buyOrSell: 'B' | 'S') => {
        if (!optionLegs) return;

        setRawLegs((prev) =>
            [
                ...prev!,
                {
                    strike: mark.value,
                    clp: callOrPut,
                    action: buyOrSell,
                    initialQuantity: 1,
                    quantity: 1
                }
            ].toSorted((a, b) => a.strike - b.strike)
        );
    };

    if (!mark) return null;

    return (
        <TWContextMenuContent className="v-flex bg-gray-800 pb-1">
            <span className="text-xs text-center font-medium px-3 pt-2 pb-1">Add an Option Leg</span>

            <TWContextMenuSeparator />

            {options.map((callOrPut) =>
                actions.map((buyOrSell) => {
                    const color = buyOrSell === 'B' ? '#1EB668' : '#FF2A2A';
                    const actionText = buyOrSell === 'B' ? 'Buy' : 'Sell';
                    const optionText = callOrPut === 'C' ? 'Call' : 'Put';

                    return (
                        <TWContextMenuItem
                            key={`${callOrPut}-${buyOrSell}`}
                            className="w-full text-xs py-2 pl-3"
                            onSelect={() => {
                                setTimeout(() => {
                                    setMark(null);
                                    addLeg(callOrPut, buyOrSell);
                                });
                            }}
                        >
                            <span style={{ color }}>{actionText}</span>
                            &nbsp;{mark.value}
                            <span>&nbsp;{optionText}</span>
                        </TWContextMenuItem>
                    );
                })
            )}
        </TWContextMenuContent>
    );
};
