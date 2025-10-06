import { Moment, unitOfTime } from 'moment';
import moment from 'moment-timezone';
import { MarketTime, NYTimeNow, NYTimeNowTy } from './time';

type CalendarTy = { [key: string]: { [key: string]: number[] } };

export interface NYSEMarketTy {
    readonly holidays: CalendarTy;
    readonly earlyCloseDays: CalendarTy;
    isOpen(): boolean;
    minutesToClose(): number;
}

// All NYSE markets observe U.S. holidays as listed below for 2023, 2024, and 2025.
// Source: https://www.nyse.com/markets/hours-calendars
// Read the fine print for early close days.
// TODO: HAVE TO UPDATE THIS WHEN 2026 COMES AROUND
// https://github.com/baloian/marcal/blob/master/nyse.ts
export class NYSEMarket implements NYSEMarketTy {
    readonly holidays: CalendarTy = {
        2023: {
            January: [16],
            February: [20],
            April: [7],
            May: [29],
            June: [19],
            July: [4],
            September: [4],
            November: [23],
            December: [25]
        },
        2024: {
            January: [1, 15],
            February: [19],
            March: [29],
            May: [27],
            June: [19],
            July: [4],
            September: [2],
            November: [28],
            December: [25]
        },
        2025: {
            January: [1, 9, 20],
            February: [17],
            April: [18],
            May: [26],
            June: [19],
            July: [4],
            September: [1],
            November: [27],
            December: [25]
        },
        2026: {
            January: [1, 19],
            February: [16],
            April: [3],
            May: [25],
            June: [19],
            July: [3],
            September: [7],
            November: [26],
            December: [25]
        }
    };
    readonly earlyCloseDays: CalendarTy = {
        2023: {
            July: [3],
            November: [24]
        },
        2024: {
            July: [3],
            November: [29],
            December: [24]
        },
        2025: {
            July: [3],
            November: [28],
            December: [24]
        },
        2026: {
            November: [27],
            December: [24]
        }
    };

    lastTradingDate(): string {
        const now = new NYTimeNow().time;
        for (let i = 0; i < 6; i++) {
            now.subtract(1, 'days');
            if (this.isTradingDayToday()) return now.format('YYYY-MM-DD');
        }
        return now.format('YYYY-MM-DD');
    }

    isOpen(): boolean {
        const now: NYTimeNowTy = new NYTimeNow();
        if (now.weekDay === 0 || now.weekDay === 6) return false;

        if (this.isDateOnCalendar(this.holidays, now)) return false;
        // On early close days each market will close early at 1:00 p.m
        if (this.isDateOnCalendar(this.earlyCloseDays, now) && MarketTime.earlyClosed()) return false;
        return MarketTime.coreOpen();
    }

    minutesToClose(): number {
        if (this.isOpen()) {
            const now: NYTimeNowTy = new NYTimeNow();
            let close: Moment = MarketTime.closeTime;
            if (this.isDateOnCalendar(this.earlyCloseDays, now)) close = MarketTime.earlyCloseTime;
            return close.diff(now.time, 'minutes');
        }
        return 0;
    }

    timeTillOpen(unitOfTime: unitOfTime.Diff = 'hours'): number {
        const now: NYTimeNowTy = new NYTimeNow();
        if (this.isOpen()) return 0;

        const nextOpen = now.time.clone();
        let daysToAdd = 0;
        do {
            // If we're after market close or during closed market hours,
            // start checking from next day
            if (this.isDateOnCalendar(this.earlyCloseDays, now) && MarketTime.earlyClosed()) {
                if (nextOpen.hour() >= MarketTime.earlyCloseTime.hour()) {
                    nextOpen.add(1, 'days');
                    daysToAdd++;
                }
            } else if (!MarketTime.coreOpen()) {
                if (nextOpen.hour() >= MarketTime.closeTime.hour()) {
                    nextOpen.add(1, 'days');
                    daysToAdd++;
                }
            }

            // Check if it's a trading day by updating our now object with the next day
            const weekDay = nextOpen.day();
            const month = nextOpen.format('MMMM');
            const day = nextOpen.date();
            const year = nextOpen.year().toString();

            if (weekDay !== 0 && weekDay !== 6 && !this.holidays[year]?.[month]?.includes(day)) {
                break;
            }

            nextOpen.add(1, 'days');
            daysToAdd++;
        } while (daysToAdd < 10); // Safety limit

        // Set the time to market open (9:30 AM)
        nextOpen.hour(9).minute(30).second(0);

        // Calculate time difference
        return Math.ceil(nextOpen.diff(now.time, unitOfTime, true));
    }

    nextTradingDay(date: string): string {
        const dateObj = moment(date);
        let daysToAdd = 1;

        do {
            dateObj.add(1, 'days');
            const weekDay = dateObj.day();
            const month = dateObj.format('MMMM');
            const day = dateObj.date();
            const year = dateObj.year().toString();

            if (weekDay !== 0 && weekDay !== 6 && !this.holidays[year]?.[month]?.includes(day)) {
                break;
            }
            daysToAdd++;
        } while (daysToAdd < 10); // Safety limit

        return dateObj.toISOString().split('T')[0];
    }

    isTradingDayToday(): boolean {
        const now: NYTimeNowTy = new NYTimeNow();
        if (now.weekDay === 0 || now.weekDay === 6) return false;
        if (this.isDateOnCalendar(this.holidays, now)) return false;
        return true;
    }

    private isDateOnCalendar(data: CalendarTy, now: NYTimeNowTy): boolean {
        if (data[now.year] && data[now.year][now.month]) {
            const found: number | undefined = data[now.year][now.month].find((e: number) => e === now.day);
            if (found) return true;
        }
        return false;
    }
}
