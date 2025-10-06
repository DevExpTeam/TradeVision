import { TWButton, TWModal, TWModalContent } from '../../../../../ui';

interface LogoutWarningProps {
    onSubmit: () => void;
    onCancel: () => void;
}

export const LogoutWarning = ({ onSubmit, onCancel }: LogoutWarningProps) => {
    return (
        <TWModal open onOpenChange={() => onCancel()}>
            <TWModalContent className="w-full max-w-[550px] p-5">
                <div>
                    <h2 className="text-2xl font-bold">Are you sure?</h2>

                    <p className="text-sm text-palette-gray-500 mt-2">
                        Are you sure you want to log out? There&apos;s still so much content to explore!
                    </p>

                    <div className="flex gap-2 mt-4">
                        <TWButton variant="primaryNew" onClick={onSubmit}>
                            Yes, logout
                        </TWButton>
                        <TWButton variant="secondaryNew" onClick={() => onCancel()}>
                            Cancel
                        </TWButton>
                    </div>
                </div>
            </TWModalContent>
        </TWModal>
    );
};
