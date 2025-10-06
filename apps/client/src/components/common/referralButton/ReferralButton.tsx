import { ClientRoutes } from '@optionswatch/common';
import { Speech } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { TWButton } from '../../../ui';

export const ReferralButton = () => {
    const router = useRouter();
    const pathname = usePathname();

    const onReferButtonClicked = () => {
        if (!pathname.includes(ClientRoutes.ACCOUNT)) {
            router.push(ClientRoutes.ACCOUNT);
        }
        localStorage.setItem('referralModal', 'true');
        window.dispatchEvent(new Event('referralModalEvent'));
    };

    const button = (
        <TWButton
            className="font-rethink-sans py-1.5 px-4 text-sm font-semibold"
            variant="primaryNew"
            onClick={onReferButtonClicked}
        >
            <Speech className="w-4 h-4 stroke-2" />
            Refer a Friend
        </TWButton>
    );

    if (!pathname.includes(ClientRoutes.ACCOUNT)) {
        return (
            <Link href={ClientRoutes.ACCOUNT} passHref>
                {button}
            </Link>
        );
    }

    return button;
};

export default ReferralButton;
