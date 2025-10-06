import { l, LogType } from '@optionswatch/common';
import { sleep } from '@optionswatch/utils';
import { Browser as Chromium, Cookie, Page } from 'playwright';
import { makeBrowserAndContext } from '../../utils';

export const getXsrfToken = (cookies: Cookie[]) => {
    const { value: xsrfToken } = cookies.find((c) => c.name === 'XSRF-TOKEN');
    return xsrfToken;
};

export default class BarChartBrowser {
    browser?: Chromium;
    cookies?: Cookie[];

    close() {
        if (this.browser) return this.browser.close();
    }

    clearCookies() {
        this.cookies = undefined;
    }

    async assignCookies(page: Page) {
        let cookies = await page.context().cookies();
        let attempts = 0;
        const MAX_ATTEMPTS = 5;
        while (!cookies && attempts < MAX_ATTEMPTS) {
            cookies = await page.context().cookies();
            sleep(2000);
            attempts++;
        }
        const xsrfToken = getXsrfToken(cookies);
        if (xsrfToken) {
            this.cookies = cookies;
        } else {
            throw new Error('XSRF-TOKEN not found in cookies');
        }
    }

    async getCookies() {
        l(LogType.SCRAPER, 'GETTING COOKIES ...');
        if (this.cookies) return this.cookies;

        let attempts = 0;
        const MAX_ATTEMPTS = 3;
        while (attempts <= MAX_ATTEMPTS) {
            try {
                const { browser, context } = await makeBrowserAndContext();
                this.browser = browser;
                const page = await context.newPage();
                await this.login(page);
                await this.assignCookies(page);
                await this.close();
                l(LogType.SCRAPER, 'GOT COOKIES SUCCESSFULLY !');
                return this.cookies;
            } catch (e) {
                this.clearCookies();
                await this.close();
                if (attempts >= MAX_ATTEMPTS) {
                    throw new Error(`COOKIES FINAL ATTEMPT #${attempts} FAILED: ${e}`);
                }
                attempts++;
                l(LogType.SCRAPER, `COOKIES ATTEMPT #${attempts} FAILED: ${e}`);
            }
        }
    }

    async login(page: Page) {
        l(LogType.SCRAPER, 'LOGGING INTO BARCHART ...');
        await page.goto('https://www.barchart.com/login', {
            timeout: 600 * 1000
        });
        l(LogType.SCRAPER, 'WAITING FOR SELECTOR ...');
        await page.waitForSelector('input[name="password"]', {
            timeout: 600 * 1000
        });
        const emailInputElement = await page.$('input[name="email"]');
        const passwordInputElement = await page.$('input[name="password"]');
        l(LogType.SCRAPER, 'LOGIN PAGE LOAD SUCCESSFULLY !');

        const barchartUsername = process.env.BARCHART_USERNAME;
        const barchartPassword = process.env.BARCHART_PASSWORD;
        if (!barchartUsername || !barchartPassword) {
            throw new Error(
                `Barchart username or password not defined! Username: [${barchartUsername}] Password: [${barchartPassword}]`
            );
        }
        await emailInputElement.fill(barchartUsername);
        await passwordInputElement.fill(barchartPassword);
        await passwordInputElement.press('Enter');

        l(LogType.SCRAPER, 'LOGGED INTO BARCHART !');
    }
}
