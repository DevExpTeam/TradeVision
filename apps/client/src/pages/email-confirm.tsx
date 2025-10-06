import { DocHead } from '@optionswatch/client/components/layout/page';
import EmailConfirm from '@optionswatch/client/components/pages/email-confirm';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { GetServerSidePropsContext } from 'next';

interface EmailConfirmProps {
    success: boolean;
    message: string;
}

function EmailConfirmPage(props: EmailConfirmProps) {
    return (
        <>
            <DocHead title="Confirm email" metaDataTitle="Confirm email" winInnerHeight={0} isSuffix />
            <EmailConfirm success={props.success} />;
        </>
    );
}

export async function getServerSideProps(ctx: GetServerSidePropsContext) {
    const { query, req, res } = ctx;

    const firebaseToken = req.cookies?.firebaseToken;

    const { token, callbackUrl } = query;

    if (query?.email) {
        return { props: { success: false } };
    }

    if (!firebaseToken) {
        return {
            redirect: {
                destination: callbackUrl || '/',
                permanent: false
            }
        };
    }

    if (!firebaseToken && !token) {
        res.writeHead(301, { Location: '/' });
        res.end();
    }

    if (firebaseToken && token) {
        const { data } = await callApi<{ success: boolean; message?: string; statusCode: number; email?: string }>({
            url: getEndpointUrl({ endpoint: ServerEndpoint.CONFIRM_EMAIL }),
            method: 'PATCH',
            body: { token: (token as string).replaceAll(' ', '+') }, // some tokens have '+' in them, but it gets replaced with ' ' in the query string
            bearerToken: firebaseToken,
            requireAuth: true
        });

        if (data) {
            const { success, message } = data;

            if (success) {
                return { props: { success: true } };
            }
            return { props: { success: false, message: message || 'Something was wrong, please try again' } };
        } else {
            return { props: { success: false, message: 'Something was wrong, please try again' } };
        }
    }

    return { props: {} };
}

export default EmailConfirmPage;
