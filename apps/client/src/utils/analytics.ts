import mixpanel from 'mixpanel-browser';

export const trackCTAClick = (placement: string, buttonText: string) => {
    mixpanel.track('Landing Page CTA Click', {
        placement,
        button_text: buttonText
    });
};
