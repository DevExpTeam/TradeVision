import { memo } from 'react';
import { TWButton } from '../../../../../ui';

interface StepDeleteProps {
    onSubmit: () => void;
    onCancel: () => void;
    email: string;
    isLoading: boolean;
}

export const StepWarning: React.FC<StepDeleteProps> = memo(({ onSubmit, onCancel, email, isLoading }) => {
    return (
        <>
            <h2 className="text-2xl font-bold text-left">Confirm changing password</h2>

            <p className="text-sm text-palette-gray-500 text-left mt-2">
                This action is irreversible. Your current password will be replace by a new one. Click “Confirm” and
                verification code will be sent to <span>{email}</span> for verification.
            </p>

            <div className="flex gap-2 mt-4">
                <TWButton variant="primaryNew" disabled={isLoading} onClick={onSubmit}>
                    Confirm
                </TWButton>
                <TWButton variant="secondaryNew" onClick={onCancel}>
                    Cancel
                </TWButton>
            </div>
        </>
    );
});

StepWarning.displayName = 'StepWarning';
