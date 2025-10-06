import { useFormik } from 'formik';
import { TWButton, TWRadioGroup, TWRadioGroupItem } from '../../../../../ui';
import { TextArea } from '../../../../../ui/textarea';

interface StepSurveyProps {
    onSubmit: (val: string) => void;
    onCancel: (val?: string) => void;
}

const radioList = [
    { id: 1, label: 'I no longer need your service' },
    { id: 2, label: 'I’m not satisfied with the service' },
    { id: 3, label: 'I switched to a different platform' },
    { id: 4, label: 'Other (please specify)' }
];

export const StepSurvey = ({ onSubmit, onCancel }: StepSurveyProps) => {
    const formik = useFormik({
        onSubmit: (values) => {
            onSubmit(values.reason.toString());
        },
        initialValues: {
            reason: 1
        }
    });

    return (
        <div>
            <h2 className="text-2xl font-bold">Delete account</h2>

            <p className="text-sm text-gray-500 mt-2">
                We’re sad to see you go, we would love to get your feedback on what we can improve to provide a better
                service to our users.
            </p>

            <p className="text-base font-bold mt-2">Please tell us why you have decided to delete your account?</p>
            <form>
                <TWRadioGroup
                    className="p-2"
                    onValueChange={(value) => {
                        console.log(value);
                        formik.setFieldValue('reason', +value);
                    }}
                >
                    {radioList.map((item) => (
                        <label key={item.id} className="flex items-center gap-2">
                            <TWRadioGroupItem value={item.id.toString()}></TWRadioGroupItem>
                            <p>{item.label}</p>
                        </label>
                    ))}
                </TWRadioGroup>
                <TextArea
                    disabled={formik.values.reason !== radioList[3].id}
                    rows={3}
                    placeholder="Type your reason..."
                    className="w-full bg-palette-gray-800 mt-4"
                />

                <div className="flex gap-2 mt-4">
                    <TWButton variant="primaryNew" onClick={formik.submitForm}>
                        Next step
                    </TWButton>
                    <TWButton variant="ghost" onClick={() => onCancel()}>
                        Cancel
                    </TWButton>
                </div>
            </form>
        </div>
    );
};
