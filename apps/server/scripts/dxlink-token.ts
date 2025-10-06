/** Dependencies */
import CryptoJS from 'crypto-js';

/**
 * @description Generate dxFeed API Self-Signed Token
 */
export const createAuthToken = (secret, issuer, session, message, days) => {
    try {
        const notBeforeTime = '';
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + days);
        const expirationTime = expirationDate.getTime();
        const issuedAtTime = Date.now();

        const payload = [issuer, session, notBeforeTime, expirationTime, issuedAtTime, message].join(',');

        const encodedPayload = Buffer.from(encodeURI(payload)).toString('base64').split('=')[0];

        const hash = CryptoJS.HmacSHA256(encodedPayload, encodeURI(secret));

        const signature = CryptoJS.enc.Base64.stringify(hash).split('=')[0].replace(/\+/g, '-').replace(/\//g, '_');

        return `${encodedPayload}.${signature}`;
    } catch (err) {
        return Promise.reject(err);
    }
};

console.log(createAuthToken('DXFEED_SECRET', 'acetrader', 'prod', 'test', 10));
