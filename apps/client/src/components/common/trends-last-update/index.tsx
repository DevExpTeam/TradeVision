import { trendsLastUpdatedQAtom } from '@optionswatch/client/atom/screener';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useMediaQuery } from '@optionswatch/client/hooks/use-media-query';
import { useAtom } from 'jotai';

export const TrendsLastUpdate = ({ show }: { show?: boolean }) => {
    const { subActive } = useSession();
    const [{ data: trendsLastUpdateEpoch }] = useAtom(trendsLastUpdatedQAtom);
    const widthEnough = useMediaQuery('(min-width: 1200px)');

    if ((show !== undefined ? !show : !subActive || !widthEnough) || !trendsLastUpdateEpoch) {
        return null;
    }

    return (
        <p className="text-xs/4 text-gray-500 font-bold">
            {`TrendsAI updated: ${new Date(trendsLastUpdateEpoch * 1000).toLocaleString('en-US', {
                timeZone: 'America/New_York'
            })} (ET)`}
        </p>
    );
};
