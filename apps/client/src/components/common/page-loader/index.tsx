import { Spinner } from '@optionswatch/client/ui';
import Link from 'next/link';
import { ReactComponent as Logo } from '../../../../public/logo.svg';

export default function PageLoader() {
    return (
        <div className="bg-gray-950 fixed top-0 left-0 w-full h-full v-flex">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/">
                    <Logo />
                </Link>
            </div>

            <Spinner className="m-auto" />

            <span className="text-center text-xs p-4 text-gray-500">© 2025 AceTrader, Inc.</span>
        </div>
    );
}
