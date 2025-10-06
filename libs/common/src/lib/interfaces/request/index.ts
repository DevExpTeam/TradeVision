import { StatusCodes } from 'http-status-codes';

export interface RequestArgs {
    url: string;
    headers?: { [key: string]: string };
    body?: object;
    method?: 'POST' | 'GET' | 'DELETE' | 'PUT' | 'PATCH';
    numRetries?: number;
    timeout?: number;
    returnText?: boolean;
    bearerToken?: string;
    requireAuth: boolean;
}

export interface GenericResponse<T> {
    status: StatusCodes;
    data?: T;
    text?: string;
    error?: string;
}
