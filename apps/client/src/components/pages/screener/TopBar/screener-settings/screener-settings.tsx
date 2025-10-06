import { useAtom } from 'jotai';
import { FC, useCallback, useEffect, useMemo } from 'react';

import { TRENDS_AI_VERSIONS_CONFIG, TrendsAiVersion } from '@optionswatch/common';

import { trendsAiVersionAtom } from '../../../../../atom/screener/settings';

import { ColumnSettings } from '../../Table/column-settings';

import { ReactComponent as CheckIcon } from '../../../../../../public/images/check.svg';
import { ReactComponent as StarsIcon } from '../../../../../../public/images/stars.svg';
import { TWButton, TWModal, TWModalContent, TWModalTrigger } from '@optionswatch/client/ui';
import { Settings } from 'lucide-react';

export const ScreenerSettings: FC = () => {
    const [trendsAIVersion, setTrendsAIVersion] = useAtom(trendsAiVersionAtom);
    const toggleTrendsAIVersion = useCallback(
        (version: TrendsAiVersion) => {
            setTrendsAIVersion(version);
        },
        [setTrendsAIVersion]
    );

    const selectedVersionConfig = useMemo(
        () => TRENDS_AI_VERSIONS_CONFIG.find(({ value }) => value === trendsAIVersion),
        [trendsAIVersion, TRENDS_AI_VERSIONS_CONFIG]
    );

    // IMPORTANT NOTE: this effect resets the trends version
    // if we changed config and user stored version no longer exist
    useEffect(() => {
        if (!selectedVersionConfig) {
            setTrendsAIVersion(TRENDS_AI_VERSIONS_CONFIG[0].value);
        }
    }, [selectedVersionConfig]);

    return (
        <TWModal>
            <TWModalTrigger asChild>
                <TWButton className="h-8 bg-gray-900 text-gray-500 flex gap-1 p-2 pl-2.5">
                    <Settings size={18} />
                    <p className="text-xs/4 font-semibold">Settings</p>
                </TWButton>
            </TWModalTrigger>
            <TWModalContent
                className="max-w-1/2 max-h-[90%] overflow-auto gap-0 max-mobile:max-w-full max-mobile:max-h-full"
                onOpenAutoFocus={(e) => e.preventDefault()}
                useMobileFullscreen
            >
                <h3 className="font-semibold text-xl mb-6">Screener Settings</h3>
                <div className="flex items-center gap-2 mb-2">
                    <StarsIcon />
                    <p className="text-sm/4 font-semibold">Trends AI Model</p>
                </div>
                {TRENDS_AI_VERSIONS_CONFIG?.map(({ value, label, description }) => (
                    <div
                        key={value}
                        className="v-flex py-2 gap-1 w-full cursor-pointer hover-transition hover:opacity-80"
                        onClick={() => toggleTrendsAIVersion(value)}
                    >
                        <div className="flex w-full gap-2 items-center">
                            <div className="flex items-center">
                                <p className="text-sm font-medium">{label}</p>
                            </div>
                            {selectedVersionConfig?.value === value && <CheckIcon />}
                        </div>
                        <p className="text-xs text-white/50">{description}</p>
                    </div>
                ))}
                <div className="w-full h-0 bg-transparent my-2 border-b border-white/12" />
                <ColumnSettings />
            </TWModalContent>
        </TWModal>
    );
};
