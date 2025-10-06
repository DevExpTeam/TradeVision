import { DocHead } from '@optionswatch/client/components/layout/page';
import dynamic from 'next/dynamic';

const Survey = dynamic(() => import('@optionswatch/client/components/pages/survey'), {
    ssr: false
});

function SurveyPage() {
    return (
        <>
            <DocHead title="Survey" metaDataTitle="Survey" winInnerHeight={0} isSuffix />
            <Survey />
        </>
    );
}

SurveyPage.requireAuth = true;

export default SurveyPage;
