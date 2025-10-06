import { DocHead } from '@optionswatch/client/components/layout/page';
import ResetPassword from '@optionswatch/client/components/pages/reset-password';

function ResetPasswordPage() {
    return (
        <>
            <DocHead title="Reset password" metaDataTitle="Reset password" winInnerHeight={0} isSuffix />
            <ResetPassword />;
        </>
    );
}

export default ResetPasswordPage;
