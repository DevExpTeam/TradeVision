import { GetServerSidePropsContext } from 'next';
import LoginNew from '@optionswatch/client/components/pages/login-new';
import { DocHead } from '@optionswatch/client/components/layout/page';

function LoginPage() {
    return (
        <>
            <DocHead title="Login" metaDataTitle="Login" winInnerHeight={0} isSuffix />
            <LoginNew />;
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

export default LoginPage;
