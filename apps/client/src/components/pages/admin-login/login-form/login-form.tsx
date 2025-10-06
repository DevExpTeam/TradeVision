import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { Input, TWButton } from '@optionswatch/client/ui';
import { useFormik } from 'formik';
import { LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import * as Yup from 'yup';

const LoginSchema = Yup.object().shape({
    token: Yup.string().required()
});

function AdminLoginForm({ onSuccess }: { onSuccess: () => void }) {
    const [error, setError] = useState<string | null>(null);
    const { signInWithCustomTokenFn } = useAuth();

    const formik = useFormik({
        initialValues: {
            token: ''
        },
        onSubmit: async (values) => {
            setError(null);
            try {
                await signInWithCustomTokenFn(values.token.trim());
                onSuccess();
            } catch (e: any) {
                const message = e?.message ? e?.message : 'An error occurred. Please try again.';
                setError(message);
            }
        },
        validationSchema: LoginSchema
    });

    return (
        <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col gap-1 mt-4">
                <label htmlFor="email" className="text-sm text-palette-gray-400 text-left">
                    Token
                </label>
                <Input
                    autoFocus
                    name="token"
                    onChange={(e) => formik.setFieldValue('token', e.target.value)}
                    value={formik.values.token}
                    placeholder="Enter your email"
                    className="bg-palette-gray-700 h-12 px-4"
                />
                {formik.touched.token && formik.errors.token && (
                    <p className="text-palette-red-400 text-xs text-left">{formik.errors.token}</p>
                )}
            </div>
            {!!error && <p className="text-palette-red-400 text-xs text-left">{error}</p>}

            <TWButton
                variant="primaryNew"
                className="mt-3 w-full"
                size={'lg'}
                disabled={formik.isSubmitting || !formik.isValid}
                type="submit"
            >
                {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Sign in'}
            </TWButton>
        </form>
    );
}

export default AdminLoginForm;
