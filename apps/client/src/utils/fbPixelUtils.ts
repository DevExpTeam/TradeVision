export const setFbclidToLocal = (fbclid = '') => {
    try {
        localStorage.setItem('fbclid', fbclid);
    } catch (error) {
        console.error('Error parsing params from localStorage:', error);
    }

    return null;
};

export const getFbclidFromLocal = (): string | null => {
    try {
        const fbclid = localStorage.getItem('fbclid');
        return fbclid || null;
    } catch (error) {
        console.error('Error parsing params from localStorage:', error);
    }

    return null;
};

export function getFbpFromCookies(): string | null {
    const match = document.cookie.match(/(^| )_fbp=([^;]+)/);
    return match ? match[2] : null;
}
