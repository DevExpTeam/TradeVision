import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl, standardizeEmail } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { CircleCheck, Eye, EyeClosed, LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import TagManager from 'react-gtm-module';
import * as Yup from 'yup';
import { Input, InputWithAdornment, TWButton } from '../../../../ui';
import { TWProgress } from '../../../../ui/progress';
import { cn } from '../../../../utils/cn';

const EMAIL_REGEX = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

const SignUpSchema = Yup.object().shape({
    email: Yup.string().matches(EMAIL_REGEX, 'Invalid email').required('Required'),
    password: Yup.string().required('Required').min(8, 'Password must be at least 8 characters')
});

function SignUpForm({ onSuccess }: { onSuccess: () => void }) {
    const { authStatus } = useSession();
    const { handleFirebaseSignIn } = useAuth();
    const authenticated = authStatus === 'authenticated';

    const [showPassword, setShowPassword] = useState(false);

    const [params, setParams] = useState<string | null>(null);

    useEffect(() => {
        setParams(window.localStorage.getItem('params'));
    }, []);

    const formik = useFormik({
        initialValues: {
            email: '',
            password: ''
        },
        onSubmit: async (values, formikHelpers) => {
            try {
                if (!authenticated) {
                    const { data } = await callApi<{ success: boolean; message?: string }>({
                        url: getEndpointUrl({
                            endpoint: ServerEndpoint.REGISTER
                        }),
                        body: { email: values.email, password: values.password },
                        method: 'POST',
                        requireAuth: false
                    });

                    if (data?.success) {
                        await handleFirebaseSignIn(values.email, values.password, true);
                    }

                    if (!data?.success && data?.message) {
                        formikHelpers.setErrors({ email: data.message });
                    }

                    if (data?.success) {
                        // analytics
                        const url = process.env.NEXT_PUBLIC_USER_TRACKING_URL;
                        const gtmId = process.env.NEXT_PUBLIC_USER_TRACKING_GTM;
                        if (url && gtmId) {
                            try {
                                const dataToSend = {
                                    email: values.email,
                                    event: 'signup'
                                };
                                if (params && params !== '{}') {
                                    const parsedParams = JSON.parse(params);
                                    Object.assign(dataToSend, parsedParams);
                                }
                                await fetch(url, {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json'
                                    },
                                    body: JSON.stringify({ ...dataToSend })
                                });
                                const tagManagerArgs = {
                                    gtmId,
                                    events: {
                                        ...dataToSend
                                    }
                                };
                                TagManager.initialize(tagManagerArgs);
                            } catch (error) {
                                console.error(error);
                            }
                        }
                        onSuccess();
                    }
                }
            } catch (e: any) {
                const message = e?.message ? e?.message : 'An error occurred. Please try again.';
                formikHelpers.setErrors({ email: message });
            }
        },
        validationSchema: SignUpSchema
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
            <div className="flex flex-col gap-2 p-4 rounded-md border border-palette-gray-500 text-left my-4">
                <p className="text-sm text-palette-gray-400 text-left font-medium">Strength:</p>
                <TWProgress
                    value={
                        [
                            formik.values.password.length >= 8,
                            formik.values.password !== formik.values.password.toLowerCase()
                        ].reduce((acc, cur) => (cur ? acc + 1 : acc), 0) * 50
                    }
                />
                <div className="flex flex-row gap-2 text-sm items-center">
                    <CircleCheck
                        className={cn('w-4 h-4 text-gray-500', formik.values.password.length >= 8 && 'text-lemon')}
                    />
                    At least 8 characters
                </div>
                <div className="flex flex-row gap-2 text-sm items-center">
                    <CircleCheck
                        className={cn(
                            'w-4 h-4 text-gray-500',
                            formik.values.password !== formik.values.password.toLowerCase() && 'text-lemon'
                        )}
                    />
                    At least 1 uppercase letter
                </div>
            </div>

            <TWButton
                disabled={formik.isSubmitting || !formik.isValid}
                variant="primaryNew"
                type={'submit'}
                size={'lg'}
            >
                {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Sign up'}
            </TWButton>
        </form>
    );
}

export default SignUpForm;
