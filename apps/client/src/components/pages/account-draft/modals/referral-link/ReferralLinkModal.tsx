import useReferral from '@optionswatch/client/hooks/useReferral';
import { TWButton, TWModal, TWModalContent } from '../../../../../ui';

interface ReferralLinkModalProps {
    readonly onClose: (val?: string) => void;
    readonly onCopy: () => void;
}

export const ReferralLinkModal = ({ onClose, onCopy }: ReferralLinkModalProps) => {
    const { referralInfo, createGetAffiliate, referralLoading, error } = useReferral();

    const onHandleCopy = () => {
        if (referralInfo.userReferralLink) {
            navigator.clipboard
                .writeText(referralInfo.userReferralLink)
                .then(() => {
                    onCopy();
                })
                .catch((err) => {
                    console.error('Failed to copy link: ', err);
                });
        }
    };

    const onGenerateLink = async () => {
        await createGetAffiliate();
    };

    return (
        <TWModal open onOpenChange={() => onClose()}>
            <TWModalContent className="w-full max-w-[550px] p-0 overflow-hidden">
                <div>
                    <div className="bg-[url('/images/mesh-gradient.png')] bg-cover bg-center p-4">
                        <p className="text-left text-2xl font-bold">
                            Get $18
                            <br />
                            for each referral!
                        </p>

                        <p className="text-left text-xs mt-2">
                            Earn $18 for every user who subscribes after the 7-day free trial. The referral must
                            complete a Premium subscription. Payouts are sent to your PayPal 14 days after the referred
                            user subscribes.
                        </p>

                        <div className="flex items-center justify-between p-2 bg-palette-white/10 rounded-md mt-2">
                            <span className="text-left text-xs overflow-hidden text-ellipsis flex-grow">
                                {referralInfo.userReferralLink}
                            </span>
                            <div>
                                {referralInfo.userReferralLink ? (
                                    <TWButton onClick={onHandleCopy} variant="ghost" size="xs">
                                        Copy Link
                                    </TWButton>
                                ) : (
                                    <TWButton onClick={onGenerateLink} variant="ghost" size="xs">
                                        {referralLoading ? 'Loading...' : 'Click here to Generate a Link'}
                                    </TWButton>
                                )}
                            </div>
                        </div>
                        {!!error && <p className="text-left text-xs mt-2 text-orange-400">{error.createGetReferral}</p>}
                    </div>

                    <div className="p-4">
                        <div className="flex items-center justify-around">
                            <div className="flex flex-col items-center justify-center w-1/3">
                                <p className="text-3xl font-semibold">{referralInfo.visitors}</p>
                                <p className="text-xs text-palette-gray-500">Visitors</p>
                            </div>
                            <div className="flex flex-col items-center justify-center w-1/3">
                                <p className="text-3xl font-semibold">{referralInfo.leads}</p>
                                <p className="text-xs text-palette-gray-500">Leads</p>
                            </div>
                            <div className="flex flex-col items-center justify-center w-1/3">
                                <p className="text-3xl font-semibold">{referralInfo.conversions}</p>
                                <p className="text-xs text-palette-gray-500">Conversion</p>
                            </div>
                        </div>
                        <div className="flex items-center justify-around mt-4">
                            <div className="flex flex-col items-center justify-center w-1/3">
                                <p className="text-3xl font-semibold">${referralInfo.pending}</p>
                                <p className="text-xs text-palette-gray-500">Pending</p>
                            </div>
                            <div className="flex flex-col items-center justify-center w-1/3">
                                <p className="text-3xl font-semibold">${referralInfo.paid}</p>
                                <p className="text-xs text-palette-gray-500">Paid</p>
                            </div>
                            <div className="flex flex-col items-center justify-center w-1/3">
                                <p className="text-3xl font-semibold">${referralInfo.total}</p>
                                <p className="text-xs text-palette-gray-500">Total</p>
                            </div>
                        </div>
                    </div>
                </div>
            </TWModalContent>
        </TWModal>
    );
};
