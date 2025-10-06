import { Request, chromium } from 'playwright';

type SgRequestPayload = { url?: string; headers?: { [key: string]: string } };

async function checkRequest(req: Request, requestPayload: SgRequestPayload) {
    const url = req.url();
    if (url.includes('equities?')) {
        console.log(`${req.method()}: ${req.url()}`);
        const headers = await req.allHeaders();
        requestPayload['url'] = url;
        requestPayload['headers'] = headers;
    }
}

async function bootstrap() {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:109.0) Gecko/20100101 Firefox/109.0'
    });
    const page = await context.newPage();
    const requestPayload: SgRequestPayload = {};
    page.on('request', async (req) => await checkRequest(req, requestPayload));
    console.log('LOGGING IN ...');
    await page.goto('https://dashboard.spotgamma.com/login', { timeout: 600 * 1000 });
    const userNameId = '#login-username';
    const passwordId = '#login-password';
    await page.waitForSelector(userNameId, { timeout: 600 * 1000 });
    const userNameInputElement = await page.$(userNameId);
    const passwordInputElement = await page.$(passwordId);
    const username = process.env.SG_USERNAME;
    const password = process.env.SG_PASSWORD;
    if (!username || !password) {
        throw new Error(`Username or Password not defined! Username: [${username}] Password: [${password}]`);
    }
    await userNameInputElement.fill(username);
    await passwordInputElement.fill(password);
    await passwordInputElement.press('Enter');
    await page.waitForLoadState('networkidle');
    console.log('LOGGED IN ...');
    await page.goto('https://dashboard.spotgamma.com/equityhub', { timeout: 600 * 1000 });
    await page.waitForLoadState('networkidle');

    console.log('LANDED ON EQUITY PAGE ...');
    console.log(JSON.stringify(requestPayload, null, 2));
    console.log('MAKING REQUEST...');
    const response = await fetch(requestPayload.url, { headers: requestPayload.headers });
    const payload = await response.json();
    console.log(JSON.stringify(payload[0]));
    process.exit(0);
}

// nx run-script server --name=spotGamma
bootstrap();
