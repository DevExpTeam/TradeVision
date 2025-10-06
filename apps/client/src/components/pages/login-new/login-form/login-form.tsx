import { firebaseCustomErrors } from '@optionswatch/client/constants/firebaseConstants';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { captureSignInException } from '@optionswatch/client/sentry';
import { IUser } from '@optionswatch/client/types/user';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl, standardizeEmail } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { Eye, EyeClosed, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import * as Yup from 'yup';
import { Input, InputWithAdornment, TWButton } from '../../../../ui';

const EMAIL_REGEX = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

const LoginSchema = Yup.object().shape({
    email: Yup.string().matches(EMAIL_REGEX, 'Invalid email').required('Required'),
    password: Yup.string().required('Required').min(8, 'Password must be at least 8 characters')
});

function LoginForm({ onSuccess, setCustomError }: { onSuccess: () => void; setCustomError: (error: string) => void }) {
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { handleFirebaseSignIn, handleFirebaseSignUp } = useAuth();

    const formik = useFormik({
        initialValues: {
            email: '',
            password: ''
        },
        onSubmit: async (values) => {
            setError(null);
            try {
                const [currentUser, loginResponse] = await Promise.allSettled([
                    callApi<IUser | null>({
                        url: getEndpointUrl({ endpoint: ServerEndpoint.GET_USER_BY_EMAIL, params: [values.email] }),
                        requireAuth: false
                    }),
                    callApi<{ success: boolean; user: IUser; message?: string }>({
                        url: getEndpointUrl({
                            endpoint: ServerEndpoint.ACCOUNT_LOGIN
                        }),
                        body: { email: values.email, password: values.password },
                        method: 'POST',
                        requireAuth: false
                    })
                ]);

                if (loginResponse.status === 'fulfilled' && loginResponse.value.data?.message) {
                    setError(loginResponse.value.data?.message);
                    return;
                }

                if (loginResponse.status === 'fulfilled' && !loginResponse.value.data?.success) {
                    setError('An error occurred. Please try again.');
                    return;
                }

                if (currentUser.status === 'fulfilled' && !currentUser.value.data) {
                    setError('An error occurred. Please try again.');
                    return;
                }

                if (currentUser.status === 'fulfilled') {
                    const action = currentUser.value.data?.firebaseId ? handleFirebaseSignIn : handleFirebaseSignUp;
                    try {
                        await action(values.email, values.password);
                        onSuccess();
                    } catch (error) {
                        setCustomError(firebaseCustomErrors.linking);
                    }
                } else {
                    setError('An error occurred. Please try again.');
                    captureSignInException(currentUser.reason, values.email);
                }
            } catch (e: any) {
                const message = e?.message ? e?.message : 'An error occurred. Please try again.';
                setError(message);
                captureSignInException(e, values.email);
            }
        },
        validationSchema: LoginSchema
    });

    return (
        <form onSubmit={formik.handleSubmit} className="flex flex-col">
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
            <div className="flex flex-col gap-1 mt-2">
                <label htmlFor="password" className="text-sm text-palette-gray-400 text-left">
                    Password
                </label>
                <InputWithAdornment
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    onChange={formik.handleChange}
                    value={formik.values.password}
                    endAdornment={
                        <TWButton
                            variant="ghost"
                            size="icon"
                            onClick={() => setShowPassword(!showPassword)}
                            className="p-0"
                            type="button"
                        >
                            {showPassword ? <EyeClosed className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </TWButton>
                    }
                    placeholder="Enter your password"
                    className="bg-palette-gray-700 h-12 px-4 rounded-md"
                />
                {formik.touched.password && formik.errors.password && (
                    <p className="text-palette-red-400 text-xs text-left">{formik.errors.password}</p>
                )}
            </div>
            {!!error && <p className="text-palette-red-400 text-xs text-left">{error}</p>}
            <TWButton
                disabled={formik.isSubmitting || !formik.isValid}
                variant="primaryNew"
                type={'submit'}
                size={'lg'}
                className="mt-4"
            >
                {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Sign in'}
            </TWButton>
        </form>
    );
}

export default LoginForm;
