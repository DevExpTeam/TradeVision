import { useCallback, useState } from 'react';

import { AccountItem } from '@optionswatch/client/components/pages/account-draft/constants';
import ProfileForm from '@optionswatch/client/components/pages/account-draft/modals/profile/ProfileForm';

// import { StepChange } from '@optionswatch/client/components/pages/account-draft/modals/profile/StepChange';
// import { StepCode } from '@optionswatch/client/components/pages/account-draft/modals/profile/StepCode';
import { StepNewEmail } from '@optionswatch/client/components/pages/account-draft/modals/profile/StepNewEmail';
import { useAuthContext } from '@optionswatch/client/context/AuthProvider';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { TWModal, TWModalContent } from '../../../../../ui';

interface ResetResponse {
    success: boolean;
    message?: string;
}

interface AccountModalProfileProps {
    onClose: (val?: string) => void;
    onDelete: () => void;
    onSubmit: () => void;
    email: string;
    setMessage: (message: string, type?: 'normal' | 'error') => void;
}

export const ProfileModal = ({ onDelete, onClose, onSubmit, setMessage, email }: AccountModalProfileProps) => {
    const [step, setStep] = useState(AccountItem.Email);
    const [code, setCode] = useState('');
    const [isLoading, setLoading] = useState(false);
    const { authSessionToken, userId, isFbSession } = useSession();
    const { getToken } = useAuthContext();

    const onSubmitFn = useCallback(
        async (value?: string) => {
            try {
                setLoading(true);
                if (step === AccountItem.Email) {
                    setMessage('Your Data has been successfully updated');
                    onSubmit();
                    const timer = setTimeout(async () => {
                        try {
                            if (isFbSession) {
                                await getToken();
                            }
                        } catch (error) {
                            setMessage('Something went wrong, please try again later', 'error');
                        }
                    }, 1000);

                    return () => clearTimeout(timer);
                } else if (step === AccountItem.EmailChange) {
                    await callApi<ResetResponse>({
                        url: getEndpointUrl({ endpoint: ServerEndpoint.SEND_RESET_EMAIL_VERFICATION_CODE }),
                        body: { userId },
                        method: 'POST',
                        bearerToken: authSessionToken,
                        requireAuth: true
                    });
                    setStep(AccountItem.EmailCode);
                } else if (step === AccountItem.EmailCode && value) {
                    const { data } = await callApi<ResetResponse>({
                        url: getEndpointUrl({ endpoint: ServerEndpoint.VERIFY_RESET_EMAIL_VERFICATION_CODE }),
                        method: 'PATCH',
                        body: { code: value },
                        bearerToken: authSessionToken,
                        requireAuth: true
                    });

                    if (data?.success) {
                        setCode(value);
                        setStep(AccountItem.EmailSetNew);
                    } else {
                        setMessage('The verification code is wrong or has expired', 'error');
                    }
                } else if (step === AccountItem.EmailSetNew) {
                    setMessage('Your Data has been successfully updated');
                    onSubmit();
                }
            } catch (error) {
                setMessage('Something went wrong, please try again later', 'error');
            } finally {
                setLoading(false);
            }
        },
        [step, code, onSubmit]
    );

    const onErrorFn = (message: string) => {
        setMessage(message, 'error');
    };

    const onResendFn = async () => {
        setLoading(true);
        try {
            await callApi<ResetResponse>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.SEND_RESET_EMAIL_VERFICATION_CODE }),
                method: 'POST',
                bearerToken: authSessionToken,
                requireAuth: true
            });
            setMessage('Verification code has been successfully sent');
        } catch (err) {
            setMessage('Something went wrong, please try again later', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <TWModal open onOpenChange={() => onClose()}>
            <TWModalContent className="w-full max-w-[550px] p-5">
                {step === AccountItem.Email && (
                    <ProfileForm
                        isLoading={isLoading}
                        onDelete={onDelete}
                        onSuccess={onSubmitFn}
                        onChangeEmail={() => setStep(AccountItem.EmailSetNew)}
                    />
                )}

                {/* NOTE: looks like this is not used anymore */}
                {/* {step === AccountItem.EmailChange && (
                    <StepChange isLoading={isLoading} email={email} onSubmit={onSubmitFn} onCancel={onClose} />
                )}
                {step === AccountItem.EmailCode && (
                    <StepCode
                        isLoading={isLoading}
                        email={email}
                        onCancel={onClose}
                        onResend={onResendFn}
                        onSubmit={onSubmitFn}
                    />
                )} */}
                {step === AccountItem.EmailSetNew && (
                    <StepNewEmail code={code} onSubmit={onSubmitFn} onCancel={onClose} onErrorFn={onErrorFn} />
                )}
            </TWModalContent>
        </TWModal>
    );
};
