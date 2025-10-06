import NumberCode from '@optionswatch/client/components/common/number-code';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import * as Yup from 'yup';
import { TWButton } from '../../../../ui';
import { LoaderCircle } from 'lucide-react';

const CodeSchema = Yup.object().shape({
    code: Yup.string().length(6).required()
});

function CodeForm({ onSuccess, email }: { onSuccess: (v: string) => void; email: string }) {
    const [error, setError] = useState<string | null>(null);
    const [timer, setTimer] = useState<number>(0);

    const formik = useFormik({
        initialValues: {
            code: ''
        },
        onSubmit: async (values, formikHelpers) => {
            setError(null);

            const { data } = await callApi<{ success: boolean }>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.VERIFY_FIND_PASSWORD_VERIFICATION_CODE }),
                method: 'POST',
                body: { code: values.code, email },
                requireAuth: false
            });

            if (data?.success) {
                onSuccess(values.code);
            } else {
                setError('The verification code is wrong or has expired');
            }
        },
        validationSchema: CodeSchema
    });

    const sendCode = async () => {
        setTimer(60);
        const { data } = await callApi<{ success: boolean; message: string }>({
            url: getEndpointUrl({
                endpoint: ServerEndpoint.SEND_FIND_PASSWORD_VERIFICATION_CODE
            }),
            method: 'POST',
            body: { email },
            requireAuth: false
        });
        if (!data?.success) {
            setError(data?.message || 'Something went wrong');
        }
    };

    useEffect(() => {
        if (timer > 0) {
            const timeoutId = setTimeout(() => setTimer(timer - 1), 1000);
            return () => clearTimeout(timeoutId);
        }
    }, [timer]);

    return (
        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4 mt-4">
            <NumberCode onChange={(v) => formik.setFieldValue('code', v)} />
            {!!error && (
                <div className="mt-2 border border-palette-red-400 rounded-md p-2">
                    <p className="text-palette-red-400 text-xs text-left">{error}</p>
                </div>
            )}
            <div className="flex flex-col gap-2">
                <TWButton
                    disabled={formik.isSubmitting || !formik.isValid}
                    variant="primaryNew"
                    type={'submit'}
                    size="lg"
                >
                    {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Next step'}
                </TWButton>
                <TWButton disabled={formik.isSubmitting || timer > 0} onClick={sendCode} variant="secondary" size="lg">
                    {timer > 0 ? `Resend code in ${timer} seconds` : 'Resend code'}
                </TWButton>
            </div>
        </form>
    );
}

export default CodeForm;
