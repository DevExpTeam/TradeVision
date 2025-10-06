import { DocHead } from '@optionswatch/client/components/layout/page';
import TermsOfService from '@optionswatch/client/components/pages/terms-of-service';

export default function TermsOfServicePage() {
    return (
        <>
            <DocHead title="Terms of service" metaDataTitle="Terms of service" winInnerHeight={0} isSuffix />
            <TermsOfService />;
        </>
    );
}
