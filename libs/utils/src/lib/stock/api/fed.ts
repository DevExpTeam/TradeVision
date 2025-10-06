import { ServerEndpoint } from '@optionswatch/common';
import { FedInterestRateResponse } from '@optionswatch/common';
import { checkEnvConfig, convertEpochToDateString } from '../../common';
import { callApi, getEndpointUrl } from '../../request';

export async function getInterestRate(envConfig: { [key: string]: any }): Promise<{ interestRate: number }> {
    const checkedEnvConfig = checkEnvConfig(envConfig, [{ key: 'defaultTbillInterestRate', type: 'number' }]) as {
        defaultTbillInterestRate: number;
    };

    const threeMonthsAgoEpoch = convertEpochToDateString({
        slashOrDash: 'dash',
        shift: -90 * 24 * 3600
    });
    const url = getEndpointUrl({
        baseUrl: 'https://api.fiscaldata.treasury.gov',
        endpoint: ServerEndpoint.FED_INTEREST_RATE,
        query: {
            filter: `record_date:gt:${threeMonthsAgoEpoch},security_desc:eq:Treasury%20Bills`,
            fields: 'record_date,avg_interest_rate_amt',
            sort: '-record_date',
            'page[number]': '1',
            'page[size]': '1'
        }
    });
    const response = await callApi<FedInterestRateResponse>({
        url,
        requireAuth: false,
        numRetries: 2,
        timeout: 1000
    });
    const defaultRate = checkedEnvConfig.defaultTbillInterestRate;
    if (!response?.data?.data || response.data.data.length === 0) {
        return { interestRate: defaultRate };
    }
    try {
        const interestRate = parseFloat(response.data.data[0].avg_interest_rate_amt) / 100;
        if (isNaN(interestRate)) {
            return { interestRate: defaultRate };
        }
        return { interestRate };
    } catch (e) {
        return { interestRate: defaultRate };
    }
}
