import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { CircleCheck, Eye, EyeClosed, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import * as Yup from 'yup';
import { InputWithAdornment, TWButton } from '../../../../ui';
import { TWProgress } from '../../../../ui/progress';
import { cn } from '../../../../utils/cn';

const PasswordSchema = Yup.object().shape({
    password: Yup.string().required('Required').min(8, 'Password must be at least 8 characters'),
    confirmPassword: Yup.string().required('Required').min(8, 'Password must be at least 8 characters')
});

const CheckSvg = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 15C11.866 15 15 11.866 15 8C15 4.13401 11.866 1 8 1C4.13401 1 1 4.13401 1 8C1 11.866 4.13401 15 8 15ZM11.5267 6.78393C11.8196 6.49104 11.8196 6.01617 11.5267 5.72327C11.2338 5.43038 10.759 5.43038 10.4661 5.72327L7 9.18934L5.5327 7.72203C5.23981 7.42914 4.76494 7.42914 4.47204 7.72203C4.17915 8.01493 4.17915 8.4898 4.47204 8.78269L6.46967 10.7803C6.61032 10.921 6.80109 11 7 11C7.19891 11 7.38968 10.921 7.53033 10.7803L11.5267 6.78393Z"
            fill="#6C6E78"
        />
    </svg>
);

function PasswordForm({ onSuccess, email, code }: { onSuccess: () => void; email: string; code: string }) {
    const [error, setError] = useState('');

    const [showPassword, setShowPassword] = useState(false);

    const formik = useFormik({
        initialValues: {
            password: '',
            confirmPassword: ''
        },
        onSubmit: async (values, formikHelpers) => {
            setError('');
            const { data } = await callApi<{ success: boolean; message?: string }>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.FIND_PASSWORD }),
                method: 'PATCH',
                body: { code, email, password: values.password },
                requireAuth: false
            });

            if (data?.success) {
                onSuccess();
            } else {
                setError(data?.message || 'Something went wrong');
            }
        },
        validationSchema: PasswordSchema
    });

    return (
        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-2 mt-2 w-full overflow-hidden">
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
                    placeholder="Password"
                    className="bg-palette-gray-800 h-12 px-4 rounded-md"
                />
                {formik.touched.password && formik.errors.password && (
                    <p className="text-palette-red-400 text-xs text-left">{formik.errors.password}</p>
                )}
            </div>
            <div className="flex flex-col gap-1 mt-2">
                <label htmlFor="password" className="text-sm text-palette-gray-400 text-left">
                    Confirm password
                </label>
                <InputWithAdornment
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    onChange={formik.handleChange}
                    value={formik.values.confirmPassword}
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
                    placeholder="Confirm password"
                    className="bg-palette-gray-800 h-12 px-4 rounded-md"
                />
                {formik.touched.password && formik.errors.password && (
                    <p className="text-palette-red-400 text-xs text-left">{formik.errors.password}</p>
                )}
            </div>

            <div className="flex flex-col gap-2 p-4 rounded-md border border-palette-gray-800 text-left my-4">
                <p className="text-sm text-palette-gray-500 text-left font-medium">Strength:</p>
                <TWProgress
                    value={
                        [
                            formik.values.password.length >= 8,
                            formik.values.password !== formik.values.password.toLowerCase(),
                            !!formik.values.password && formik.values.password === formik.values.confirmPassword
                        ].reduce((acc, cur) => (cur ? acc + 1 : acc), 0) *
                        (100 / 3)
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
                <div className="flex flex-row gap-2 text-sm items-center">
                    <CircleCheck
                        className={cn(
                            'w-4 h-4 text-gray-500',
                            !!formik.values.password &&
                                formik.values.password === formik.values.confirmPassword &&
                                'text-lemon'
                        )}
                    />
                    Passwords match
                </div>
            </div>

            {!!error && <p className="text-palette-red-400 text-xs text-left">{error}</p>}

            <TWButton
                disabled={
                    formik.isSubmitting ||
                    !formik.isValid ||
                    !formik.values.password ||
                    !(formik.values.password === formik.values.confirmPassword)
                }
                variant="primaryNew"
                type={'submit'}
                size={'lg'}
            >
                {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Save new password'}
            </TWButton>
        </form>
    );
}

export default PasswordForm;
