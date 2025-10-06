import { useState } from 'react';

import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { ClientRoutes, ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { CircleAlert, LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/router';
import { TWButton } from '../../../../../ui';

interface StepConfirmProps {
    onSubmit: () => void;
    onCancel: (val?: string) => void;
    reason: string;
}

const warningList = [
    { id: 1, label: 'Deleting your account is irreversible.' },
    { id: 2, label: 'All your personal data will be deleted.' },
    { id: 3, label: 'You’ll no longer have access to TradeVision services.' }
];

export const StepConfirm = ({ onSubmit, onCancel, reason }: StepConfirmProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const { authSessionToken, userId, isFbSession } = useSession();
    const { signOutUser } = useAuth();
    const router = useRouter();

    const handleSubmit = async () => {
        try {
            if (userId) {
                setIsLoading(true);
                const { data } = await callApi<{ success: boolean }>({
                    url: getEndpointUrl({ endpoint: ServerEndpoint.DELETE_USER, params: [userId] }),
                    method: 'DELETE',
                    bearerToken: authSessionToken,
                    requireAuth: true
                });
                if (data?.success) {
                    if (isFbSession) {
                        await signOutUser();
                        router.push(ClientRoutes.BASE_URL);
                    }
                }
            }
        } catch (e) {
            console.warn('errror');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <h2 className="text-2xl font-bold">Are you sure?</h2>

            <p className="text-sm text-gray-500 mt-2">Are you sure that you want to proceed?</p>

            <div className="flex flex-col gap-2 mt-4">
                {warningList.map((warning) => (
                    <div key={warning.id} className="flex items-center gap-2 p-3 bg-palette-gray-800 rounded-md">
                        <CircleAlert className="w-5 h-5 text-palette-red-400" />
                        <p className="text-sm text-gray-500">{warning.label}</p>
                    </div>
                ))}
            </div>
            <div className="flex gap-2 mt-4">
                <TWButton variant="primaryNew" onClick={handleSubmit} disabled={isLoading}>
                    {isLoading ? <LoaderCircle className="w-4 h-4 animate-spin" /> : 'Yes, delete'}
                </TWButton>
                <TWButton variant="ghost" onClick={() => onCancel()} disabled={isLoading}>
                    Cancel
                </TWButton>
            </div>
        </>
    );
};
