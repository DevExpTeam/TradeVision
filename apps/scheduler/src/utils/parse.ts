import moment from 'moment-timezone';

export function daysTo(dateString: string | null | undefined, returnNoneForPast: boolean): number | null {
    const someDate = parseDate(dateString);
    if (!someDate) {
        return null;
    }
    const today = moment();
    const numDaysTo = someDate.diff(today, 'days');
    if (returnNoneForPast && numDaysTo < 0) {
        return null;
    }
    return numDaysTo;
}

export function parseDate(dateString: string | null | undefined): moment.Moment | null {
    if (!dateString) {
        return null;
    }
    return moment(dateString);
}

export function daysSince(dateString: string | null | undefined, returnNoneForFuture: boolean): number | null {
    const someDate = parseDate(dateString);
    if (!someDate) {
        return null;
    }
    const today = moment();
    const numDaysSince = today.diff(someDate, 'days');
    if (returnNoneForFuture && numDaysSince < 0) {
        return null;
    }
    return numDaysSince;
}

export function parseFloat(inputFloat, percent = false, roundTo = 2) {
    if (inputFloat === null || inputFloat === undefined) {
        return null;
    }
    if (percent) {
        if (roundTo === 0) {
            return Math.round(inputFloat * 100);
        }
        return +(inputFloat * 100).toFixed(roundTo);
    }
    if (roundTo === 0) {
        return Math.round(inputFloat);
    }
    return +inputFloat.toFixed(roundTo);
}

export function processName(name: string): string {
    const htmlEscapeMapping: { [key: string]: string } = {
        '&#39;': "'",
        '&quot;': '"',
        '&lt;': '<',
        '&gt;': '>',
        '&amp;': '&',
        '&nbsp;': ' '
    };

    let finalName = name;
    for (const [toReplace, replacement] of Object.entries(htmlEscapeMapping)) {
        finalName = finalName.replace(new RegExp(toReplace, 'g'), replacement);
    }

    return finalName;
}

export function parseSymbolCode(symbolCode: string) {
    if (symbolCode == 'ETF') return 'ETF';
    if (symbolCode == 'INDEX') return 'Index';
    return 'Stock';
}
