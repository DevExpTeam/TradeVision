import { DxFeedData, UnusualTradeType } from './types/data';
import { config } from '@optionswatch/shared';
import {
    composeDxFeedOptions,
    getClosestStrike,
    getDxFeedOptionDetails,
    getDxFeedStrikes
} from '@optionswatch/utils';
import Redis from 'ioredis';
import { Feed, EventType } from '@dxfeed/api';

const envConfig = config();

const parseSalesCondition = (sc: string): UnusualTradeType => {
    const canceledRegex = /[EG]/;
    const darkPoolCodes = /[tu]/;
    const sweepCodes = /[Sbd]/;
    if (canceledRegex.test(sc)) {
        return UnusualTradeType.CANCELED;
    } else if (darkPoolCodes.test(sc)) {
        return UnusualTradeType.DARK_POOL;
    } else if (sweepCodes.test(sc)) {
        return UnusualTradeType.SWEEP;
    } else {
        return UnusualTradeType.OTHER;
    }
};

const getAtmCombinedIv = async (args: {
    ticker: string;
    expirationDate: string;
    lastPrice: number;
    redis: Redis;
    feed: Feed;
    url: string;
}) => {
    const { dxFeedUserName, dxFeedPassword } = envConfig;
    const { ticker, expirationDate, redis, lastPrice, feed, url } = args;
    const strikes = await getDxFeedStrikes({
        redis,
        ticker,
        expirationDate,
        username: dxFeedUserName,
        password: dxFeedPassword
    });
    const { strike: closestStrike } = getClosestStrike({ query: lastPrice, allAvailableStrikes: strikes });
    const atmPutOption = composeDxFeedOptions({ ticker, expirationDate, contractType: 'P', strike: closestStrike });
    const atmCallOption = composeDxFeedOptions({ ticker, expirationDate, contractType: 'C', strike: closestStrike });
    const detailsArr = await getDxFeedOptionDetails({
        feed,
        url,
        optionSymbolArr: [atmPutOption, atmCallOption],
        selectedEventTypes: [EventType.Greeks]
    });
    const ivSum = detailsArr.map((x) => x.iv).reduce((sum, num) => sum + num, 0);
    return ivSum / 2 || 0.1;
};

// {"us":"ETSY","up":66.72,"s":".ETSY240412P65","clp":"P","e":20240412,"st":65.0,"m":100.0,"p":0.92,"sz":4.0,"bp":0.89,"ap":0.92,"sc":"I","dv":656.0,"oi":210.0,"t":1712254795157}
const parseUnusualTrade = async (data: DxFeedData) => {
    const { us, up, s, clp, e, st, p, sz, bp, ap, sc, dv, oi, t } = data;
    const ticker = us;
    const underlyingPrice = up;
    const optionSymbol = s;
    const contractType = clp;
    const expirationDate = e;
    const strike = st;
    const optionPrice = p;
    const size = sz;
    const bidPrice = bp;
    const askPrice = ap;
    const tradeType = parseSalesCondition(sc);
    const dayVolume = dv;
    const openInterest = oi;
    const timestamp = t;
};
