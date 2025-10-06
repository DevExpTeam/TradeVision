import Document, { Head, Html, Main, NextScript } from 'next/document';
import Script from 'next/script';

export default class MyDocument extends Document {
    render() {
        return (
            <Html lang="en">
                <Head>
                    <link
                        rel="stylesheet"
                        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap"
                    />
                    <Script
                        type="text/javascript"
                        src="https://app.termly.io/embed.min.js"
                        data-auto-block="on"
                        data-website-uuid="2494c0ef-1f55-4dae-ac8c-ab61877ed300"
                    />
                </Head>
                <body>
                    <Main />
                    <NextScript />
                </body>
            </Html>
        );
    }
}
