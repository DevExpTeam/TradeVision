import { useFormik } from 'formik';
import * as Yup from 'yup';

import { standardizeEmail } from '@optionswatch/utils';

import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { LoaderCircle } from 'lucide-react';
import mixpanel from 'mixpanel-browser';
import { Input, TWButton } from '../../../../../ui';

interface ResetResponse {
    success: boolean;
    token: string;
    message?: string;
}

interface StepCodeProps {
    code: string;
    onSubmit: (val?: string) => void;
    onCancel: (val?: string) => void;
    onErrorFn: (val: string) => void;
}

const EMAIL_REGEX = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

const validationSchema = Yup.object().shape({
    email: Yup.string().matches(EMAIL_REGEX, 'Invalid email').required('Required')
});

export const StepNewEmail: React.FC<StepCodeProps> = ({ onSubmit, onCancel, code, onErrorFn }) => {
    const { authSessionToken } = useSession();

    const { signInWithCustomTokenFn } = useAuth();

    const formik = useFormik({
        onSubmit: async (values) => {
            try {
                const { data } = await callApi<ResetResponse>({
                    url: getEndpointUrl({ endpoint: ServerEndpoint.CHANGE_EMAIL_WITHOUT_CONFIRMATION }),
                    method: 'PATCH',
                    body: { email: values.email },
                    bearerToken: authSessionToken,
                    requireAuth: true
                });
                if (data?.success) {
                    onSubmit(values.email);
                    await signInWithCustomTokenFn(data.token);

                    if (values.email) {
                        mixpanel.people.set({
                            $email: values.email,
                            email: values.email
                        });
                    }
                    window.location.reload();
                } else {
                    onErrorFn('The provided email is already in use. Please try again with a different email');
                }
            } catch (err) {
                onErrorFn('Something went wrong, please try again later');
            }
        },
        initialValues: { email: '' },
        validationSchema
    });

    return (
        <div>
            <h2 className="text-2xl font-bold text-left">Set a new email</h2>
            <p className="text-sm text-palette-gray-500 text-left mt-2">Please enter a new email for your account.</p>

            <form onSubmit={formik.handleSubmit}>
                <div className="flex flex-col gap-1 mt-2">
                    <label htmlFor="email" className="text-sm text-palette-gray-400 text-left">
                        New email
                    </label>
                    <Input
                        autoFocus
                        type="email"
                        name="email"
                        onChange={(e) => formik.setFieldValue('email', standardizeEmail(e.target.value))}
                        value={formik.values.email}
                        placeholder="Enter your new email"
                        className="bg-palette-gray-800 h-12 px-4"
                    />
                    {formik.touched.email && formik.errors.email && (
                        <p className="text-palette-red-400 text-xs text-left">{formik.errors.email}</p>
                    )}
                </div>

                <div className="flex gap-2 mt-4">
                    <TWButton variant="primaryNew" type="submit" disabled={formik.isSubmitting || !formik.isValid}>
                        {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Next step'}
                    </TWButton>
                    <TWButton variant="secondaryNew" onClick={() => onCancel('Setting new email')}>
                        Cancel
                    </TWButton>
                </div>
            </form>
        </div>
    );
};
