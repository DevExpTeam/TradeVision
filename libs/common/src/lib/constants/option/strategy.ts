import { LegBase } from '../../interfaces';

export enum OptionStrategy {
    BULL_PUT_SPREAD = 'Bull Put Spread',
    BEAR_CALL_SPREAD = 'Bear Call Spread',
    BULL_CALL_SPREAD = 'Bull Call Spread',
    BEAR_PUT_SPREAD = 'Bear Put Spread',
    SHORT_STRANGLE = 'Short Strangle / Straddle',
    LONG_STRANGLE = 'Long Strangle / Straddle',
    LONG_PUT_BUTTERFLY = 'Long Put Butterfly',
    LONG_CALL_BUTTERFLY = 'Long Call Butterfly',
    SHORT_PUT_BUTTERFLY = 'Short Put Butterfly',
    SHORT_CALL_BUTTERFLY = 'Short Call Butterfly',
    IRON_CONDOR = 'Iron Condor',
    SHORT_PUT = 'Short Put',
    SHORT_CALL = 'Short Call',
    LONG_PUT = 'Long Put',
    LONG_CALL = 'Long Call',
    CUSTOM = 'Custom'
}

export enum OptionStrategyTag {
    BULLISH = 'bullish',
    BEARISH = 'bearish',
    NEUTRAL = 'neutral',
    LIMITED_PROFIT = 'limited-profit',
    NEARLY_UNLIMITED_PROFIT = 'nearly-unlimited-profit',
    UNLIMITED_PROFIT = 'unlimited-profit',
    UNLIMITED_LOSS = 'unlimited-loss',
    NEARLY_UNLIMITED_LOSS = 'nearly-unlimited-loss',
    LIMITED_LOSS = 'limited-loss',
    DIRECTIONAL = 'directional'
}

export const OPTION_STRATEGY_TAGS_MAP = {
    [OptionStrategy.BULL_PUT_SPREAD]: [
        OptionStrategyTag.BULLISH,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.BEAR_CALL_SPREAD]: [
        OptionStrategyTag.BEARISH,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.BULL_CALL_SPREAD]: [
        OptionStrategyTag.BULLISH,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.BEAR_PUT_SPREAD]: [
        OptionStrategyTag.BEARISH,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.SHORT_STRANGLE]: [
        OptionStrategyTag.NEUTRAL,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.UNLIMITED_LOSS
    ],
    [OptionStrategy.LONG_STRANGLE]: [
        OptionStrategyTag.DIRECTIONAL,
        OptionStrategyTag.UNLIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.LONG_PUT_BUTTERFLY]: [
        OptionStrategyTag.NEUTRAL,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.LONG_CALL_BUTTERFLY]: [
        OptionStrategyTag.NEUTRAL,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.SHORT_PUT_BUTTERFLY]: [
        OptionStrategyTag.DIRECTIONAL,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.SHORT_CALL_BUTTERFLY]: [
        OptionStrategyTag.DIRECTIONAL,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.IRON_CONDOR]: [
        OptionStrategyTag.NEUTRAL,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.SHORT_PUT]: [
        OptionStrategyTag.BULLISH,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.NEARLY_UNLIMITED_LOSS
    ],
    [OptionStrategy.SHORT_CALL]: [
        OptionStrategyTag.BEARISH,
        OptionStrategyTag.LIMITED_PROFIT,
        OptionStrategyTag.NEARLY_UNLIMITED_LOSS
    ],
    [OptionStrategy.LONG_PUT]: [
        OptionStrategyTag.BEARISH,
        OptionStrategyTag.NEARLY_UNLIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ],
    [OptionStrategy.LONG_CALL]: [
        OptionStrategyTag.BULLISH,
        OptionStrategyTag.UNLIMITED_PROFIT,
        OptionStrategyTag.LIMITED_LOSS
    ]
};

export const DEFAULT_OPTION_STRATEGY = OptionStrategy.BULL_PUT_SPREAD;

export const ONE_LEGGED_STRATEGIES = [
    OptionStrategy.SHORT_CALL,
    OptionStrategy.SHORT_PUT,
    OptionStrategy.LONG_CALL,
    OptionStrategy.LONG_PUT
];

export const TWO_LEGGED_STRATEGIES = [
    OptionStrategy.BULL_PUT_SPREAD,
    OptionStrategy.BEAR_CALL_SPREAD,
    OptionStrategy.BULL_CALL_SPREAD,
    OptionStrategy.BEAR_PUT_SPREAD,
    OptionStrategy.SHORT_STRANGLE,
    OptionStrategy.LONG_STRANGLE
];

export const BEAR_STRATEGIES = [
    OptionStrategy.LONG_PUT,
    OptionStrategy.SHORT_CALL,
    OptionStrategy.BEAR_CALL_SPREAD,
    OptionStrategy.BEAR_PUT_SPREAD
];
export const BULL_STRATEGIES = [
    OptionStrategy.LONG_CALL,
    OptionStrategy.SHORT_PUT,
    OptionStrategy.BULL_CALL_SPREAD,
    OptionStrategy.BULL_PUT_SPREAD
];
export const NEUTRAL_BOUNDED_STRATEGIES = [
    OptionStrategy.IRON_CONDOR,
    OptionStrategy.SHORT_STRANGLE,
    OptionStrategy.LONG_CALL_BUTTERFLY,
    OptionStrategy.LONG_PUT_BUTTERFLY
];
export const NEUTRAL_UNBOUNDED_STRATEGIES = [
    OptionStrategy.LONG_STRANGLE,
    OptionStrategy.SHORT_CALL_BUTTERFLY,
    OptionStrategy.SHORT_PUT_BUTTERFLY
];

export const NEUTRAL_STRATEGIES = NEUTRAL_BOUNDED_STRATEGIES.concat(NEUTRAL_UNBOUNDED_STRATEGIES);

export const FOUR_LEGGED_STRATEGIES = [OptionStrategy.IRON_CONDOR];

export const THREE_LEGGED_STRATEGIES = [
    OptionStrategy.LONG_CALL_BUTTERFLY,
    OptionStrategy.LONG_PUT_BUTTERFLY,
    OptionStrategy.SHORT_CALL_BUTTERFLY,
    OptionStrategy.SHORT_PUT_BUTTERFLY
];

export const SUPPORTED_STRATEGIES = TWO_LEGGED_STRATEGIES.concat(FOUR_LEGGED_STRATEGIES);

export const OPTION_STRATEGY_SELECT = [
    { type: 'subheader', value: 'Basic', label: null },
    { label: OptionStrategy.SHORT_CALL, value: OptionStrategy.SHORT_CALL, status: 'negative' },
    { label: OptionStrategy.SHORT_PUT, value: OptionStrategy.SHORT_PUT, status: 'positive' },
    { label: OptionStrategy.LONG_CALL, value: OptionStrategy.LONG_CALL, status: 'positive' },
    { label: OptionStrategy.LONG_PUT, value: OptionStrategy.LONG_PUT, status: 'negative' },
    { type: 'subheader', value: 'Credit Spreads', label: null },
    {
        label: OptionStrategy.BULL_PUT_SPREAD,
        value: OptionStrategy.BULL_PUT_SPREAD,
        status: 'positive'
    },
    {
        label: OptionStrategy.BEAR_CALL_SPREAD,
        value: OptionStrategy.BEAR_CALL_SPREAD,
        status: 'negative'
    },
    { type: 'subheader', value: 'Debit Spreads', label: null },
    {
        label: OptionStrategy.BEAR_PUT_SPREAD,
        value: OptionStrategy.BEAR_PUT_SPREAD,
        status: 'negative'
    },
    {
        label: OptionStrategy.BULL_CALL_SPREAD,
        value: OptionStrategy.BULL_CALL_SPREAD,
        status: 'positive'
    },
    { type: 'subheader', value: 'Neutral', label: null },
    { label: OptionStrategy.IRON_CONDOR, value: OptionStrategy.IRON_CONDOR, status: 'neutral' },
    {
        label: OptionStrategy.SHORT_STRANGLE,
        value: OptionStrategy.SHORT_STRANGLE,
        status: 'neutral'
    },
    { label: OptionStrategy.LONG_STRANGLE, value: OptionStrategy.LONG_STRANGLE, status: 'neutral' },
    {
        label: OptionStrategy.LONG_CALL_BUTTERFLY,
        value: OptionStrategy.LONG_CALL_BUTTERFLY,
        status: 'neutral'
    },
    {
        label: OptionStrategy.SHORT_CALL_BUTTERFLY,
        value: OptionStrategy.SHORT_CALL_BUTTERFLY,
        status: 'neutral'
    },
    {
        label: OptionStrategy.LONG_PUT_BUTTERFLY,
        value: OptionStrategy.LONG_PUT_BUTTERFLY,
        status: 'neutral'
    },
    {
        label: OptionStrategy.SHORT_PUT_BUTTERFLY,
        value: OptionStrategy.SHORT_PUT_BUTTERFLY,
        status: 'neutral'
    }
];

export const OptionStrategyMap: { [key in OptionStrategy]: LegBase[] } = {
    // One Legged Strategies
    [OptionStrategy.SHORT_PUT]: [{ clp: 'P', action: 'S', initialQuantity: 1 }],
    [OptionStrategy.SHORT_CALL]: [{ clp: 'C', action: 'S', initialQuantity: 1 }],
    [OptionStrategy.LONG_PUT]: [{ clp: 'P', action: 'B', initialQuantity: 1 }],
    [OptionStrategy.LONG_CALL]: [{ clp: 'C', action: 'B', initialQuantity: 1 }],

    // Two Legged Strategies
    [OptionStrategy.SHORT_STRANGLE]: [
        { clp: 'P', action: 'S', initialQuantity: 1 },
        { clp: 'C', action: 'S', initialQuantity: 1 }
    ],
    [OptionStrategy.LONG_STRANGLE]: [
        { clp: 'P', action: 'B', initialQuantity: 1 },
        { clp: 'C', action: 'B', initialQuantity: 1 }
    ],
    [OptionStrategy.BULL_PUT_SPREAD]: [
        { clp: 'P', action: 'B', initialQuantity: 1 },
        { clp: 'P', action: 'S', initialQuantity: 1 }
    ],
    [OptionStrategy.BEAR_PUT_SPREAD]: [
        { clp: 'P', action: 'S', initialQuantity: 1 },
        { clp: 'P', action: 'B', initialQuantity: 1 }
    ],
    [OptionStrategy.BEAR_CALL_SPREAD]: [
        { clp: 'C', action: 'S', initialQuantity: 1 },
        { clp: 'C', action: 'B', initialQuantity: 1 }
    ],
    [OptionStrategy.BULL_CALL_SPREAD]: [
        { clp: 'C', action: 'B', initialQuantity: 1 },
        { clp: 'C', action: 'S', initialQuantity: 1 }
    ],

    // Three Legged Strategies
    [OptionStrategy.LONG_PUT_BUTTERFLY]: [
        { clp: 'P', action: 'B', initialQuantity: 1 },
        { clp: 'P', action: 'S', initialQuantity: 2 },
        { clp: 'P', action: 'B', initialQuantity: 1 }
    ],
    [OptionStrategy.SHORT_PUT_BUTTERFLY]: [
        { clp: 'P', action: 'S', initialQuantity: 1 },
        { clp: 'P', action: 'B', initialQuantity: 2 },
        { clp: 'P', action: 'S', initialQuantity: 1 }
    ],
    [OptionStrategy.LONG_CALL_BUTTERFLY]: [
        { clp: 'C', action: 'B', initialQuantity: 1 },
        { clp: 'C', action: 'S', initialQuantity: 2 },
        { clp: 'C', action: 'B', initialQuantity: 1 }
    ],
    [OptionStrategy.SHORT_CALL_BUTTERFLY]: [
        { clp: 'C', action: 'S', initialQuantity: 1 },
        { clp: 'C', action: 'B', initialQuantity: 2 },
        { clp: 'C', action: 'S', initialQuantity: 1 }
    ],

    // Four Legged Strategies
    [OptionStrategy.IRON_CONDOR]: [
        { clp: 'P', action: 'B', initialQuantity: 1 },
        { clp: 'P', action: 'S', initialQuantity: 1 },
        { clp: 'C', action: 'S', initialQuantity: 1 },
        { clp: 'C', action: 'B', initialQuantity: 1 }
    ],

    // Custom Strategy
    [OptionStrategy.CUSTOM]: []
};
