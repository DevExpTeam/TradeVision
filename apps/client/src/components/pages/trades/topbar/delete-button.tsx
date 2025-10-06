import { assetFilterAtom, clearAllTradesMAtom } from '@optionswatch/client/atom/trades';
import { Spinner, TWButton, TWModal, TWModalContent, useToast } from '@optionswatch/client/ui';
import { useAtomValue } from 'jotai';
import { useEffect, useState } from 'react';

export function DeleteButtonModal() {
    const [open, setOpen] = useState(false);
    const { mutate: clearAllTrades, isSuccess, isPending } = useAtomValue(clearAllTradesMAtom);
    const assetFilter = useAtomValue(assetFilterAtom);
    const { toast } = useToast();

    useEffect(() => {
        if (isSuccess) {
            toast({
                title: 'Delete Success',
                description: `All ${assetFilter.slice(0, -1)} trades have been deleted.`
            });

            setOpen(false);
        }
    }, [isSuccess]);

    return (
        <TWModal open={open} onOpenChange={(v) => setOpen(v)}>
            <TWButton
                onClick={() => setOpen(true)}
                className="flex items-center text-xs font-semibold text-palette-gray-300 self-center ml-4 py-1.25 px-3.75 rounded-md border-2 border-negative/40 bg-negative/5 hover:text-white max-lg:ml-auto max-md:px-2.5"
            >
                Clear All {assetFilter.charAt(0).toUpperCase() + assetFilter.slice(1)}
            </TWButton>

            <TWModalContent className="w-120 gap-7">
                <div className="v-flex gap-2">
                    <span className="text-lg font-semibold">
                        {`Delete All ${assetFilter.charAt(0).toUpperCase() + assetFilter.slice(1, -1)} Trades?`}
                    </span>
                    <span className="text-sm text-gray-400">This action cannot be undone.</span>
                </div>
                <div className="flex gap-4">
                    <TWButton
                        className="bg-negative/70 hover:bg-negative/50 w-28 h-9"
                        onClick={() => clearAllTrades({ asset: assetFilter })}
                        disabled={isPending}
                    >
                        {isPending ? <Spinner /> : <span className="text-sm">{'Yes, delete'}</span>}
                    </TWButton>

                    <TWButton
                        variant="ghost"
                        className="bg-gray-700/80 text-sm"
                        onClick={() => setOpen(false)}
                        disabled={isPending}
                    >
                        Cancel
                    </TWButton>
                </div>
            </TWModalContent>
        </TWModal>
    );
}
