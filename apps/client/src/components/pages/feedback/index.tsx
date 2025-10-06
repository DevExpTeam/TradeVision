'use client'; // NextJS 13 requires this. Remove if you are using NextJS 12 or lower
import { useEffect } from 'react';
import Script from 'next/script';

const FeaturebaseFeedbackPage = () => {
    useEffect(() => {
        const win = window as any;

        if (typeof win.Featurebase !== 'function') {
            win.Featurebase = function () {
                // eslint-disable-next-line prefer-rest-params
                (win.Featurebase.q = win.Featurebase.q || []).push(arguments);
            };
        }
        win.Featurebase('embed', {
            /* Required */
            organization: 'tradevision', // Replace this with your organization name, copy-paste the subdomain part from your Featurebase workspace url (e.g. https://*yourorg*.featurebase.app)

            /* Optional */
            basePath: null, // Sync urls between your website & our embed. Example: '/feedback'. Refer to the url synchronizing section below to learn more.

            // Aesthetic or Display
            theme: 'dark', // options: light [default], dark. Remove for auto.
            initialPage: 'Roadmap', // options: Board [default], Changelog, Roadmap, Help
            hideMenu: false, // Hides the top navigation bar
            hideLogo: true, // Hides the logo in the top navigation bar & leaves the Sign In button visible.

            filters: null, // Default filters to apply to the board view. Copy the filters from the URL when you have the filters you want selected. Example: 'b=63f827df2d62cb301468aac4&sortBy=upvotes:desc'
            jwtToken: null, // Automatically sign in a user with a JWT token. See the JWT section below.
            metadata: null, // Attach session-specific metadata to feedback. Refer to the advanced section for the details: https://help.featurebase.app/en/articles/3774671-advanced#7k8iriyap66
            locale: 'en' // Change the language, view all available languages from https://help.featurebase.app/en/articles/8879098-using-featurebase-in-my-language
        });
    }, []);

    return (
        <>
            <Script src="https://do.featurebase.app/js/sdk.js" id="featurebase-sdk" />
            <div data-featurebase-embed></div>
        </>
    );
};

export default FeaturebaseFeedbackPage;
