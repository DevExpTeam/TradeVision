import React, { memo } from 'react';
import { TWButton } from '../../../../../ui';

interface StepChangeProps {
    isLoading: boolean;
    email: string;
    onSubmit: () => void;
    onCancel: () => void;
}

export const StepChange: React.FC<StepChangeProps> = memo(({ email, onCancel, onSubmit, isLoading }) => {
    return (
        <>
            <h2 className="text-2xl font-bold text-left">Confirm changing email</h2>

            <p className="text-sm text-palette-gray-500 text-left mt-2">
                This action is irreversible. Your current account email will be replace by an email address you provide.
                Click “Confirm” and verification code will be sent to <b>{email}</b> for verification.
            </p>

            <div className="flex gap-2 mt-4">
                <TWButton disabled={isLoading} variant="primaryNew" onClick={onSubmit}>
                    Confirm
                </TWButton>
                <TWButton disabled={isLoading} variant="secondaryNew" onClick={onCancel}>
                    Cancel
                </TWButton>
            </div>
        </>
    );
});

StepChange.displayName = 'StepChange';
