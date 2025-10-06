export function getFrontEndHost(env?: string) {
    if (env === 'sandbox') {
        return 'https://optionswatch-next-sandbox.herokuapp.com';
    } else if (env === 'development') {
        return 'http://localhost:3000';
    } else {
        return 'https://www.tradevision.io';
    }
}
