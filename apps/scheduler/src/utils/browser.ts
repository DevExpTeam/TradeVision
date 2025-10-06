import { chromium } from 'playwright';
import { getProxy } from './get-proxy';

export const makeBrowserAndContext = async () => {
    const proxy = getProxy();
    const proxyUrl = `http://${proxy.proxyHost}:${proxy.proxyPort}`;
    const browser = await chromium.launch({
        headless: true,
        proxy: {
            server: proxyUrl,
            username: proxy.proxyUsername,
            password: proxy.proxyPass
        }
    });
    const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:109.0) Gecko/20100101 Firefox/109.0'
    });
    return { browser, context };
};
