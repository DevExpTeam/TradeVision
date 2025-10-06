import { GetServerSidePropsContext } from 'next';
import { DocHead } from '@optionswatch/client/components/layout/page';
import LoginAdmin from '@optionswatch/client/components/pages/admin-login';

function AdminLoginPage() {
    return (
        <>
            <DocHead title="Login" metaDataTitle="Login" winInnerHeight={0} isSuffix />
            <LoginAdmin />;
        </>
    );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const { req } = context;
    const firebaseToken = req.cookies?.firebaseToken;

    if (firebaseToken) {
        return {
            redirect: {
                permanent: false,
                destination: '/'
            }
        };
    }

    return {
        props: {}
    };
}

export default AdminLoginPage;
