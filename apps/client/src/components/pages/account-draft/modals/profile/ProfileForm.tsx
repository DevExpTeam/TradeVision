import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl, standardizeEmail } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { LoaderCircle } from 'lucide-react';
import mixpanel from 'mixpanel-browser';
import React, { ReactNode, useState } from 'react';
import { usePhoneInput } from 'react-international-phone';
import * as Yup from 'yup';
import { Input, InputWithAdornment, TWButton } from '../../../../../ui';

const EMAIL_REGEX = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

const validationSchema = Yup.object().shape({
    name: Yup.string().required('Field is required'),
    phone: Yup.string().matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/, 'Invalid phone number'),
    email: Yup.string().matches(EMAIL_REGEX, 'Invalid email').required('Field is required'),
    receive: Yup.boolean()
});

interface ProfileFormProps {
    isLoading: boolean;
    onChangeEmail: () => void;
    onDelete: () => void;
    onSuccess: () => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ onSuccess, onChangeEmail, onDelete, isLoading }) => {
    const { authSessionToken, session } = useSession();
    const [error, setError] = useState<string | null>(null);

    const formik = useFormik({
        initialValues: {
            name: session?.user?.name || '',
            phone: session?.user?.phone || '',
            email: session?.user?.email || '',
            receive: false
        },
        onSubmit: async (values) => {
            setError(null);

            try {
                const { data } = await callApi<{ success: boolean; message?: string }>({
                    url: getEndpointUrl({ endpoint: ServerEndpoint.UPDATE_USER_SURVEY_DATA }),
                    method: 'PATCH',
                    body: {
                        name: values.name,
                        phone: values.phone
                    },
                    bearerToken: authSessionToken,
                    requireAuth: false
                });
                if (data?.success) {
                    onSuccess();

                    if (values.name) {
                        mixpanel.people.set({
                            $name: values.name,
                            name: values.name
                        });
                    }
                }
            } catch (e) {
                setError('An error occurred. Please try again.');
            }
        },
        validationSchema
    });

    const { inputValue, handlePhoneValueChange, inputRef } = usePhoneInput({
        value: formik.values.phone,
        disableDialCodePrefill: true,
        onChange: (data) => {
            formik.setFieldValue('phone', data.phone);
        }
    });

    return (
        <div>
            <h2 className="text-2xl font-bold text-left">Profile</h2>
            <p className="text-sm text-palette-gray-500 text-left mt-2">Change your name, phone number or email.</p>
            <form onSubmit={formik.handleSubmit}>
                <div className="flex flex-col gap-1 mt-4">
                    <label htmlFor="name" className="text-sm text-palette-gray-400 text-left">
                        Name
                    </label>
                    <Input
                        type="text"
                        name="name"
                        onChange={(e) => formik.setFieldValue('name', e.target.value)}
                        value={formik.values.name}
                        placeholder="Enter your name"
                        className="bg-palette-gray-800 h-12 px-4"
                    />
                    {formik.touched.name && formik.errors.name && (
                        <p className="text-palette-red-400 text-xs text-left">{formik.errors.name as ReactNode}</p>
                    )}
                </div>
                <div className="flex flex-col gap-1 mt-4">
                    <label htmlFor="phone" className="text-sm text-palette-gray-400 text-left">
                        Phone number (optional)
                    </label>
                    <Input
                        type="tel"
                        placeholder="Enter your phone number"
                        className="bg-palette-gray-800 h-12 px-4"
                        {...formik.getFieldProps('phone')}
                        value={inputValue}
                        onChange={handlePhoneValueChange}
                    />
                    {formik.touched.phone && formik.errors.phone && (
                        <p className="text-palette-red-400 text-xs text-left">{formik.errors.phone as ReactNode}</p>
                    )}
                </div>
                <div className="flex flex-col gap-1 mt-4">
                    <label htmlFor="email" className="text-sm text-palette-gray-400 text-left">
                        Email
                    </label>
                    <InputWithAdornment
                        type="email"
                        name="email"
                        onChange={(e) => formik.setFieldValue('email', standardizeEmail(e.target.value))}
                        value={formik.values.email}
                        placeholder="Enter your email"
                        className="bg-palette-gray-800 h-12 px-4 rounded-md"
                        endAdornment={
                            <TWButton
                                variant="ghost"
                                size="xs"
                                type="button"
                                disabled={isLoading}
                                onClick={onChangeEmail}
                            >
                                Change email
                            </TWButton>
                        }
                    />
                    {formik.touched.email && formik.errors.email && (
                        <p className="text-palette-red-400 text-xs text-left">{formik.errors.email as ReactNode}</p>
                    )}
                </div>
                {!!error && (
                    <div className="mt-2 border border-palette-red-400 rounded-md p-2">
                        <p className="text-palette-red-400 text-xs text-left">{error}</p>
                    </div>
                )}

                {/* <FormControlLabel
                    label="I don’t want to receive marketing emails"
                    control={
                        <Checkbox
                            disableRipple
                            name="receive"
                            value={formik.values.receive}
                            checked={formik.values.receive}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        />
                    }
                />*/}
                <div className="mt-2">
                    <TWButton
                        disabled={formik.isSubmitting || !formik.isValid || isLoading}
                        variant="primaryNew"
                        type="submit"
                    >
                        {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Save'}
                    </TWButton>
                </div>
            </form>

            <div className="mt-2 border-t border-palette-gray-800 pt-4 mt-4">
                <div className="flex items-center gap-2 justify-between">
                    <p className="text-sm text-palette-gray-500 text-left">Learn more about account deletion</p>
                    <TWButton
                        disabled={isLoading}
                        variant="secondaryNew"
                        onClick={onDelete}
                        className="text-palette-red-400"
                    >
                        Delete account
                    </TWButton>
                </div>
            </div>
        </div>
    );
};

export default ProfileForm;
