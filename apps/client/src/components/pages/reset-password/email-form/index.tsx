import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl, standardizeEmail } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import * as Yup from 'yup';
import { Input, TWButton } from '../../../../ui';

const EMAIL_REGEX = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

const EmailSchema = Yup.object().shape({
    email: Yup.string().matches(EMAIL_REGEX, 'Invalid email').required('Required')
});

function EmailForm({ onSuccess }: { onSuccess: (v: string) => void }) {
    const [error, setError] = useState<string | null>(null);

    const formik = useFormik({
        initialValues: {
            email: ''
        },
        onSubmit: async (values, formikHelpers) => {
            setError(null);
            const { data } = await callApi<{ success: boolean; message: string }>({
                url: getEndpointUrl({
                    endpoint: ServerEndpoint.SEND_FIND_PASSWORD_VERIFICATION_CODE
                }),
                method: 'POST',
                body: { email: values.email },
                requireAuth: false
            });

            if (!data?.success) {
                setError(data?.message || 'Unknown error, please try again');
            }

            if (data?.success) {
                onSuccess(values.email);
            }
        },
        validationSchema: EmailSchema
    });

    return (
        <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col gap-1 mt-4">
                <label htmlFor="email" className="text-sm text-palette-gray-400 text-left">
                    Email
                </label>
                <Input
                    autoFocus
                    type="email"
                    name="email"
                    onChange={(e) => formik.setFieldValue('email', standardizeEmail(e.target.value))}
                    value={formik.values.email}
                    placeholder="Enter your email"
                    className="bg-palette-gray-700 h-12 px-4"
                />
                {formik.touched.email && formik.errors.email && (
                    <p className="text-palette-red-400 text-xs text-left">{formik.errors.email}</p>
                )}
            </div>
            {!!error && (
                <div className="mt-2 border border-palette-red-400 rounded-md p-2">
                    <p className="text-palette-red-400 text-xs text-left">{error}</p>
                </div>
            )}
            <TWButton
                disabled={formik.isSubmitting}
                variant="primaryNew"
                type={'submit'}
                size={'lg'}
                className="mt-4 w-full"
            >
                {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Next step'}
            </TWButton>
        </form>
    );
}

export default EmailForm;
