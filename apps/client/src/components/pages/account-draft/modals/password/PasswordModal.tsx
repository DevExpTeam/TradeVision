import { useCallback, useState } from 'react';

import { AccountItem } from '@optionswatch/client/components/pages/account-draft/constants';

import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { TWModal, TWModalContent } from '../../../../../ui';
import { StepNewPassword } from './StepNewPassword';

interface ResetResponse {
    success: boolean;
    message?: string;
}

interface PasswordSurveyModalProps {
    onClose: () => void;
    onSubmit: () => void;
    email: string;
    setMessage: (message: string, type?: 'normal' | 'error') => void;
}

export const PasswordModal = ({ onClose, onSubmit, setMessage, email }: PasswordSurveyModalProps) => {
    const { authSessionToken } = useSession();
    const [code, setCode] = useState('');
    const [activeStep, setActiveStep] = useState(AccountItem.PasswordNew);
    const [isLoading, setIsLoading] = useState(false);

    const handleStep = useCallback((step: AccountItem) => {
        setActiveStep(step);
    }, []);

    const validateButton = useCallback(async (code: string) => {
        try {
            setIsLoading(true);
            const { data } = await callApi<ResetResponse>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.VERIFY_FIND_PASSWORD_VERIFICATION_CODE }),
                method: 'POST',
                body: { code, email: email },
                bearerToken: authSessionToken,
                requireAuth: true
            });
            if (data?.success) {
                setCode(code);
                handleStep(AccountItem.PasswordNew);
            } else {
                setMessage('Wrong code, please try again', 'error');
            }
        } catch (err) {
            setMessage('Something Went Wrong, please try again', 'error');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const onSubmitResetPassword = useCallback(async () => {
        try {
            setIsLoading(true);
            const { data } = await callApi<{ success: boolean; message: string }>({
                url: getEndpointUrl({
                    endpoint: ServerEndpoint.SEND_FIND_PASSWORD_VERIFICATION_CODE
                }),
                method: 'POST',
                body: { email },
                requireAuth: false
            });

            if (data?.success) {
                setMessage('Verification code has been successfully sent', 'normal');
            }

            if (data?.success && activeStep === AccountItem.Password) {
                handleStep(AccountItem.PasswordCode);
            }
        } catch (err) {
            setMessage('Something Went Wrong, please try again', 'error');
        } finally {
            setIsLoading(false);
        }
    }, []);

    return (
        <TWModal open onOpenChange={() => onClose()}>
            <TWModalContent className="w-full max-w-[550px] p-5">
                {/* TODO: remove unused components */}
                {/*{activeStep === AccountItem.SsoPassword && (
                    <StepWarningSso
                        onSubmit={() => handleStep(AccountItem.PasswordCode)}
                        onCancel={onClose}
                    />
                )}*/}

                {/* NOTE: looks like this is not used anymore */}
                {/* {activeStep === AccountItem.Password && (
                        <StepWarning
                            email={email}
                            onSubmit={onSubmitResetPassword}
                            onCancel={onClose}
                            isLoading={isLoading}
                        />
                    )}
                    {activeStep === AccountItem.PasswordCode && (
                        <StepCode
                            email={email}
                            onResend={onSubmitResetPassword}
                            onSubmit={validateButton}
                            isLoading={isLoading}
                            onCancel={onClose}
                        />
                    )} */}
                {activeStep === AccountItem.PasswordNew && (
                    <StepNewPassword
                        email={email}
                        code={code}
                        onSubmit={onSubmit}
                        onError={() => setMessage('Something Went Wrong, please try again', 'error')}
                    />
                )}
            </TWModalContent>
        </TWModal>
    );
};
