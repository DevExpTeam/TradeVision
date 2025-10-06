import { changeSataEmailMAtom } from '@optionswatch/client/atom/account';
import { DeleteModal } from '@optionswatch/client/components/pages/account-draft/modals/delete/DeleteModal';
import { ProfileModal } from '@optionswatch/client/components/pages/account-draft/modals/profile/ProfileModal';
import { ReferralLinkModal } from '@optionswatch/client/components/pages/account-draft/modals/referral-link/ReferralLinkModal';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ClientRoutes, TrendAiEmailSetting, TRENDS_AI_VERSIONS_CONFIG } from '@optionswatch/common';
import { useAtom } from 'jotai/index';
import { BellIcon, ChevronDown, ChevronRight, ShieldCheck, Stars, User } from 'lucide-react';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Toaster,
    TWButton,
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger
} from '../../../../ui';
import { useToast } from '../../../../ui/toast/use-toast';
import { cn } from '../../../../utils/cn';
import { AccountItem } from '../constants';
import { PasswordModal } from '../modals/password/PasswordModal';
import { Item } from '../types';

const defaultName = 'Your name';

const sataEmailSelectorOptions = [
    ...TRENDS_AI_VERSIONS_CONFIG,
    {
        label: 'Disable',
        value: 'disable',
        description: 'Do not send me emails'
    }
];

export const AccountList = () => {
    const { toast } = useToast();
    const [{ mutate: updateSataEmailOptIn }] = useAtom(changeSataEmailMAtom);

    const [message, setMessage] = useState<{ message: string; status: 'normal' | 'error' }>({
        message: '',
        status: 'normal'
    });
    const [modal, setModal] = useState<AccountItem | null>(null);
    const { session, sataEmailOptedIn, subExists, subActive } = useSession();

    const [sataEmailOptedInState, setSataEmailOptedInState] = useState(sataEmailOptedIn);

    const { push } = useRouter();

    const isFreePlan = !subExists || !subActive;

    const list: Item[] = useMemo(
        () => [
            {
                id: AccountItem.Email,
                Icon: User,
                title: session?.user?.name || defaultName,
                subtitle: session?.user?.email || ''
            },
            {
                id: AccountItem.Password,
                Icon: ShieldCheck,
                title: 'Password',
                subtitle: 'Set a unique password to protect your personal account'
            },
            {
                id: AccountItem.ReferralLink,
                Icon: Stars,
                title: 'Referral link',
                subtitle: 'Get a bonus for each referred friend',
                description: ''
            },
            {
                id: AccountItem.EmailTrendsAlert,
                Icon: BellIcon,
                title: 'Email trends alerts',
                subtitle: 'These alerts will help you spot trading opportunities (shortly after market close)'
            }
        ],
        [session?.user?.name, session?.user?.email]
    );

    const setCustomMessage = useCallback((message: string, status: 'normal' | 'error' = 'normal') => {
        setMessage({ message, status });
    }, []);

    const handleModal = useCallback((value: AccountItem) => {
        setModal(value);
    }, []);

    const handleClose = useCallback((item?: string) => {
        if (typeof item === 'string') {
            setCustomMessage(`${item} closed`);
        }

        setModal(null);
    }, []);

    const handleSataOptedInChange = useCallback((value: TrendAiEmailSetting) => {
        updateSataEmailOptIn({ optIn: value });
        setSataEmailOptedInState(() => {
            setCustomMessage(
                value !== 'disable'
                    ? `Email alerts (version: ${
                          TRENDS_AI_VERSIONS_CONFIG.find((item) => item.value === value)?.label ?? value
                      }) have been turned on`
                    : 'Email alerts have been turned off'
            );
            return value;
        });
    }, []);

    const handleSubmit = useCallback(() => {
        setModal(null);
    }, [modal]);

    const currentSataEmailsSelectorConfig = useMemo(
        () => sataEmailSelectorOptions.find((item) => item.value === sataEmailOptedInState),
        [sataEmailSelectorOptions, sataEmailOptedInState]
    );

    useEffect(() => {
        const checkReferralModal = () => {
            if (localStorage.getItem('referralModal') === 'true') {
                handleModal(AccountItem.ReferralLink);
                localStorage.removeItem('referralModal');
            }
        };

        checkReferralModal();

        window.addEventListener('referralModalEvent', checkReferralModal);

        return () => {
            window.removeEventListener('referralModalEvent', checkReferralModal);
        };
    }, []);

    useEffect(() => {
        if (message.message) {
            toast({
                title: message.status === 'error' ? 'Error' : 'Success',
                description: message.message,
                duration: 5000
            });
        }
    }, [message]);

    return (
        <>
            {list.map(({ Icon, title, subtitle, id, description }) => {
                const isSwitch = id === AccountItem.EmailTrendsAlert;

                return (
                    <a
                        key={id}
                        href={id === AccountItem.ShareFeedback ? 'mailto:help@tradevision.io' : undefined}
                        className="text-palette-white"
                    >
                        <div className="flex">
                            <div
                                className={cn(
                                    'flex items-center gap-4 px-4 py-5 border-b border-palette-gray-800 w-full',
                                    !isSwitch && 'cursor-pointer'
                                )}
                                key={id}
                                onClick={() => !isSwitch && handleModal(id)}
                            >
                                <div className="bg-palette-gray-800 rounded-full p-2">
                                    <Icon className="w-6 h-6 text-palette-gray-500" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-1">
                                        <p className="text-base font-medium">{title}</p>

                                        {title === defaultName && (
                                            <p className="text-xs text-palette-red-400 bg-palette-red-900 px-2 py-0.5 font-medium rounded-full">
                                                Add your name
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-sm text-palette-gray-500">
                                        {subtitle} {description && <span>{description}</span>}
                                    </p>
                                </div>
                                <div className="ml-auto">
                                    {id !== AccountItem.EmailTrendsAlert && (
                                        <ChevronRight className="w-4 h-4 text-palette-gray-500" />
                                    )}
                                </div>
                            </div>
                            {id === AccountItem.EmailTrendsAlert && (
                                <div className="px-4 py-5 border-b border-palette-gray-800">
                                    {!isFreePlan ? (
                                        <TWSelect value={sataEmailOptedInState} onValueChange={handleSataOptedInChange}>
                                            <TWSelectTrigger className="group flex gap-2 items-center justify-center cursor-pointer hover-transition py-2 px-2.5 relative rounded-lg bg-gray-900  hover:opacity-80 data-[state=open]:[&>svg.chevron]:rotate-180">
                                                <p className="text-xs font-semibold whitespace-nowrap">
                                                    {currentSataEmailsSelectorConfig?.label ?? sataEmailOptedInState}
                                                </p>
                                                <ChevronDown size={16} className="chevron stroke-gray-500" />
                                            </TWSelectTrigger>
                                            <TWSelectContent className="bg-gray-900 max-w-70">
                                                {sataEmailSelectorOptions.map((option) => (
                                                    <TWSelectItem
                                                        key={option.value}
                                                        value={option.label}
                                                        className="hover-transition cursor-pointer hover:opacity-80"
                                                    >
                                                        <div className="v-flex items-start gap-0.5 max-w-[80%]">
                                                            <TWSelectItemText>{option.label}</TWSelectItemText>
                                                            <p className="text-xs text-gray-400">
                                                                {option.description}
                                                            </p>
                                                        </div>
                                                    </TWSelectItem>
                                                ))}
                                            </TWSelectContent>
                                        </TWSelect>
                                    ) : (
                                        <TWButton
                                            variant="primaryNew"
                                            onClick={() => push(ClientRoutes.UPGRADE)}
                                            size={'sm'}
                                        >
                                            Try Premium
                                        </TWButton>
                                    )}
                                </div>
                            )}
                        </div>
                    </a>
                );
            })}

            {modal === AccountItem.Email && (
                <ProfileModal
                    onClose={handleClose}
                    onSubmit={handleSubmit}
                    email={session?.user?.email || ''}
                    onDelete={() => handleModal(AccountItem.DeleteWarning)}
                    setMessage={setCustomMessage}
                />
            )}
            {modal === AccountItem.DeleteWarning && <DeleteModal onSubmit={handleSubmit} onClose={handleClose} />}
            {modal === AccountItem.DeleteWarning && <DeleteModal onSubmit={handleSubmit} onClose={handleClose} />}
            {modal === AccountItem.Password && (
                <PasswordModal
                    onClose={handleClose}
                    setMessage={setCustomMessage}
                    onSubmit={handleSubmit}
                    email={session?.user?.email || ''}
                />
            )}
            {modal === AccountItem.ReferralLink && (
                <ReferralLinkModal
                    onClose={handleClose}
                    onCopy={() => setCustomMessage('Referral link has been copied')}
                />
            )}

            <Toaster />
        </>
    );
};
