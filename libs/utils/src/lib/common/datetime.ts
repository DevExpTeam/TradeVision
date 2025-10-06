import { LightweightTimeObj } from '@optionswatch/common';
import moment from 'moment-timezone';

export const TIMEOUT_ERROR = 'Timed out';
async function rejectTimer(seconds: number) {
    return await new Promise((_resolve, reject: any) => setTimeout(() => reject(TIMEOUT_ERROR), seconds * 1000));
}

export async function applyTimeout<T>(job: () => Promise<T>, timeoutSeconds: number) {
    const result = await Promise.race([job(), rejectTimer(timeoutSeconds)]);
    return result as T;
}

export const isThirdFriday = (dateString: string): boolean => {
    const date = new Date(dateString);
    return date.getDay() === 5 && Math.floor((date.getDate() - 1) / 7) === 2;
};

export function getDaysInSeconds(days: number) {
    return days * 24 * 60 * 60;
}

export const parseDateString = (dateString: string) => {
    let separator = '-';
    if (dateString.includes('/')) {
        separator = '/';
    }
    const [year, month, day] = dateString.split(separator);
    return {
        year: parseInt(year),
        month: parseInt(month),
        day: parseInt(day)
    };
};

export const lightWeightTimeToString = (time?: LightweightTimeObj) => {
    if (!time) return;
    // return `${time.year}-${time.month.toString().padStart(2, '0')}-${time.day.toString().padStart(2, '0')}`;
    return `${time.epoch}`;
};

export const lightWeightTimeToDateString = (time?: LightweightTimeObj) => {
    if (!time) return;
    return `${time.year}-${time.month.toString().padStart(2, '0')}-${time.day.toString().padStart(2, '0')}`;
};

export const convertDashToSlashDate = (dateString: string) => {
    const [year, month, day] = dateString.split('-');
    return `${month}/${day}/${year.slice(-2)}`;
};

export const getNowEpoch = (shift = 0, returnMs?: boolean): number => {
    const nowEpochSeconds = Math.floor(new Date().getTime() / 1000) + shift;
    return returnMs ? nowEpochSeconds * 1000 : nowEpochSeconds;
};
export const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

// write a function that takes dateString and return day of week
export const getDayOfWeek = (dateString: string): 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun' => {
    const date = new Date(dateString);
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
    return dayOfWeek as 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
};

export const getShortMonth = (dateString: string) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthString = dateString.split('-')[1];
    const monthNumber = parseInt(monthString);
    return monthNames[monthNumber - 1];
};

export const getDateStringXDaysAgo = (x: number) => {
    return moment.tz('America/New_York').subtract(x, 'days').format('YYYY-MM-DD');
};

export const getEpochFromStartEndDates = (startDate: string, endDate?: string) => {
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate ?? startDate);
    const endDateEpoch = endDateObj.setDate(endDateObj.getDate() + 1);
    const startDateEpoch = startDateObj.getTime();
    return [Math.floor(startDateEpoch / 1000), Math.floor(endDateEpoch / 1000)];
};

export const getDatesTillToday = (startDate: string) => {
    const startDateObj = new Date(startDate);
    const today = new Date();
    today.setDate(today.getDate() + 1);
    const dates: Array<string> = [];
    while (startDateObj <= today) {
        const currentDate = startDateObj.toISOString().split('T')[0];
        dates.push(currentDate);
        startDateObj.setDate(startDateObj.getDate() + 1);
    }
    return dates;
};

export const isAfterTradingHours = () => {
    const timeNow = moment.tz('America/New_York');
    return (timeNow.hour() === 15 && timeNow.minute() > 55) || timeNow.hour() >= 16;
};

export const convertEpochToDateString = (args: {
    epoch?: number;
    timezone?: string;
    slashOrDash: 'slash' | 'dash';
    shift?: number;
}): string => {
    const { epoch, timezone, slashOrDash, shift } = args;
    const date = epoch ? new Date(epoch * 1000) : new Date(getNowEpoch(shift, true));
    const dateString = date.toLocaleDateString('en-US', {
        timeZone: timezone ?? 'America/New_York'
    });
    const [month, day, year] = dateString.split('/');
    if (slashOrDash === 'slash') {
        return `${year}/${month.padStart(2, '0')}/${day.padStart(2, '0')}`;
    }
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
};

// shift date by x days and return in the same format
export const shiftDateString = (dateString: string, shift: number) => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + shift);
    return date.toISOString().split('T')[0];
};

export const convertEpochToDateObject = (args: { epoch?: number; timezone?: string; shift?: number }) => {
    const { epoch, timezone, shift } = args;
    const date = epoch ? new Date(epoch * 1000) : new Date(getNowEpoch(shift, true));
    const dateString = date.toLocaleDateString('en-US', {
        timeZone: timezone ?? 'America/New_York'
    });
    const [month, day, year] = dateString.split('/');
    return {
        year: parseInt(year),
        month: parseInt(month),
        day: parseInt(day),
        epoch: epoch || Math.floor(date.getTime() / 1000)
    };
};

export const getEpochFromDateString = (dateString: string) => {
    const date = new Date(dateString);
    return Math.floor(date.getTime() / 1000);
};

export const convertDateStringToQuarter = (dateString: string) => {
    const [year, month] = dateString.split('-');
    const monthNumber = parseInt(month);
    const quarter = Math.ceil(monthNumber / 3);
    return `${year} Q${quarter}`;
};

export const getTimeAgo = (epoch: number): string => {
    // convert difference between epoch and now to human readable format
    const diff = Math.floor((getNowEpoch() - epoch) / 60);
    if (diff < 1) {
        return 'Just now';
    }
    if (diff < 60) {
        return `${diff} min ago`;
    }
    if (diff < 1440) {
        return `${Math.floor(diff / 60)} hr ago`;
    }
    if (diff < 10080) {
        return `${Math.floor(diff / 1440)} day ago`;
    }
    if (diff < 525600) {
        return `${Math.floor(diff / 10080)} wk ago`;
    }
    return `${Math.floor(diff / 525600)} yr ago`;
};

export const convertEpochToQuarterString = (epoch: number) => {
    const date = new Date(epoch * 1000);
    const month = date.toLocaleString('default', { month: 'short' });
    const year = "'" + date.getFullYear().toString().substring(2);
    const day = date.getDate() + 1;
    const period = day > 20 ? 'Late' : day > 10 ? 'Mid' : 'Early';
    return `${period}-${month} ${year}`;
};

export const formatDateToHumanReadable = (dateString: string): string => {
    const date = new Date(dateString);

    // Options for formatting the date
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'long', // 'long' for full month name, 'short' for abbreviated
        day: 'numeric'
    };

    return date.toLocaleDateString('en-US', options);
};

// export const getAllDatesBetween = (from: LightweightTimeObj, to: LightweightTimeObj) => {
//     const result: { year: number; month: number; day: number; epoch: number }[] = [];
//     const mTo = moment()
//         .startOf('day')
//         .year(to.year)
//         .month(to.month - 1)
//         .date(to.day);
//     const mFrom = moment()
//         .startOf('day')
//         .year(from.year)
//         .month(from.month - 1)
//         .date(from.day);
//     const cpy = mFrom.clone();

//     while (cpy.add(1, 'days').diff(mTo) < 0) {
//         result.push({
//             year: cpy.year(),
//             month: cpy.month() + 1,
//             day: cpy.date(),
//             epoch: getEpochFromDateString(cpy.toISOString().split('T')[0])
//         });
//     }

//     return result;
// };

/**
 *  short-hand for new Date(value).getTime() / 1000
 */
export const unixS = (value: string | number | Date) => new Date(value).getTime() / 1000;

const isEDT = (dateString: string): boolean => {
    const mom = moment.tz(dateString, 'America/New_York');
    return mom.isDST();
};

export const getNYTimezoneAbbreviation = (dateString: string): 'EDT' | 'EST' => {
    return isEDT(dateString) ? 'EDT' : 'EST';
};
