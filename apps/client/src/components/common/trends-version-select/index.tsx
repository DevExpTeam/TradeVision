import { useAtom } from 'jotai';
import { useEffect, useMemo } from 'react';

import { trendsAiVersionAtom } from '@optionswatch/client/atom/screener';
import { TRENDS_AI_VERSIONS_CONFIG, TrendsAiVersion } from '@optionswatch/common';

import {
    InfoTooltip,
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger,
    TWSelectValue
} from '@optionswatch/client/ui';
import { ChevronDown } from 'lucide-react';
import { ReactComponent as StarsIcon } from '../../../../public/images/stars.svg';

export const TrendsVersionSelect = () => {
    const [trendsAIVersion, setTrendsAIVersion] = useAtom(trendsAiVersionAtom);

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
        <>
            <TWSelect value={trendsAIVersion} onValueChange={(v) => setTrendsAIVersion(v as TrendsAiVersion)}>
                <TWSelectTrigger className="group  ml-auto text-palette-gray-500 text-xs font-medium flex gap-1.5 items-center cursor-pointer hover:opacity-85">
                    <StarsIcon className="text-palette-gray-500" />
                    <span className="text-palette-gray-400">
                        <TWSelectValue />
                    </span>
                    <ChevronDown className="group-data-[state=open]:rotate-180 transition-transform duration-200 text-palette-gray-500 h-4 w-4" />
                </TWSelectTrigger>
                <TWSelectContent className="w-52" align="end" alignOffset={-9} side="bottom" sideOffset={6}>
                    <div className="flex justify-between px-2 pt-2 pb-1">
                        <span className="text-xs text-gray-400/80">Model</span>
                        <InfoTooltip></InfoTooltip>
                    </div>
                    {TRENDS_AI_VERSIONS_CONFIG?.map(({ value, label, description }) => (
                        <TWSelectItem key={value} value={value} className="v-flex items-start gap-2 px-2 py-2">
                            <span className="text-sm font-medium flex gap-1.5 items-center">
                                <StarsIcon className="text-gray-400/80" />
                                <TWSelectItemText>{label}</TWSelectItemText>
                            </span>

                            <span className="text-xs text-gray-400/80">{description}</span>
                        </TWSelectItem>
                    ))}
                </TWSelectContent>
            </TWSelect>
            {/* <ActionBox onClick={onClick} isOpened={!!anchorEl} className="trends-version-selector">
                {startAdornment}
                <Typography variant="caption">{selectedVersionConfig?.label}</Typography>
                <ChevronIcon className="chevron-icon" />
            </ActionBox>
            {!!anchorEl && (
                <ClickAwayListener onClickAway={onClose}>
                    <Popper
                        id="trendsAI-version-popper"
                        open
                        anchorEl={isMobilePhone ? document.body : anchorEl}
                        popperOptions={{
                            strategy: 'fixed',
                            placement: placement ? placement : isMobilePhone ? 'top-start' : 'bottom-start'
                        }}
                        sx={{ zIndex: '2000' }}
                    >
                        <Container>
                            <PopupWrapper sx={contentWrapperSx}>
                                <HeaderRow>
                                    <Typography variant="h3">Model</Typography>
                                    <Link href="/blog/everything-you-need-to-know-on-how-to-build-trendsai-a-comprehensive-guide/">
                                        <InfoIcon onClick={onClose} />
                                    </Link>
                                    <IconWrapper className="close-icon">
                                        <CloseIcon onClick={onClose} />
                                    </IconWrapper>
                                </HeaderRow>
                                <TitleRow>
                                    <Typography variant="caption">Model</Typography>
                                    <Link href="/blog/everything-you-need-to-know-on-how-to-build-trendsai-a-comprehensive-guide/">
                                        <InfoIcon onClick={onClose} />
                                    </Link>
                                </TitleRow>
                                {TRENDS_AI_VERSIONS_CONFIG?.map(({ value, label, description }) => (
                                    <PopupRow key={value} onClick={() => toggleTrendsAIVersion(value)}>
                                        <ContentRow>
                                            <LabelWrapper>
                                                <StarsIcon />
                                                <Typography variant="body2" fontWeight={500}>
                                                    {label}
                                                </Typography>
                                                {selectedVersionConfig?.value === value && (
                                                    <CheckWrapper>
                                                        <CheckIcon />
                                                    </CheckWrapper>
                                                )}
                                            </LabelWrapper>
                                            <Typography variant="caption">{description}</Typography>
                                        </ContentRow>
                                    </PopupRow>
                                ))}
                            </PopupWrapper>
                        </Container>
                    </Popper>
                </ClickAwayListener>
            )} */}
        </>
    );
};
