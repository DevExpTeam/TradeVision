import { config as configuration } from '@optionswatch/shared';

const envConfig = configuration();

export function getProxy() {
    const proxyHost = envConfig.proxyHostList[Math.floor(Math.random() * envConfig.proxyHostList.length)];
    const proxyPort = envConfig.proxyPort;
    const proxyUsername = envConfig.proxyUserName;
    const proxyPass = envConfig.proxyPassword;
    const proxyFullAddress = `${proxyUsername}:${proxyPass}@${proxyHost}:${proxyPort}`;
    if (!proxyHost || !proxyPort || !proxyUsername || !proxyPass) {
        throw new Error(`${proxyFullAddress} is invalid !`);
    }
    console.log(`Using Proxy ${proxyFullAddress}`);

    return {
        proxyPort,
        proxyHost,
        proxyUsername,
        proxyPass
    };
}
