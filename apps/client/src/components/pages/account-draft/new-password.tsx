import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { ClientRoutes, ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { CircleCheck, Eye, EyeClosed, LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/router';
import { useState } from 'react';
import * as Yup from 'yup';
import { InputWithAdornment, TWButton } from '../../../ui';
import { TWProgress } from '../../../ui/progress';
import { cn } from '../../../utils/cn';

const commonPasswords = ['password', '123456', '123456789', 'qwerty', 'abc123', 'password1'];

const PasswordSchema = Yup.object().shape({
    password: Yup.string()
        .required('Required')
        .min(8, 'Password must be at least 8 characters')
        .test('no-common-password', 'No common words or passwords', (value) => {
            if (!value) return true;
            return value.length <= 3 || !commonPasswords.includes(value.toLowerCase());
        }),
    confirmPassword: Yup.string()
        .required('Required')
        .oneOf([Yup.ref('password'), ''], 'Passwords must match')
});

interface NewPasswordProps {
    onSuccess: () => void;
    onError: () => void;
    email: string;
    code: string;
}

const NewPassword: React.FC<NewPasswordProps> = ({ onSuccess, onError, email, code }) => {
    const [showPassword, setShowPassword] = useState(false);
    const { isFbSession, authSessionToken } = useSession();
    const { handleFirebaseSignIn, reauthenticateUser } = useAuth();

    const router = useRouter();

    const formik = useFormik({
        initialValues: {
            password: '',
            confirmPassword: ''
        },
        onSubmit: async (values) => {
            try {
                const { data } = await callApi<{ success: boolean; statusCode: number }>({
                    url: getEndpointUrl({ endpoint: ServerEndpoint.FIND_PASSWORD_AUTHORIZED }),
                    method: 'PATCH',
                    bearerToken: authSessionToken,
                    body: { code, email, password: values.password },
                    requireAuth: true
                });

                if (data?.success) {
                    if (isFbSession) {
                        await reauthenticateUser(email, values.password);
                    } else {
                        await handleFirebaseSignIn(email, values.password);
                    }

                    router.replace(ClientRoutes.BASE_URL);
                    onSuccess();
                } else if (!data) {
                    onError();
                }
            } catch (err) {
                onError();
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
};

export default NewPassword;
