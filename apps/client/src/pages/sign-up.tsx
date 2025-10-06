import { DocHead } from '@optionswatch/client/components/layout/page';
import SignUpNew from '@optionswatch/client/components/pages/sign-up-new';
import { GetServerSidePropsContext } from 'next';

function SignUpPage() {
    return (
        <>
            <DocHead title="Sign up" metaDataTitle="Sign up" winInnerHeight={0} isSuffix />
            <SignUpNew />;
        </>
    );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const { req, query } = context;
    const firebaseToken = req.cookies?.firebaseToken;

    if (firebaseToken) {
        const queryString = new URLSearchParams(query as Record<string, string>).toString();
        const destination = queryString ? `/?${queryString}` : '/';

        return {
            redirect: {
                permanent: false,
                destination
            }
        };
    }

    return {
        props: {}
    };
}

export default SignUpPage;
