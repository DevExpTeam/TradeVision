const path = require('path');
const {NxAppWebpackPlugin} = require("@nx/webpack/app-plugin");

module.exports = {
    context: path.resolve(__dirname, 'apps/bot-faq-assistant'),
    output: {
        path: path.join(__dirname, '.nest')
    },
    plugins: [
        new NxAppWebpackPlugin({
            target: 'node',
            compiler: 'tsc',
            main: './src/main.ts',
            tsConfig: './tsconfig.app.json',
            optimization: false,
            outputHashing: 'none',
            generatePackageJson: true
        })
    ]
};
