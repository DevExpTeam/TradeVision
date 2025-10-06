import { clsx } from 'clsx';
import Link from 'next/link';
import { ReactComponent as Logo } from '../../../../public/logo-new.svg';

function PrivacyPolicy() {
    return (
        <div className="w-full min-h-screen bg-gray-950 font-rethink-sans">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/">
                    <Logo />
                </Link>
            </div>
            <div className="relative h-[330px] w-full v-flex justify-center items-center gap-4">
                <span className="text-7xl font-medium max-md:text-5xl">Privacy Policy</span>
                <span className="text-gray-500">Last updated: February 28, 2023</span>
            </div>
            <div
                className={clsx(
                    'py-10 px-4 max-w-[720px] w-full m-auto',
                    '[&_ul]:block [&_ul]:text-sm [&_ul]:mb-4 [&_ul]:text-gray-500 [&_ul]:ml-2! [&_ul]:max-md:text-xs',
                    '[&_li]:ml-4 [&_li]:mb-4',
                    '[&_span]:leading-6 [&_span]:block'
                )}
            >
                <span className="text-2xl font-medium mb-2 max-md:text-xl">Privacy Policy</span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    This privacy notice for AceTrader Inc. doing business as TradeVision (ex-OptionsWatch)
                    (&quot;TradeVision,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;), describes how and why
                    we might collect, store, use, and/or share (&quot;process&quot;) your information when you use our
                    services (&quot;Services&quot;), such as when you:
                </span>
                <ul className="mb-4!">
                    <li>
                        Visit our website at{' '}
                        <a href="https://www.tradevision.io" rel="noreferrer" style={{ color: 'inherit' }}>
                            https://www.tradevision.io
                        </a>
                        , or any website of ours that links to this privacy notice
                    </li>
                    <li>Engage with us in other related ways, including any sales, marketing, or events</li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Questions or concerns? Reading this privacy notice will help you understand your privacy rights and
                    choices. If you do not agree with our policies and practices, please do not use our Services. If you
                    still have any questions or concerns, please contact us at help@tradevision.io.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">1. WHAT INFORMATION DO WE COLLECT?</span>
                <span className="text-xl font-semibold mb-2 text-gray-500 max-md:text-base">
                    Personal information you disclose to us
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short:</strong> We collect personal information that you provide to us.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We collect personal information that you voluntarily provide to us when you register on the
                    Services, express an interest in obtaining information about us or our products and Services, when
                    you participate in activities on the Services, or otherwise when you contact us.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>Personal Information Provided by You.</strong> The personal information that we collect
                    depends on the context of your interactions with us and the Services, the choices you make, and the
                    products and features you use. The personal information we collect may include the following:
                </span>
                <ul>
                    <li>names</li>
                    <li>phone numbers</li>
                    <li>email addresses</li>
                    <li>contact preferences</li>
                    <li>billing addresses</li>
                    <li>debit/credit card numbers</li>
                    <li>mailing addresses</li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>Sensitive Information.</strong> We do not process sensitive information.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>Social Media Login Data.</strong> We may provide you with the option to register with us
                    using your existing social media account details, like your Facebook, Twitter, or other social media
                    account. If you choose to register in this way, we will collect the information described in the
                    section called &quot;HOW DO WE HANDLE YOUR SOCIAL LOGINS?&quot; below.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    All personal information that you provide to us must be true, complete, and accurate, and you must
                    notify us of any changes to such personal information.
                </span>
                <span className="text-xl font-semibold mb-2 text-gray-500 max-md:text-base">
                    Information automatically collected
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: Some information - such as your Internet Protocol (IP) address and/or
                        browser and device characteristics - is collected automatically when you visit our Services.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We automatically collect certain information when you visit, use, or navigate the Services. This
                    information does not reveal your specific identity (like your name or contact information) but may
                    include device and usage information, such as your IP address, browser and device characteristics,
                    operating system, language preferences, referring URLs, device name, country, location, information
                    about how and when you use our Services, and other technical information. This information is
                    primarily needed to maintain the security and operation of our Services, and for our internal
                    analytics and reporting purposes.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Like many businesses, we also collect information through cookies and similar technologies.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">The information we collect includes:</span>
                <ul>
                    <li>
                        <em>Log and Usage Data.</em> Log and usage data is service-related, diagnostic, usage, and
                        performance information our servers automatically collect when you access or use our Services
                        and which we record in log files. Depending on how you interact with us, this log data may
                        include your IP address, device information, browser type, and settings and information about
                        your activity in the Services (such as the date/time stamps associated with your usage, pages
                        and files viewed, searches, and other actions you take such as which features you use), device
                        event information (such as system activity, error reports (sometimes called &quot;crash
                        dumps&quot;), and hardware settings).
                    </li>
                    <li>
                        <em>Device Data.</em> We collect device data such as information about your computer, phone,
                        tablet, or other device you use to access the Services. Depending on the device used, this
                        device data mav include information such as vour IP address (or proxy server), device and
                        application identification numbers, location, browser type, hardware model, Internet service
                        provider and/or mobile carrier, operating system, and system configuration information.
                    </li>
                    <li>
                        <em>Location Data.</em> We collect location data such as information about your device&apos;s
                        location, which can be either precise or imprecise. How much information we collect depends on
                        the type and settings of the device you use to access the Services. For example, we may use GPS
                        and other technologies to collect geolocation data that tells us vour current location (based on
                        vour IP address). You can opt out of allowing us to collect this information either by refusing
                        access to the information or by disabling vour Location setting on our device. However, if vou
                        choose to opt out, you may not be able to use certain aspects of the Services.
                    </li>
                </ul>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">2. HOW DO WE PROCESS YOUR INFORMATION?</span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: We process your information to provide, improve, and administer our
                        Services, communicate with you, for security and fraud prevention, and to comply with law. We
                        may also process your information for other purposes with your consent.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>
                        We process your personal information for a variety of reasons, depending on how you interact
                        with our Services, including:
                    </strong>
                </span>
                <ul>
                    <li>
                        <strong>
                            To facilitate account creation and authentication and otherwise manage user accounts.
                        </strong>{' '}
                        We may process your information so you can create and log in to your account, as well as keep
                        your account in working order.
                    </li>
                    <li>
                        <strong>To send you marketing and promotional communications.</strong> We may process the
                        personal information you send to us for our marketing purposes, if this is in accordance with
                        your marketing preferences. You can opt out of our marketing emails at any time. For more
                        information, see &quot;WHAT ARE YOUR PRIVACY RIGHTS?&quot; below).
                    </li>
                    <li>
                        <strong>To deliver targeted advertising to you.</strong> We may process your information to
                        develop and display personalized content and advertising tailored to your interests, location,
                        and more.
                    </li>
                    <li>
                        <strong>To identify usage trends.</strong> We may process information about how vou use our
                        Services to better understand how they are being used so we can improve them.
                    </li>
                    <li>
                        <strong>To determine the effectiveness of our marketing and promotional campaigns.</strong> We
                        may process your information to better understand how to provide marketing and promotional
                        campaigns that are most relevant to you.
                    </li>
                    <li>
                        <strong>To save or protect an individual&apos;s vital interest.</strong> We may process your
                        information when necessary to save or protect an individual&apos;s vital interest, such as to
                        prevent harm.
                    </li>
                </ul>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    3. WHAT LEGAL BASES DO WE RELY ON TO PROCESS YOUR INFORMATION?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: We only process your personal information when we believe it is
                        necessary and we have a valid legal reason (i.e., legal basis) to do so under applicable law,
                        like with your consent, to comply with laws, to provide you with services to enter into or
                        fulfill our contractual obligations, to protect your rights, or to fulfill our legitimate
                        business interests.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs underline">
                    <em>
                        <strong>If you are located in the EU or UK, this section applies to you.</strong>
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    The General Data Protection Regulation (GDPR and UK GDPR require us to explain the valid legal bases
                    we rely on in order to process your personal information. As such, we may rely on the following
                    legal bases to process your personal information:
                </span>
                <ul>
                    <li>
                        <strong>Consent.</strong> We may process your information if you have given us permission (i.e.,
                        consent) to use your personal information for a specific purpose. You can withdraw your consent
                        at any time.
                    </li>
                    <li>
                        <strong>Legitimate Interests.</strong> We may process your information when we believe it is
                        reasonably necessary to achieve our legitimate business interests and those interests do not
                        outweigh your interests and fundamental rights and freedoms. For example, we may process your
                        personal information for some of the purposes described in order to:
                    </li>
                    <ul>
                        <li>Send users information about special offers and discounts on our products and services</li>
                        <li>Develop and display personalized and relevant advertising content for our users</li>
                        <li>Analyze how our Services are used so we can improve them to engage and retain users</li>
                        <li>Support our marketing activities</li>
                    </ul>
                    <li>
                        <strong>Legal Obligations.</strong> We may process your information where we believe it is
                        necessary for compliance with our legal obligations, such as to cooperate with a law enforcement
                        body or regulatory agency, exercise or defend our legal rights, or disclose your information as
                        evidence in litigation in which we are involved.
                    </li>
                    <li>
                        <strong>Vital Interests.</strong> We may process your information where we believe it is
                        necessary to protect your vital interests or the vital interests of a third party, such as
                        situations involving potential threats to the safety of any person.
                    </li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs underline">
                    <em>
                        <strong>If you are located in Canada, this section applies to you.</strong>
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may process your information if you have given us specific permission (i.e., express consent) to
                    use your personal information for a specific purpose, or in situations where your permission can be
                    inferred (i.e., implied consent). You can withdraw your consent at any time.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    In some exceptional cases, we may be legally permitted under applicable law to process your
                    information without your consent, including, for example:
                </span>
                <ul>
                    <li>
                        If collection is clearly in the interests of an individual and consent cannot be obtained in a
                        timely way
                    </li>
                    <li>For investigations and fraud detection and prevention</li>
                    <li>For business transactions provided certain conditions are met</li>
                    <li>
                        If it is contained in a witness statement and the collection is necessary to assess, process, or
                        settle an insurance claim
                    </li>
                    <li>For identifying injured, ill, or deceased persons and communicating with next of kin</li>
                    <li>
                        If we have reasonable grounds to believe an individual has been, is, or may be victim of
                        financial abuse
                    </li>
                    <li>
                        If it is reasonable to expect collection and use with consent would compromise the availability
                        or the accuracy of the information and the collection is reasonable for purposes related to
                        investigating a breach of an agreement or a contravention of the laws of Canada or a province
                    </li>
                    <li>
                        If disclosure is required to comply with a subpoena, warrant, court order, or rules of the court
                        relating to the production of records
                    </li>
                    <li>
                        If it was produced by an individual in the course of their employment, business, or profession
                        and the collection is consistent with the purposes for which the information was produced
                    </li>
                    <li>If the collection is solely for journalistic, artistic, or literary purposes</li>
                    <li>If the information is publicly available and is specified by the regulations</li>
                </ul>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    4. WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: We may share information in specific situations described in this
                        section and/or with the following categories of third parties.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>Vendors, Consultants, and Other Third-Party Service Providers.</strong> We may share your
                    data with third-party vendors, service providers, contractors, or agents (&quot;third parties&quot;)
                    who perform services for us or on our behalf and require access to such information to do that work.
                    We have contracts in place with our third parties, which are designed to help safeguard your
                    personal information. This means that they cannot do anything with your personal information unless
                    we have instructed them to do it. They will also not share your personal information with any
                    organization apart from us. They also commit to protect the data they hold on our behalf and to
                    retain it for the period we instruct. The categories of third parties we may share personal
                    information with are as follows:
                </span>
                <ul>
                    <li>Payment Processors</li>
                    <li>Sales & Marketing Tools</li>
                    <li>Ad Networks</li>
                    <li>Affiliate Marketing Programs</li>
                    <li>Finance & Accounting Tools</li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We also may need to share your personal information in the following situations:
                </span>
                <ul>
                    <li>
                        <strong>Business Transfers.</strong> We may share or transfer your information in connection
                        with, or during negotiations of, any merger, sale of company assets, financing, or acquisition
                        of all or a portion of our business to another company.
                    </li>
                    <li>
                        <strong>Affiliates.</strong> We may share your information with our affiliates, in which case we
                        will require those affiliates to honor this privacy notice. Affiliates include our parent
                        company and any subsidiaries, joint venture partners, or other companies that we control or that
                        are under common control with us.
                    </li>
                </ul>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    5. DO WE USE COOKIES AND OTHER TRACKING TECHNOLOGIES?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: We may use cookies and other tracking technologies to collect and
                        store your information.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may use cookies and similar tracking technologies (like web beacons and pixels) to access or
                    store information. Specific information about how we use such technologies and how you can refuse
                    certain cookies is set out in our Cookie Notice.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    6. HOW DO WE HANDLE YOUR SOCIAL LOGINS?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: If you choose to register or log in to our Services using a social
                        media account, we may have access to certain information about you.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Our Services offer you the ability to register and log in using your third-party social media
                    account details (like your Facebook or Twitter logins). Where you choose to do this, we will receive
                    certain profile information about you from your social media provider. The profile information we
                    receive may vary depending on the social media provider concerned, but will often include your name,
                    email address, friends list, and profile picture, as well as other information you choose to make
                    public on such a social media platform.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We will use the information we receive only for the purposes that are described in this privacy
                    notice or that are otherwise made clear to you on the relevant Services. Please note that we do not
                    control, and are not responsible for, other uses of your personal information by your third-party
                    social media provider. We recommend that you review their privacy notice to understand how they
                    collect, use, and share your personal information, and how you can set your privacy preferences on
                    their sites and apps.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    7. HOW LONG DO WE KEEP YOUR INFORMATION?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: We keep your information for as long as necessary to fulfill the
                        purposes outlined in this privacy notice unless otherwise required by law.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We will only keep your personal information for as long as it is necessary for the purposes set out
                    in this privacy notice, unless a longer retention period is required or permitted by law (such as
                    tax, accounting, or other legal requirements). No purpose in this notice will require us keeping
                    your personal information for longer than six (6) months past the termination of the user&apos;s
                    account.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    When we have no ongoing legitimate business need to process your personal information, we will
                    either delete or anonymize such information, or, if this is not possible (for example, because your
                    personal information has been stored in backup archives), then we will securely store your personal
                    information and isolate it from any further processing until deletion is possible.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    8. HOW DO WE KEEP YOUR INFORMATION SAFE?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: We aim to protect your personal information through a system of
                        organizational and technical security measures.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We have implemented appropriate and reasonable technical and organizational security measures
                    designed to protect the security of any personal information we process. However, despite our
                    safeguards and efforts to secure your information, no electronic transmission over the Internet or
                    information storage technology can be guaranteed to be 100% secure, so we cannot promise or
                    guarantee that hackers, cybercriminals, or other unauthorized third parties will not be able to
                    defeat our security and improperly collect, access, steal, or modify your information. Although we
                    will do our best to protect your personal information, transmission of personal information to and
                    from our Services is at your own risk. You should only access the Services within a secure
                    environment.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    9. DO WE COLLECT INFORMATION FROM MINORS?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: We do not knowingly collect data from or market to children under 18
                        years of age.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We do not knowingly solicit data from or market to children under 18 years of age. By using the
                    Services, you represent that you are at least 18 or that you are the parent or guardian of such a
                    minor and consent to such minor dependent&apos;s use of the Services. If we learn that personal
                    information from users less than 18 years of age has been collected, we will deactivate the account
                    and take reasonable measures to promptly delete such data from our records. If you become aware of
                    any data we may have collected from children under age 18, please contact us at help@tradevision.io.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">10. WHAT ARE YOUR PRIVACY RIGHTS?</span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: In some regions, such as the European Economic Area (EEA), United
                        Kingdom (UK), and Canada, you have rights that allow you greater access to and control over your
                        personal information. You may review, change, or terminate your account at any time.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    In some regions (like the EEA, UK, and Canada), you have certain rights under applicable data
                    protection laws. These may include the right (i) to request access and obtain a copy of your
                    personal information, (li) to request rectification or erasure; (in) to restrict the processing of
                    your personal information; and (iv) if applicable, to data portability. In certain circumstances,
                    you may also have the right to object to the processing of your personal information. You can make
                    such a request by contacting us by using the contact details provided in the section &quot;HOW CAN
                    YOU CONTACT US ABOUT THIS NOTICE?&quot; below.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We will consider and act upon any request in accordance with applicable data protection laws.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you are located in the EEA or UK and you believe we are unlawfully processing your personal
                    information, you also have the right to complain to your local data protection supervisory
                    authority. You can find their contact details here:{' '}
                    <a
                        href="https://ec.europa.eu/justice/data-protection/bodies/authorities/index_en.htm"
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'inherit' }}
                    >
                        https://ec.europa.eu/justice/data-protection/bodies/authorities/index_en.htm
                    </a>
                    .
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you are located in Switzerland, the contact details for the data protection authorities are
                    available here:{' '}
                    <a
                        href="https://www.edoeb.admin.ch/edoeb/en/home.html"
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'inherit' }}
                    >
                        https://www.edoeb.admin.ch/edoeb/en/home.html
                    </a>
                    .
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>
                        <u>Withdrawing your consent</u>
                    </strong>
                    : If we are relying on your consent to process your personal information, which may be express
                    and/or implied consent depending on the applicable law, you have the right to withdraw your consent
                    at any time. You can withdraw your consent at any time by contacting us by using the contact details
                    provided in the section &quot;HOW CAN YOU CONTACT US ABOUT THIS NOTICE?&quot; below.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    However, please note that this will not affect the lawfulness of the processing before its
                    withdrawal nor, when applicable law allows, will it affect the processing of your personal
                    information conducted in reliance on lawful processing grounds other than consent.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>
                        <u>Opting out of marketing and promotional communications</u>
                    </strong>
                    : You can unsubscribe from our marketing and promotional communications at any time by clicking on
                    the unsubscribe link in the emails that we send, replying &quot;STOP&quot; or
                    &quot;UNSUBSCRIBE&quot; to the SMS messages that we send, or by contacting us using the details
                    provided in the section &quot;HOW CAN YOU CONTACT US ABOUT THIS NOTICE?&quot; below. You will then
                    be removed from the marketing lists. However, we may still communicate with you - for example, to
                    send you service-related messages that are necessary for the administration and use of your account,
                    to respond to service requests, or for other non-marketing purposes.
                </span>
                <span className="text-xl font-semibold mb-2 text-gray-500 max-md:text-base">Account Information</span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you would at any time like to review or change the information in your account or terminate your
                    account, you can:
                </span>
                <ul>
                    <li>Log in to your account settings and update your user account.</li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Upon your request to terminate your account, we will deactivate or delete your account and
                    information from our active databases. However, we may retain some information in our files to
                    prevent fraud, troubleshoot problems, assist with any investigations, enforce our legal terms and/or
                    comply with applicable legal requirements.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <strong>
                        <u>Cookies and similar technologies</u>
                    </strong>
                    : Most Web browsers are set to accept cookies by default. If you prefer, you can usually choose to
                    set your browser to remove cookies and to reject cookies. If you choose to remove cookies or reject
                    cookies, this could affect certain features or services of our Services. To opt out of
                    interest-based advertising by advertisers on our Services visit{' '}
                    <a
                        href="http://www.aboutads.info/choices/"
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'inherit' }}
                    >
                        http://www.aboutads.info/choices/
                    </a>
                    .
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you have questions or comments about your privacy rights, you may email us at
                    privacy@tradevision.io.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">11. CONTROLS FOR DO-NOT-TRACK FEATURES</span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Most web browsers and some mobile operating systems and mobile applications include a Do-Not-Track
                    (&quot;DNT&quot;) feature or setting you can activate to signal your privacy preference not to have
                    data about your online browsing activities monitored and collected. At this stage no uniform
                    technology standard for recognizing and implementing DNT signals has been finalized. As such, we do
                    not currently respond to DNT browser signals or any other mechanism that automatically communicates
                    your choice not to be tracked online. If a standard for online tracking is adopted that we must
                    follow in the future, we will inform you about that practice in a revised version of this privacy
                    notice.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    12. DO CALIFORNIA RESIDENTS HAVE SPECIFIC PRIVACY RIGHTS?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short</strong>: Yes, if you are a resident of California, you are granted specific
                        rights regarding access to your personal information.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    California Civil Code Section 1798.83, also known as the &quot;Shine The Light&quot; law, permits
                    our users who are California residents to request and obtain from us, once a year and free of
                    charge, information about categories of personal information (if any) we disclosed to third parties
                    for direct marketing purposes and the names and addresses of all third parties with which we shared
                    personal information in the immediately preceding calendar year. If you are a California resident
                    and would like to make such a request, please submit your request in writing to us using the contact
                    information provided below.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you are under 18 years of age, reside in California, and have a registered account with Services,
                    you have the right to request removal of unwanted data that you publicly post on the Services. To
                    request removal of such data, please contact us using the contact information provided below and
                    include the email address associated with your account and a statement that you reside in
                    California. We will make sure the data is not publicly displayed on the Services, but please be
                    aware that the data may not be completely or comprehensively removed from all our systems (e.g.,
                    backups, etc.).
                </span>
                <span className="text-xl font-semibold mb-2 text-gray-500 max-md:text-base">CCPA Privacy Notice</span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    The California Code of Regulations defines a &quot;resident&quot; as:
                </span>
                <ul>
                    <li>
                        (1) every individual who is in the State of California for other than a temporary or transitory
                        purpose and
                    </li>
                    <li>
                        (2) every individual who is domiciled in the State of California who is outside the State of
                        California for a temporary or transitory purpose
                    </li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    All other individuals are defined as &quot;non-residents.&quot;
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If this definition of &quot;resident&quot; applies to you, we must adhere to certain rights and
                    obligations regarding your personal information.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    What categories of personal information do we collect?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We have collected the following categories of personal information in the past twelve (12) months:
                </span>
                <table className="max-w-[1000px] mb-4 [&_td]:py-3 [&_td]:text-sm [&_td]:text-gray-500 [&_td]:border-t [&_td]:px-3 [&_th]:text-gray-500 [&_th]:py-4">
                    <thead className="">
                        <tr>
                            <th className="text-left font-medium text-sm">Category</th>
                            <th className="text-left font-medium text-sm">Examples</th>
                            <th className="text-left font-medium text-sm">Collected</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="text-left">A. Identifiers</td>
                            <td className="text-left">
                                Contact details, such as real name, alias, postal address, telephone or mobile contact
                                number, unique personal identifier, online identifier, Internet Protocol address, email
                                address, and account name
                            </td>
                            <td className="text-center">YES</td>
                        </tr>
                        <tr>
                            <td>
                                B. Personal information categories listed in the California Customer Records statute
                            </td>
                            <td>
                                Name, contact information, education, employment, employment history, and financial
                                information
                            </td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>C. Protected classification characteristics under California or federal law</td>
                            <td>Gender and date of birth</td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>D. Commercial information</td>
                            <td>
                                Transaction information, purchase history, financial details, and payment information
                            </td>
                            <td className="text-center">YES</td>
                        </tr>
                        <tr>
                            <td>E. Biometric information</td>
                            <td>Fingerprints and voiceprints</td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>F. Internet or other similar network activity</td>
                            <td>
                                Browsing history, search history, online behavior, interest data, and interactions with
                                our and other websites, applications, systems, and advertisements
                            </td>
                            <td className="text-center">YES</td>
                        </tr>
                        <tr>
                            <td>G. Geolocation data</td>
                            <td>Device location</td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>G. Geolocation data</td>
                            <td>Device location</td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>H. Audio, electronic, visual, thermal, olfactory, or similar information</td>
                            <td>
                                Images and audio, video or call recordings created in connection with our business
                                activities
                            </td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>I. Professional or employment-related information</td>
                            <td>
                                Business contact details in order to provide you our Services at a business level or job
                                title, work history, and professional qualifications if you apply for a job with us
                            </td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>J. Education Information</td>
                            <td>Student records and directory information</td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr>
                            <td>K. Inferences drawn from other personal information</td>
                            <td>
                                Inferences drawn from any of the collected personal information listed above to create a
                                profile or summary about, for example, an individual&apos;s preferences and
                                characteristics
                            </td>
                            <td className="text-center">NO</td>
                        </tr>
                        <tr className="">
                            <td>L. Sensitive Personal Information</td>
                            <td></td>
                            <td className="text-center">NO</td>
                        </tr>
                    </tbody>
                </table>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may also collect other personal information outside of these categories through instances where
                    you interact with us in person, online, or by phone or mail in the context of:
                </span>
                <ul>
                    <li>Receiving help through our customer support channels;</li>
                    <li>Participation in customer surveys or contests; and</li>
                    <li>Facilitation in the delivery of our Services and to respond to your inquiries.</li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <strong>How do we use and share your personal information?</strong>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    AceTrader Inc. collects and shares your personal information through:
                </span>
                <ul>
                    <li>Targeting cookies/Marketing cookies</li>
                    <li>Social media cookies</li>
                    <li>Beacons/Pixels/Tags</li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    More information about our data collection and sharing practices can be found in this privacy
                    notice.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    You may contact us by email at help@tradevision.io, or by referring to the contact details at the
                    bottom of this document.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you are using an authorized agent to exercise your right to opt out we may deny a request if the
                    authorized agent does not submit proof that they have been validly authorized to act on your behalf
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-4">
                    <strong>Will your information be shared with anyone else?</strong>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may disclose your personal information with our service providers pursuant to a written contract
                    between us and each service provider. Each service provider is a for-profit entity that processes
                    the information on our behalf, following the same strict privacy protection obligations mandated by
                    the CPA.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may use your personal information for our own business purposes, such as for undertaking internal
                    research for technological development and demonstration. This is not considered to be
                    &quot;selling&quot; of vour personal information.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    AceTrader Inc. has not sold or shared any personal information to third parties for a business or
                    commercial purpose in the preceding twelve (12) months. AceTrader Inc. has disclosed the following
                    categories of personal information to third parties for a business or commercial purpose in the
                    preceding twelve (12) months:
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    The categories of third parties to whom we disclosed personal information for a business or
                    commercial purpose can be found under &quot;WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL
                    INFORMATION?&quot;
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-4">
                    <strong>Your rights with respect to your personal data</strong>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Right to request deletion of the data - Request to delete</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    You can ask for the deletion of your personal information. If you ask us to delete your personal
                    information, we will respect your request and delete your personal information, subject to certain
                    exceptions provided by law, such as (but not limited to) the exercise by another consumer of his or
                    her right to free speech, our compliance requirements resulting from a legal obligation, or any
                    processing that may be required to protect against illegal activities.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Right to be informed - Request to know</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Depending on the circumstances, you have a right to know:
                </span>
                <ul>
                    <li>whether we collect and use your personal information;</li>
                    <li>the categories of personal information that we collect;</li>
                    <li>the purposes for which the collected personal information is used;</li>
                    <li>whether we sell or share personal information to third parties;</li>
                    <li>
                        the categories of personal information that we sold, shared, or disclosed for a business
                        purpose;
                    </li>
                    <li>
                        the categories of third parties to whom the personal information was sold, shared, or disclosed
                        for a business purpose;
                    </li>
                    <li>
                        the business or commercial purpose for collecting, selling, or sharing personal information; and
                    </li>
                    <li>the specific pieces of personal information we collected about you.</li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    In accordance with applicable law, we are not obligated to provide or delete consumer information
                    that is de-identified in response to a consumer request or to re-identify individual data to verify
                    a consumer request.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Right to Non-Discrimination for the Exercise of a Consumer&apos;s Privacy Rights</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We will not discriminate against you if you exercise your privacy rights.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Right to Limit Use and Disclosure of Sensitive Personal Information</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We do not process consumer&apos;s sensitive personal information.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Verification process</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Upon receiving your request, we will need to verify your identity to determine you are the same
                    person about whom we have the information in our system.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    These verification efforts require us to ask you to provide information so that we can match it with
                    information you have previously provided us. For instance, depending on the type of request you
                    submit, we may ask you to provide certain information so that we can match the information you
                    provide with the information we already have on file, or we may contact you through a communication
                    method (e.g., phone or email) that you have previously provided to us.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may also use other verification methods as the circumstances dictate.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We will only use personal information provided in your request to verify your identity or authority
                    to make the request. To the extent possible, we will avoid requesting additional information from
                    you for the purposes of verification. However, if we cannot verify your identity from the
                    information already maintained by us, we may request that you provide additional information for the
                    purposes of verifying your identity and for security or fraud-prevention purposes. We will delete
                    such additionally provided information as soon as we finish verifying you.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Other privacy rights</u>
                </span>
                <ul>
                    <li>You may object to the processing of your personal information.</li>
                    <li>
                        You may request correction of your personal data if it is incorrect or no longer relevant, or
                        ask to restrict the processing of the information.
                    </li>
                    <li>
                        You can designate an authorized agent to make a request under the CCPA on your behalf. We may
                        deny a request from an authorized agent that does not submit proof that they have been validly
                        authorized to act on your behalf in accordance with the CPA.
                    </li>
                    <li>
                        You may request to opt out from future selling or sharing of your personal information to third
                        parties. Upon receiving an opt-out request, we will act upon the request as soon as feasibly
                        possible, but no later than fifteen (15) days from the date of the request submission.
                    </li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    To exercise these rights, you can contact us by email at help@tradevision.io, or by referring to the
                    contact details at the bottom of this document. If you have a complaint about how we handle your
                    data, we would like to hear from you.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    13. DO VIRGINIA RESIDENTS HAVE SPECIFIC PRIVACY RIGHTS?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short:</strong> Yes, if you are a resident of Virginia, you may be granted specific
                        rights regarding access to and use of your personal information.
                    </em>
                </span>
                <span className="text-xl font-semibold mb-2 text-gray-500 max-md:text-base">
                    Virginia CDPA Privacy Notice
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Under the Virginia Consumer Data Protection Act (CDPA):
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    &quot;Consumer&quot; means a natural person who is a resident of the Commonwealth acting only in an
                    individual or household context. It does not include a natural person acting in a commercial or
                    employment context.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    &quot;Personal data&quot; means any information that is linked or reasonably linkable to an
                    identified or identifiable natural person. &quot;Personal data&quot; does not include de-identified
                    data or publicly available information.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    &quot;Sale of personal data&quot; means the exchange of personal data for monetary consideration.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If this definition &quot;consumer&quot; applies to you, we must adhere to certain rights and
                    obligations regarding your personal data.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Your rights with respect to your personal data</u>
                </span>
                <ul>
                    <li>Right to be informed whether or not we are processing your personal data</li>
                    <li>Right to access vour personal data</li>
                    <li>Right to correct inaccuracies in your personal data</li>
                    <li>Right to request deletion of your personal data</li>
                    <li>Right to obtain a copy of the personal data you previously shared with us</li>
                    <li>
                        Right to opt out of the processing of your personal data if it is used for targeted advertising,
                        the sale of personal data, or profiling in furtherance of decisions that produce legal or
                        similarly significant effects (&quot;profiling&quot;)
                    </li>
                </ul>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    AceTrader Inc. has not sold any personal data to third parties for business or commercial purposes.
                    AceTrader Inc. will not sell personal data in the future belonging to website visitors, users, and
                    other consumers.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Exercise your rights provided under the Virginia CDPA</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    More information about our data collection and sharing practices can be found in this privacy
                    notice.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    You may contact us by email at privacy@tradevision.io, or by referring to the contact details at the
                    bottom of this document.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you are using an authorized agent to exercise your rights, we may deny a request if the
                    authorized agent does not submit proof that they have been validly authorized to act on your behalf.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Verification process</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may request that you provide additional information reasonably necessary to verify you and your
                    consumer&apos;s request. If you submit the request through an authorized agent, we may need to
                    collect additional information to verify your identity before processing your request.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Upon receiving your request, we will respond without undue delay, but in all cases, within
                    forty-five (45) days of receipt. The response period may be extended once by forty-five (45)
                    additional days when reasonably necessary. We will inform you of any such extension within the
                    initial 45-day response period, together with the reason for the extension.
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs pt-2">
                    <u>Right to appeal</u>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If we decline to take action regarding your request, we will inform you of our decision and
                    reasoning behind it. If you wish to appeal our decision, please email us at privacy@tradevision.io.
                    Within sixty (60) days of receipt of an appeal, we will inform you in writing of any action taken or
                    not taken in response to the appeal, including a written explanation of the reasons for the
                    decisions. If your appeal if denied, you may contact the Attorney General to{' '}
                    <a
                        href="https://www.oag.state.va.us/consumer-protection/index.php/file-a-complaint"
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'inherit' }}
                    >
                        submit a complaint
                    </a>
                    .
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">14. DO WE MAKE UPDATES TO THIS NOTICE?</span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    <em>
                        <strong>In Short:</strong> Yes, we will update this notice as necessary to stay compliant with
                        relevant laws.
                    </em>
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    We may update this privacy notice from time to time. The updated version will be indicated by an
                    updated &quot;Revised&quot; date and the updated version will be effective as soon as it is
                    accessible. If we make material changes to this privacy notice, we may notify you either by
                    prominently posting a notice of such changes or by directly sending you a notification. We encourage
                    you to review this privacy notice frequently to be informed of how we are protecting your
                    information.
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl">
                    15. HOW CAN YOU CONTACT US ABOUT THIS NOTICE?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    If you have questions or comments about this notice, you may email us at help@tradevision.io or by
                    post to:
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    AceTrader Inc.
                    <br />
                    1405 Dewar Dr. #1227
                    <br />
                    Rock Springs, WY 82901
                    <br />
                    United States
                </span>
                <span className="text-2xl font-medium mb-2 max-md:text-xl ">
                    16. HOW CAN YOU REVIEW, UPDATE, OR DELETE THE DATA WE COLLECT FROM YOU?
                </span>
                <span className="text-sm text-gray-500 mb-4 max-md:text-xs">
                    Based on the applicable laws of your country, you may have the right to request access to the
                    personal information we collect from you, change that information, or delete it. To request to
                    review, update, or delete your personal information, please email privacy@tradevision.io.
                </span>
            </div>
        </div>
    );
}

export default PrivacyPolicy;
