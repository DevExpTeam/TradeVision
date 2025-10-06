// Select the second option expiration date by default
export const OPTION_EXPIRATION_DATE_INDEX = 0;
// The Width of a single summary box to the right of the chart
export const OPTION_SUMMARY_WIDTH = 80;

// Default amount of dates
export const DATES_DEFAULT_AMOUNT = 10;

export const NUM_OPTION_CONTRACTS = 100;

export const LOW_OPTION_VOLUME_THRESHOLD = 10;
export const LOW_OPTION_OI_THRESHOLD = 10;
export const WIDE_BID_ASK_SPREAD_PERCENT_THRESHOLD = 20;

export enum OptionSummaryType {
    NET_CREDIT_OR_DEBIT = 'Net',
    MAX_PROFIT = 'Max Profit',
    MAX_LOSS = 'Max Loss',
    BREAK_EVEN = 'Break-Even',
    CHANCE_OF_PROFIT = 'Chance of Profit',
    EXPECTED_MOVE = 'Expected Move',
    EST_MARGIN = 'Est. Margin',
    TOTAL_COMMISSION = 'Total Commission'
}

export enum AxisOverlayType {
    OPEN_INTEREST = 'OpenInterest',
    VOLUME = 'Volume'
}
