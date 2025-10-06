import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { ClientRoutes } from '@optionswatch/common';
import { ChevronDown, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useRef } from 'react';
import { useIsMobilePhone } from '../../../hooks/common';
import { TWButton, TWPopover, TWPopoverContent, TWPopoverTrigger } from '../../../ui';

function LoggedInAs() {
    const { session, isFbSession } = useSession();
    const { signOutUser } = useAuth();
    const router = useRouter();

    const buttonRef = useRef(null);

    const isMobile = useIsMobilePhone();

    if (router.pathname === ClientRoutes.SIGN_IN) {
        return (
            <div className="flex gap-2">
                {!isMobile && <span className="text-palette-gray-500 text-sm">Don&apos;t have an account?</span>}
                <Link href={ClientRoutes.SIGN_UP} className="font-semibold text-sm">
                    Sign up
                </Link>
            </div>
        );
    }
    if (router.pathname === ClientRoutes.SIGN_UP) {
        return (
            <div className="flex gap-2">
                {!isMobile && <span className="text-palette-gray-500 text-sm">Already have an account?</span>}
                <Link href={ClientRoutes.SIGN_IN} className="font-semibold text-sm">
                    Sign in
                </Link>
            </div>
        );
    }
    return (
        <div className="flex items-center gap-2">
            {!isMobile && <span className="text-palette-gray-500 text-sm">Logged in as:</span>}
            <TWPopover>
                <TWPopoverTrigger asChild>
                    <TWButton ref={buttonRef} variant="ghost">
                        <div className="md:max-w-[300px] max-w-[140px] overflow-hidden h-5 text-ellipsis">
                            {session?.user?.email}
                        </div>
                        <ChevronDown className="w-4 h-4" />
                    </TWButton>
                </TWPopoverTrigger>
                <TWPopoverContent className="py-1 px-0 max-w-40">
                    <TWButton
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                            if (isFbSession) {
                                await signOutUser();
                                router.push(ClientRoutes.BASE_URL);
                            }
                        }}
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </TWButton>
                </TWPopoverContent>
            </TWPopover>
        </div>
    );
}

export default LoggedInAs;
