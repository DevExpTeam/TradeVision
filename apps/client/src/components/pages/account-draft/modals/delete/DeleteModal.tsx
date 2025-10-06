import { useCallback, useEffect, useState } from 'react';

import { AccountItem } from '@optionswatch/client/components/pages/account-draft/constants';
import { StepWarning } from '@optionswatch/client/components/pages/account-draft/modals/delete/StepWarning';
import { StepSurvey } from '@optionswatch/client/components/pages/account-draft/modals/delete/StepSurvey';
import { StepConfirm } from '@optionswatch/client/components/pages/account-draft/modals/delete/StepConfirm';

import { SubscriptionStatus } from '@optionswatch/common';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { TWModal } from '../../../../../ui';
import { TWModalContent } from '../../../../../ui';

interface DeleteSurveyModalProps {
    onClose: () => void;
    onSubmit: () => void;
}

export const DeleteModal = ({ onClose, onSubmit }: DeleteSurveyModalProps) => {
    const [activeStep, setActiveStep] = useState('');
    const [reason, setReason] = useState('');
    const { subStatus, subActive } = useSession();

    useEffect(() => {
        if (subActive && (subStatus == SubscriptionStatus.ACTIVE || subStatus == SubscriptionStatus.TRIALING)) {
            setActiveStep(AccountItem.DeleteWarning);
        } else {
            setActiveStep(AccountItem.DeleteSurvey);
        }
    }, []);

    const handleStep = useCallback((step: AccountItem) => {
        setActiveStep(step);
    }, []);

    const onSubmitSurvey = (reason: string) => {
        setReason(reason);
        handleStep(AccountItem.DeleteConfirmation);
    };

    return (
        <TWModal open onOpenChange={() => onClose()}>
            <TWModalContent className="w-full max-w-[550px] p-5">
                <div>
                    {activeStep === AccountItem.DeleteWarning && (
                        <StepWarning onSubmit={() => handleStep(AccountItem.DeleteSurvey)} onCancel={onClose} />
                    )}
                    {activeStep === AccountItem.DeleteSurvey && (
                        <StepSurvey onSubmit={onSubmitSurvey} onCancel={onClose} />
                    )}
                    {activeStep === AccountItem.DeleteConfirmation && (
                        <StepConfirm reason={reason} onSubmit={onSubmit} onCancel={onClose} />
                    )}
                </div>
            </TWModalContent>
        </TWModal>
    );
};
