import _ from 'lodash';
// import moment from 'moment';
import moment from 'moment-timezone';

export const getIsTradingDay = () => {
    const timeNow = moment.tz('America/New_York');
    const dayOfWk = timeNow.day();
    return _.inRange(dayOfWk, 1, 5);
};

export const getEpochWithinTradingHours = () => {
    const timeNow = moment.tz('America/New_York');
    const isTradingHour = _.inRange(timeNow.hour(), 9, 16);
    return getIsTradingDay() && isTradingHour ? timeNow.unix() : null;
};

// -1 and min > 30 since we don't want to allow people to trade 30 mins before close
export const getIsAfterTradingHours = () => {
    const timeNow = moment.tz('America/New_York');
    return (timeNow.hour() == 15 && timeNow.minute() > 55) || timeNow.hour() >= 16;
};
