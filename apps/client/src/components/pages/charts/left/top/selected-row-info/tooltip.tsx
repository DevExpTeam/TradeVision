import { useSession } from '@optionswatch/client/context/SessionProvider';
import { TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { validateSubscription } from '@optionswatch/utils';

function RealtimeDataToolTip() {
    const { sub } = useSession();
    const isRealtime = sub && validateSubscription(sub, 1);

    return (
        <TWTooltip>
            <TWTooltipTrigger className="text-xs text-palette-gray-500 font-medium">
                {isRealtime ? 'Real-time' : 'Delayed'}
            </TWTooltipTrigger>
            <TWTooltipContent className="flex gap-1 p-3" align="start">
                {isRealtime ? (
                    <>
                        <span className="font-semibold">Real-time Updates Available</span>
                        <span>Options Data is updated in realtime</span>
                    </>
                ) : (
                    <>
                        <span className="font-semibold">Subscribe to unlock real-time updates</span>
                        <span>Options Data is delayed up to 15 minutes</span>
                    </>
                )}
            </TWTooltipContent>
        </TWTooltip>
    );
}

export default RealtimeDataToolTip;
