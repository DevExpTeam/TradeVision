import * as Sentry from '@sentry/nextjs';
import { NextApiRequest, NextApiResponse } from 'next';

// about error level https://docs.sentry.io/platforms/javascript/usage/set-level/
// we use `error level` to distinguish `level`
export enum ErrorLevel {
    // Chart = 'Chart error',
    Api = 'Api error',
    Swr = 'Swr error',
    Auth = 'Auth error',
    SignIn = 'SignIn error',
    Page = 'Page error'
    // Pay = 'Pay error'
}

export const ErrorLevelTag = 'CRITICAL';

export function captureApiException(e: any, url: string, options?: RequestInit) {
    Sentry.captureException(e, (scope) => {
        scope.setTags({ [ErrorLevelTag]: ErrorLevel.Api, url });
        scope.setExtra('data', { options });

        return scope;
    });
}

export function captureSwrException(e: any, url: string, options?: RequestInit) {
    Sentry.captureException(e, (scope) => {
        scope.setTags({ [ErrorLevelTag]: ErrorLevel.Swr, url });
        scope.setExtra('data', { options });

        return scope;
    });
}

export function captureAuthException(e: any, req: NextApiRequest, res: NextApiResponse) {
    Sentry.captureException(e, (scope) => {
        scope.setTags({ [ErrorLevelTag]: ErrorLevel.Auth });
        scope.setExtra('data', { req, res });

        return scope;
    });
}

export function captureSignInException(e: any, email: string) {
    Sentry.captureException(e, (scope) => {
        scope.setTags({ [ErrorLevelTag]: ErrorLevel.SignIn });
        scope.setExtra('data', { email });

        return scope;
    });
}
