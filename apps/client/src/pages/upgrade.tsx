import { DocHead } from '@optionswatch/client/components/layout/page';
import UpgradeMain from '@optionswatch/client/components/pages/upgrade';

function UpgradePage() {
    return (
        <>
            <DocHead title="Upgrade" metaDataTitle="Upgrade" winInnerHeight={0} isSuffix />
            <UpgradeMain />
        </>
    );
}

UpgradePage.requireAuth = true;

export default UpgradePage;
