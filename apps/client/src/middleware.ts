import { ClientRoutes } from '@optionswatch/common';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { AuthMethods } from './constants/firebaseConstants';

export async function middleware(request: NextRequest) {
    if (request.nextUrl.pathname === '/') {
        const queryString = request.nextUrl.search;
        const userAgent = request.headers.get('user-agent')?.toLowerCase();

        const baseLoggedInUrl = userAgent?.includes('mobile') ? ClientRoutes.SCREENER_URL : ClientRoutes.TRENDS_AI;

        const firebaseToken = request.cookies.get('firebaseToken')?.value;
        const authMethod = request.cookies.get('authMethod')?.value;
        switch (authMethod) {
            case AuthMethods.signUpWithCreds: {
                const url = new URL(ClientRoutes.SURVEY, request.url);
                const response = NextResponse.redirect(url, {
                    status: 303
                });
                response.cookies.set({
                    name: 'authMethod',
                    value: '',
                    path: '/',
                    expires: new Date('Thu, 01 Jan 1970 00:00:00 GMT')
                });
                return response;
            }
            case AuthMethods.signUpWithProvider: {
                const url = new URL(ClientRoutes.SURVEY, request.url);
                const response = NextResponse.redirect(url, {
                    status: 303
                });
                response.cookies.set({
                    name: 'authMethod',
                    value: '',
                    path: '/',
                    expires: new Date('Thu, 01 Jan 1970 00:00:00 GMT')
                });
                return response;
            }
            default:
                if (firebaseToken) {
                    const url = new URL(baseLoggedInUrl, request.url);
                    if (queryString) url.search = queryString;
                    return NextResponse.redirect(url, {
                        status: 303
                    });
                }
        }
    }
    if (request.nextUrl.pathname === '/tutorials/') {
        if (process.env.NEXT_PUBLIC_TUTORIALS_ENABLED !== 'true') {
            const url = new URL(ClientRoutes.BASE_URL, request.url);
            return NextResponse.redirect(url);
        }
    }
    return NextResponse.next();
}

export const config = {
    matcher: ['/', '/tutorials']
};
