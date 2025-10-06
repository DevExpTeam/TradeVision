import { StatusCodes } from 'http-status-codes';

export const DEFAULT_PROXY_TIMEOUT_MS = 20000;
export const NON_RETRY_STATUSES = [StatusCodes.FORBIDDEN, StatusCodes.NOT_FOUND, StatusCodes.BAD_REQUEST];
export const USER_AGENT_HEADER = {
    'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/102.0.0.0 Safari/537.36'
};

export enum REQUEST_STATUS {
    Success = 'success',
    Error = 'error'
}
