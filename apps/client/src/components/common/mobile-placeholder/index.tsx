import Image from 'next/image';
import Link from 'next/link';

import LoggedInAs from '@optionswatch/client/components/common/logged-in-as';
import { MobileCancelButton } from '../../pages/account-draft/mobile-cancel';

import { ReactComponent as Logo } from '../../../../public/logo.svg';

export default function MobilePlaceholder() {
    return (
        <div className="w-screen h-screen fixed top-0 left-0 bg-gray-950">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/" className="flex text-white font-bold text-sm">
                    <Logo />
                </Link>
                <LoggedInAs />
            </div>

            <div className="v-flex justify-center items-center gap-6 mt-[255px]">
                <Image width={172} height={172} src="/images/use-desktop.svg" alt="Desktop usage prompt" />
                <div className="text-center p-4 v-flex gap-3">
                    <span className="text-[20px] font-semibold">Please use a desktop</span>
                    <span className="text-sm text-gray-500">
                        To give you the best mobile experience possible, we are building a brand new mobile app. Please
                        login on a tablet or desktop for now.
                    </span>
                </div>
                <Link href="/screener" className="underline font-semibold text-sm text-branding-blue">
                    Go to Screener
                </Link>
                <MobileCancelButton />
            </div>
        </div>
    );
}
