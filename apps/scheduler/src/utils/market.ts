import moment from 'moment';
import 'moment-timezone';

export function isMarketOpened() {
    const timeNow = moment().tz('America/New_York');
    const hour = timeNow.hour();
    const minute = timeNow.minute();
    let marketOpen = true;

    if (1 <= timeNow.weekday() && timeNow.weekday() <= 5 && 9 <= hour && hour <= 16) {
        if (hour === 16 && minute >= 5) {
            marketOpen = false;
        }
    } else {
        marketOpen = false;
    }

    console.log(`NYC TIME NOW: ${hour}:${minute}. MARKET OPEN: ${marketOpen}`);
    return marketOpen;
}
