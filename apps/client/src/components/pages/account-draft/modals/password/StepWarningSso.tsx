import { TWButton } from '../../../../../ui';

export interface StepDeleteProps {
    readonly onSubmit: () => void;
    readonly onCancel: () => void;
}

export const StepWarningSso = ({ onSubmit, onCancel }: StepDeleteProps) => {
    return (
        <>
            <h2 className="text-2xl font-bold text-left">Change password</h2>

            <p className="text-sm text-palette-gray-500 text-left mt-2">
                We have noticed that you don’t currently have a password set. For your security, we’ll be sending you an
                email explaining how to create one. Set it by clicking on the link in the email.
            </p>

            <div className="flex gap-2 mt-4">
                <TWButton variant="primaryNew" onClick={onSubmit}>
                    Send link
                </TWButton>
                <TWButton variant="secondaryNew" onClick={onCancel}>
                    Cancel
                </TWButton>
            </div>
        </>
    );
};
