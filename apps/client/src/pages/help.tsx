import { useHydrateAtoms } from 'jotai/utils';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

import { getTutorialsData, prefetchedTutorialsDataAtom } from '@optionswatch/client/atom/tutorials/data';
import { usePageTitle } from '@optionswatch/client/hooks';

import Page from '@optionswatch/client/components/layout/page';
import Tutorials from '@optionswatch/client/components/pages/tutorials';
import FeaturebaseFeedbackPage from '../components/pages/feedback';
import { useSession } from '../context/SessionProvider';
import { TWButton } from '../ui';

function HelpPage({ tutorialsData }) {
    const { title, metaDataTitle } = usePageTitle();
    useHydrateAtoms([[prefetchedTutorialsDataAtom, tutorialsData]]);

    const { query, replace, isReady } = useRouter();

    const { session } = useSession();

    useEffect(() => {
        if (isReady && !query.tab) {
            replace({ query: { ...query, tab: 'tutorials' } });
        }
    }, [isReady, query.tab]);

    return (
        <Page title={title} metaDataTitle={metaDataTitle} className="h-full pr-2">
            {/* <Box sx={{ display: 'flex', gap: '8px', padding: '12px 0', paddingTop: !session?.user ? '40px' : 0 }}> */}
            <div className="flex gap-2 py-3 px-0" style={{ paddingTop: !session?.user ? '40px' : 0 }}>
                {[
                    {
                        label: 'Tutorials',
                        value: 'tutorials'
                    },
                    {
                        label: 'Feedback',
                        value: 'feedback'
                    }
                ].map((tab) => (
                    <TWButton
                        key={tab.value}
                        onClick={() => replace({ query: { tab: tab.value } })}
                        className="text-xs font-bold rounded-lg data-open:text-white text-gray-500 hover:bg-gray-950 active:bg-gray-950/60"
                        data-open={query.tab === tab.value || undefined}
                    >
                        {tab.label}
                    </TWButton>
                ))}
            </div>
            {/* </Box> */}
            {query.tab === 'tutorials' && <Tutorials />}
            {query.tab === 'feedback' && <FeaturebaseFeedbackPage />}
        </Page>
    );
}

HelpPage.requireAuth = false;

export default HelpPage;

export async function getStaticProps() {
    const tutorialsData = await getTutorialsData();
    return { props: { tutorialsData } };
}
