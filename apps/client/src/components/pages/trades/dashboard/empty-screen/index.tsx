import { useSetAtom } from 'jotai';
import Image from 'next/image';

import { importModalOpenedAtom, selectedBrokerTabAtom } from '@optionswatch/client/atom/trades';
import { brokerOptions, isBrokerOption } from '../../config';

import { TWButton } from '@optionswatch/client/ui';
import { CircleCheck } from 'lucide-react';

export const EmptyScreen = () => {
    const setSelectedBrokerTab = useSetAtom(selectedBrokerTabAtom);
    const setImportModalOpen = useSetAtom(importModalOpenedAtom);

    return (
        <div className="v-flex items-center justify-start gap-3 w-full h-full whitespace-break-spaces text-center overflow-y-scroll max-lg:overflow-auto">
            <span className="text-[28px] font-semibold">Trades Import</span>
            <span className="text-gray-500 text-sm">{`To continue importing your trades, please select\nyour broker from the options below:`}</span>
            <div className="flex items-center justify-center gap-4 w-full mt-5 flex-wrap max-md:flex-col">
                {brokerOptions.map((broker) => {
                    if (!isBrokerOption(broker)) {
                        return (
                            <div
                                key={broker.value}
                                className="v-flex p-6 rounded-2xl bg-gray-900 max-w-[240px] w-full self-stretch"
                            >
                                <div className="flex items-center w-[170px] h-[40px] mt-2.5 mb-3.5 gap-1">
                                    <span className="font-semibold">{broker.label}</span>
                                    {broker.labelAdornment}
                                </div>
                                <TWButton
                                    className="bg-white text-black font-semibold text-sm w-full rounded-3xl hover:bg-white/85 h-10"
                                    onClick={() => {
                                        setSelectedBrokerTab(broker);
                                        setImportModalOpen(true);
                                    }}
                                >
                                    Select broker
                                </TWButton>
                                {broker.description && (
                                    <>
                                        <span className="w-[calc(100%+48px)] h-px bg-gray-800 -mx-6 mt-8" />
                                        <div className="v-flex items-start justify-start gap-2.5 w-full my-4 text-sm">
                                            <span className="text-gray-400">{broker.description}</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    }
                    if (broker.disabled) return null;
                    return (
                        <div
                            key={broker.value}
                            className="v-flex p-6 rounded-2xl bg-gray-900 max-w-[240px] w-full self-stretch items-start"
                        >
                            <span className="text-sm text-gray-400">Broker</span>
                            <div className="flex items-center w-[170px] h-[40px] mt-2.5 mb-3.5 gap-1">
                                <Image
                                    src={broker.logoPath}
                                    width={100}
                                    height={100}
                                    alt={broker.label}
                                    title={broker.label}
                                    className="w-auto h-auto max-h-full"
                                />
                            </div>
                            <TWButton
                                className="bg-white text-black font-semibold text-sm w-full rounded-3xl hover:bg-white/85 h-10"
                                onClick={() => {
                                    setSelectedBrokerTab(broker);
                                    setImportModalOpen(true);
                                }}
                            >
                                Select broker
                            </TWButton>
                            <span className="w-[calc(100%+48px)] h-px bg-gray-800 -mx-6 mt-8" />
                            <div className="v-flex items-start justify-start gap-2.5 w-full my-4 text-sm">
                                <span className="text-gray-400">Supports</span>
                                <div className="flex items-center w-full gap-6">
                                    <span className="flex gap-2 items-center">
                                        <CircleCheck className="w-4 h-4" />
                                        <span>Stocks</span>
                                    </span>
                                    {!broker.noOptions && (
                                        <span className="flex gap-2 items-center">
                                            <CircleCheck className="w-4 h-4" />
                                            <span>Options</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="v-flex items-start justify-start gap-2.5 w-full my-4 text-sm">
                                <span className="text-gray-400">Method</span>
                                <div className="flex items-center w-full">
                                    <span className="flex gap-2 items-center">
                                        <CircleCheck className="w-4 h-4" />
                                        <span>{`File upload (${broker.accept})`}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
