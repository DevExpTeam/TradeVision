import { DocHead } from '@optionswatch/client/components/layout/page';
import Affiliate from 'apps/client/src/components/pages/affilate';

function AffiliatePage() {
    return (
        <>
            <DocHead title="Affiliate" metaDataTitle="Affiliate" winInnerHeight={0} isSuffix />
            <Affiliate />
        </>
    );
}

AffiliatePage.isAllView = true;

export default AffiliatePage;
