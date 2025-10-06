// import CodeForm from '../../code-form';
import { memo } from 'react';

interface StepCodeProps {
    email: string;
    onSubmit: (val?: string) => void;
    onCancel: () => void;
    onResend: () => void;
    isLoading: boolean;
}

export const StepCode: React.FC<StepCodeProps> = memo(({ onSubmit, onCancel, onResend, email, isLoading }) => {
    return (
        <>
            <h2 className="text-2xl font-bold text-left">Enter verification code</h2>

            <p className="text-sm text-palette-gray-500 text-left mt-2">
                Please check <b>{email}</b> for a verification code.
            </p>
            {/* <CodeForm
                onSuccess={onSubmit}
                email={email}
                onResend={onResend}
                onCancel={onCancel}
                isLoading={isLoading}
            /> */}
        </>
    );
});

StepCode.displayName = 'StepCode';
