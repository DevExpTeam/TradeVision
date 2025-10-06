import { Dispatch, FC, ReactNode, SetStateAction, useMemo, useState } from 'react';

import { cancelSubscriptionMAtom } from '@optionswatch/client/atom/account';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useAtom } from 'jotai';
import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/router';
import { TWButton, TWModal, TWModalContent } from '../../../../../ui';
import { SubCancelModalStep } from '../../types';

interface IProps {
    onClose: () => void;
    step: SubCancelModalStep;
    setStep: Dispatch<SetStateAction<SubCancelModalStep | null>>;
}

export const SubCancelConfirmModal: FC<IProps> = ({ onClose, step, setStep }) => {
    const [{ mutate: cancelSubscriptions, status }] = useAtom(cancelSubscriptionMAtom);
    const { customerId, sub, session } = useSession();

    const router = useRouter();

    const isPending = useMemo(() => status === 'pending', [status]);
    const [discountSelected, setDiscountSelected] = useState(false);

    const stepContentConfig: {
        [Key in SubCancelModalStep]: { title: string; description: string; actionButtons: ReactNode };
    } = useMemo(
        () => ({
            confirm: {
                title: 'Are you sure?',
                description: 'Your subscription will be canceled and could be restored later.',
                actionButtons: (
                    <div className="flex gap-2 mt-4">
                        <TWButton
                            variant="primaryNew"
                            onClick={() => {
                                if (!session?.user?.free_month_granted) {
                                    setStep('discount');
                                } else {
                                    if (customerId) {
                                        cancelSubscriptions({
                                            customerId,
                                            onSuccess: () => {
                                                router.reload();
                                            },
                                            oneMonthFree: false
                                        });
                                    }
                                }
                            }}
                        >
                            {isPending ? (
                                <LoaderCircle className="w-5 h-5 animate-spin" />
                            ) : (
                                'Yes, cancel my subscription'
                            )}
                        </TWButton>
                        <TWButton variant="secondaryNew" onClick={onClose}>
                            Close
                        </TWButton>
                    </div>
                )
            },
            discount: {
                title: 'Before you go',
                description: `We'd hate to see you leave! Would you consider staying with us at a special discount?`,
                actionButtons: customerId && sub && (
                    <div className="flex gap-2 mt-4">
                        <TWButton
                            variant="primaryNew"
                            onClick={() => {
                                if (!session?.user?.free_month_granted) {
                                    setDiscountSelected(true);
                                    cancelSubscriptions({
                                        customerId,
                                        onSuccess: () => {
                                            router.reload();
                                        },
                                        oneMonthFree: true
                                    });
                                }
                            }}
                            disabled={isPending}
                        >
                            {isPending && discountSelected ? (
                                <LoaderCircle className="w-5 h-5 animate-spin" />
                            ) : (
                                'Get 1 month free trial'
                            )}
                        </TWButton>
                        <TWButton
                            variant="secondaryNew"
                            onClick={() =>
                                cancelSubscriptions({
                                    customerId,
                                    onSuccess: () => {
                                        router.reload();
                                    },
                                    oneMonthFree: false
                                })
                            }
                            disabled={isPending}
                            className="text-palette-red-400"
                        >
                            {isPending && !discountSelected ? (
                                <LoaderCircle className="w-5 h-5 animate-spin" />
                            ) : (
                                'Cancel the subscription'
                            )}
                        </TWButton>
                    </div>
                )
            }
        }),
        [isPending, router, sub, discountSelected]
    );

    return (
        <TWModal open onOpenChange={() => onClose()}>
            <TWModalContent className="w-full max-w-[550px] p-5">
                <div>
                    <h2 className="text-2xl font-bold text-left">{stepContentConfig[step].title}</h2>
                    <p className="text-sm text-palette-gray-500 text-left mt-2">
                        {stepContentConfig[step].description}
                    </p>
                    {stepContentConfig[step].actionButtons}
                </div>
            </TWModalContent>
        </TWModal>
    );
};
