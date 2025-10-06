import Link from 'next/link';
import { useCallback, useState } from 'react';

import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { ClientRoutes, MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';
import { useRouter } from 'next/router';
import { AccountList } from './account-list/AccountList';
import { AccountPlan } from './account-plan';
import { LogoutWarning } from './modals/logout/LogoutWarning';

import ReferralButton from '@optionswatch/client/components/common/referralButton/ReferralButton';
import { TWButton } from '../../../ui';

export default function AccountPage() {
    const [modal, setModal] = useState<boolean>(false);
    const { isFbSession } = useSession();
    const { signOutUser } = useAuth();
    const isMobilePhone = useIsMobilePhone(MOBILE_PHONE_ADAPTIVE_WIDTH);

    const router = useRouter();

    const handleOpen = useCallback(() => {
        setModal(true);
    }, []);

    const handleClose = useCallback(() => {
        setModal(false);
    }, []);
    return (
        <div>
            <div className="flex justify-between items-center w-full mb-4">
                <div className="flex flex-col gap-1">
                    <h6 className="text-2xl font-semibold">Account</h6>
                    <p className="text-sm text-palette-gray-500">
                        Manage your profile, preferences, subscription, and account settings.
                    </p>
                </div>

                {!isMobilePhone && <ReferralButton />}
            </div>
            <div className="grid grid-cols-12 gap-2 h-[calc(100vh-104px)] overflow-auto w-full">
                <div className="col-span-12 md:col-span-7 h-full rounded-2xl bg-gray-900 flex flex-col">
                    <div className="flex-1 overflow-auto">
                        <AccountList />
                    </div>

                    <div className="sticky bottom-0 bg-palette-gray-900 p-4 flex justify-between items-center gap-4 border-t border-palette-gray-800">
                        <TWButton variant="secondaryNew" onClick={handleOpen}>
                            Logout
                        </TWButton>
                        <div className="flex gap-4 text-sm text-palette-gray-500">
                            <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                                Terms of Service
                            </Link>
                            <Link target="_blank" href={ClientRoutes.PRIVACY_POLICY}>
                                Privacy Policy
                            </Link>
                            <Link
                                href="#"
                                className="termly-display-preferences"
                                onClick={() => window.displayPreferenceModal?.()}
                            >
                                Consent Preferences
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="col-span-12 md:col-span-5 bg-gray-900 rounded-2xl">
                    <AccountPlan />
                </div>
            </div>
            {modal && (
                <LogoutWarning
                    onSubmit={async () => {
                        if (isFbSession) {
                            await signOutUser();
                            router.push(ClientRoutes.BASE_URL);
                        }
                    }}
                    onCancel={handleClose}
                />
            )}
        </div>
    );
}
