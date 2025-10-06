import Page from '@optionswatch/client/components/layout/page';
import Image from 'next/image';

function ContactUs() {
    // const [isSuccess, setIsSuccess] = useState(false);
    // const [loading, setLoading] = useState(false);
    // const session = useSession();
    // const [error, setError] = useState(false);
    // const [value, setValue] = useState('');

    // const { userId } = useSession();

    // const handleSubmit = async () => {
    //     if (!value) {
    //         setError(true);
    //         return;
    //     }

    //     setLoading(true);
    //     const url = getEndpointUrl({ endpoint: ServerEndpoint.SEND_SUPPORT_EMAIL });

    //     const payload = await callApi({
    //         url,
    //         method: 'POST',
    //         body: { user_id: userId, content: value },
    //         requireAuth: false
    //     });

    //     if (!payload?.error) {
    //         setLoading(false);
    //         setIsSuccess(true);
    //         setValue('');
    //     }
    // };

    return (
        <Page title="Contact Us" className="bg-gray-950 v-flex items-center gap-20">
            <div className="v-flex items-center">
                <span className="text-5xl mt-24 font-rethink-sans font-medium">Contact Us</span>
                <span className="text-gray-500 font-rethink-sans mt-4">
                    Please share with us your feedback. We would love to hear from you! We aim to reply to you within a
                    few days.
                </span>
            </div>

            {/* <div className="v-flex gap-2 w-[500px]">
                <span className="text-gray-500">
                    <span className="text-sm mr-3">Email:</span>
                    <span className="">{session?.session?.user?.email}</span>
                </span>
                <textarea placeholder="How can we help?" value={value} onChange={(e) => setValue(e.target.value)} />
                <TWButton variant="primaryNew" className="w-32 mx-auto" onClick={handleSubmit}>
                    {loading ? <Spinner /> : 'Send'}
                </TWButton>
                {error && <span className="text-negative text-sm text-center">Please enter a valid message.</span>}
                {isSuccess && (
                    <span className="text-positive text-sm text-center">
                        Success! your message has been sent to support.
                    </span>
                )}
            </div> */}

            <div className="v-flex items-center gap-4">
                <span className="font-rethink-sans text-2xl">Chat with us online:</span>
                <Image
                    priority
                    src="/images/chat_widget_instruction.png"
                    alt="Click widget on bottom left"
                    width={354}
                    height={290}
                />
            </div>
        </Page>
    );
}

export default ContactUs;
