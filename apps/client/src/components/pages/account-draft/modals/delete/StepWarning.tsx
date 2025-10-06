import { useStripeSubscription } from '@optionswatch/client/hooks/usePricing';
import { TWButton } from '../../../../../ui/button';

interface StepDeleteProps {
    readonly onSubmit: () => void;
    readonly onCancel: () => void;
}

export const StepWarning = ({ onSubmit, onCancel }: StepDeleteProps) => {
    const { navigateToCustomerPortal } = useStripeSubscription();

    return (
        <>
            <h2 className="text-2xl font-bold text-left">Delete account</h2>

            <p className="text-sm text-palette-gray-500 text-left mt-2">
                To delete your account, you first need to cancel your subscription.
            </p>

            <div className="flex gap-2 mt-4">
                <TWButton onClick={navigateToCustomerPortal} variant="primaryNew">
                    Manage subscription
                </TWButton>
                <TWButton variant="secondaryNew" onClick={() => onCancel()} className="text-sm">
                    Cancel
                </TWButton>
            </div>
        </>
    );
};
