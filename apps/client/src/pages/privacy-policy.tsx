import { DocHead } from '@optionswatch/client/components/layout/page';
import PrivacyPolicy from '@optionswatch/client/components/pages/privacy-policy';

export default function TermsOfServicePage() {
    return (
        <>
            <DocHead title="Privacy policy" metaDataTitle="Privacy policy" winInnerHeight={0} isSuffix />
            <PrivacyPolicy />;
        </>
    );
}
