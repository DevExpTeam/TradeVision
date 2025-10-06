import NewPassword from '../../new-password';

interface StepNewPasswordProps {
    onSubmit: () => void;
    onError: () => void;
    email: string;
    code: string;
}

export const StepNewPassword = ({ onSubmit, onError, email, code }: StepNewPasswordProps) => {
    return (
        <div>
            <h2 className="text-2xl font-bold text-left">Set a new password</h2>
            <p className="text-sm text-palette-gray-500 text-left mt-2">Please enter a new password for your account</p>
            <NewPassword email={email} code={code} onSuccess={onSubmit} onError={onError} />
        </div>
    );
};
