import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useFbPixel } from '@optionswatch/client/hooks/useFbPixel';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { useFormik } from 'formik';
import { ChevronDownIcon, LoaderCircle } from 'lucide-react';
import mixpanel from 'mixpanel-browser';
import { usePhoneInput } from 'react-international-phone';
import * as Yup from 'yup';
import {
    Input,
    TWButton,
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger,
    TWSelectValue
} from '../../../../ui';
import { cn } from '../../../../utils/cn';

const WHAT_DESCRIBES_YOU_BEST_OPTIONS = [
    {
        label: 'Never traded before',
        value: 'never_traded'
    },
    {
        label: 'Sold covered call',
        value: 'sold_covered_call'
    },
    {
        label: 'Bought calls/puts',
        value: 'bought_calls_puts'
    },
    {
        label: 'Sold spreads',
        value: 'sold_spreads'
    },
    {
        label: 'Full time trader',
        value: 'full_time_trader'
    }
];

const HOW_DID_YOU_FIND_OUT_ABOUT_US_OPTIONS = [
    { label: 'From friends', value: 'from_friends' },
    { label: 'Online search (Google, Yahoo, etc.)', value: 'online_search' },
    { label: 'Social media (Twitter, Instagram, etc.)', value: 'social_media' },
    { label: 'Youtube', value: 'youtube' },
    { label: 'GOAT Course', value: 'goat_course' },
    { label: 'Other', value: 'other' }
];

const SurveySchema = Yup.object().shape({
    firstName: Yup.string().max(50).required('Filed is required.'),
    phoneNumber: Yup.string().matches(
        /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
        'Invalid phone number'
    ),
    whatDescribesYouBest: Yup.string().required('Filed is required.'),
    howDidYouFindOutAboutUs: Yup.string().required('Filed is required.')
});

export default function SurveyForm({ onSuccess }: { onSuccess: () => void }) {
    const { trackEvent } = useFbPixel();
    const { authSessionToken } = useSession();

    const formik = useFormik({
        initialValues: {
            firstName: '',
            phoneNumber: '',
            whatDescribesYouBest: '',
            howDidYouFindOutAboutUs: ''
        },
        onSubmit: async (values, formikHelpers) => {
            const { data } = await callApi<{ success: boolean; message?: string }>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.UPDATE_USER_SURVEY_DATA }),
                method: 'PATCH',
                body: {
                    name: values.firstName,
                    phone: values.phoneNumber,
                    whatDescribesYouBest: values.whatDescribesYouBest,
                    howDidYouFindOutAboutUs: values.howDidYouFindOutAboutUs
                },
                bearerToken: authSessionToken,
                requireAuth: false
            });

            if (values.firstName) {
                mixpanel.people.set({
                    $name: values.firstName
                });
            }

            await trackEvent('Survey');

            onSuccess();
        },
        validationSchema: SurveySchema
    });

    const { inputValue, handlePhoneValueChange, inputRef } = usePhoneInput({
        value: formik.values.phoneNumber,
        disableDialCodePrefill: true,
        onChange: (data) => {
            formik.setFieldValue('phoneNumber', data.phone);
        }
    });

    return (
        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4 mt-8 w-full max-w-[390px]">
            <div className="flex flex-col gap-1 mt-4">
                <label htmlFor="firstName" className="text-sm text-palette-gray-400 text-left">
                    First name
                </label>
                <Input
                    autoFocus
                    type="text"
                    placeholder="Enter your first name"
                    className="bg-palette-gray-700 h-12 px-4"
                    {...formik.getFieldProps('firstName')}
                />
                {formik.touched.firstName && formik.errors.firstName && (
                    <p className="text-palette-red-400 text-xs text-left">{formik.errors.firstName}</p>
                )}
            </div>
            <div className="flex flex-col gap-1">
                <label htmlFor="phoneNumber" className="text-sm text-palette-gray-400 text-left">
                    Phone number (optional)
                </label>
                <Input
                    type="tel"
                    placeholder="Enter your phone number"
                    className="bg-palette-gray-700 h-12 px-4"
                    {...formik.getFieldProps('phoneNumber')}
                    value={inputValue}
                    onChange={handlePhoneValueChange}
                />
                {formik.touched.phoneNumber && formik.errors.phoneNumber && (
                    <p className="text-palette-red-400 text-xs text-left">{formik.errors.phoneNumber}</p>
                )}
            </div>
            <div className="flex flex-col gap-1">
                <label htmlFor="whatDescribesYouBest" className="text-sm text-palette-gray-400 text-left">
                    What describes you best?
                </label>
                <TWSelect
                    value={formik.values.whatDescribesYouBest}
                    onValueChange={(v) => formik.setFieldValue('whatDescribesYouBest', v)}
                >
                    <TWSelectTrigger className="group  ml-auto text-gray-500 text-xs flex gap-2 items-center cursor-pointer w-full h-12 px-4 bg-palette-gray-700 rounded-md">
                        <span
                            className={cn(
                                'text-base text-palette-gray-500',
                                formik.values.whatDescribesYouBest && 'text-palette-white'
                            )}
                        >
                            <TWSelectValue placeholder="Select an option" />
                        </span>
                        <ChevronDownIcon className="group-data-[state=open]:rotate-180 transition-transform duration-200 ml-auto" />
                    </TWSelectTrigger>
                    <TWSelectContent align="end" side="bottom" sideOffset={6}>
                        {WHAT_DESCRIBES_YOU_BEST_OPTIONS.map((item) => (
                            <TWSelectItem
                                key={item.value}
                                value={item.value}
                                className="v-flex items-start gap-2 px-2 py-2"
                            >
                                <span className="text-sm font-medium flex gap-1.5 items-center">
                                    <TWSelectItemText>{item.label}</TWSelectItemText>
                                </span>
                            </TWSelectItem>
                        ))}
                    </TWSelectContent>
                </TWSelect>
            </div>
            <div className="flex flex-col gap-1">
                <label htmlFor="howDidYouFindOutAboutUs" className="text-sm text-palette-gray-400 text-left">
                    How did you find out about us?
                </label>
                <TWSelect
                    value={formik.values.howDidYouFindOutAboutUs}
                    onValueChange={(v) => formik.setFieldValue('howDidYouFindOutAboutUs', v)}
                >
                    <TWSelectTrigger className="group  ml-auto text-gray-500 text-xs flex gap-2 items-center cursor-pointer w-full h-12 px-4 bg-palette-gray-700 rounded-md">
                        <span
                            className={cn(
                                'text-base text-palette-gray-500',
                                formik.values.howDidYouFindOutAboutUs && 'text-palette-white'
                            )}
                        >
                            <TWSelectValue placeholder="Select an option" />
                        </span>
                        <ChevronDownIcon className="group-data-[state=open]:rotate-180 transition-transform duration-200 ml-auto" />
                    </TWSelectTrigger>
                    <TWSelectContent align="end" side="bottom" sideOffset={6}>
                        {HOW_DID_YOU_FIND_OUT_ABOUT_US_OPTIONS.map((item) => (
                            <TWSelectItem
                                key={item.value}
                                value={item.value}
                                className="v-flex items-start gap-2 px-2 py-2"
                            >
                                <span className="text-sm font-medium flex gap-1.5 items-center">
                                    <TWSelectItemText>{item.label}</TWSelectItemText>
                                </span>
                            </TWSelectItem>
                        ))}
                    </TWSelectContent>
                </TWSelect>
            </div>
            <TWButton
                type="submit"
                variant="primaryNew"
                size="lg"
                disabled={!formik.dirty || !formik.isValid || formik.isSubmitting}
                className="mt-4"
            >
                {formik.isSubmitting ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Continue'}
            </TWButton>
        </form>
    );
}
