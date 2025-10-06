import { FC } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { createTradesBulkMAtom, importModalOpenedAtom } from '@optionswatch/client/atom/trades';
import ImportTradesModal from './modal';
import { TWButton, TWModal, TWModalTrigger } from '@optionswatch/client/ui';

export const ImportTrades: FC = () => {
    const [open, setOpen] = useAtom(importModalOpenedAtom);
    const { isPending } = useAtomValue(createTradesBulkMAtom);

    return (
        <div className="flex">
            <TWModal open={open || isPending} onOpenChange={setOpen}>
                <TWModalTrigger asChild>
                    <TWButton
                        onClick={() => setOpen(true)}
                        variant="primaryNew"
                        className="px-7 py-1.5 text-xs font-bold"
                    >
                        Import Trades
                    </TWButton>
                </TWModalTrigger>

                <ImportTradesModal onClose={() => setOpen(false)} />
            </TWModal>
        </div>
    );
};
