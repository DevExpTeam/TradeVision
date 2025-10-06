import { OptionStrategy } from '@optionswatch/common';

export const DESCRIPTION_BY_STRATEGY_MAP = {
    [OptionStrategy.SHORT_CALL]: (
        <>
            <p>
                A short call is a trading strategy where an investor sells a call option on a stock they don’t own,
                hoping the stock price will stay below the strike price of the option.
            </p>
            <ol>
                <li>
                    Time decay (theta): As time passes, the value of the call option decreases, benefiting the seller.
                    If the stock price remains below the strike price, time decay accelerates, increasing the
                    profitability of the short call.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of the call option, which can be
                    detrimental to the seller. Conversely, falling volatility decreases the option’s value, potentially
                    benefiting the seller of the short call.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is below the strike price of the call
                    option, the option expires worthless, and the seller keeps the premium received. If the stock price
                    is above the strike price, the seller may face assignment, meaning they must sell shares at the
                    strike price.
                </li>
                <li>
                    Assignment risk: Assignment risk occurs when the buyer of the call option exercises the option
                    before expiration. If assigned, the seller must sell shares at the strike price, regardless of the
                    current market price, potentially resulting in losses for the seller.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.LONG_CALL]: (
        <>
            <p>
                A long call is a trading strategy where an investor buys a call option, giving them the right to buy the
                underlying stock at a predetermined price (strike price) within a specified period.
            </p>
            <ol>
                <li>
                    Time decay (theta): Time decay erodes the value of the call option over time, negatively impacting
                    the buyer. If the stock price doesn’t rise above the strike price, theta accelerates the loss of
                    value in the option.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of the call option, benefiting the
                    buyer. Conversely, falling volatility decreases the option’s value, potentially harming the buyer of
                    the long call.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is above the strike price of the call
                    option, the option is “in the money” and the buyer can exercise it to buy shares at the strike
                    price. If the stock price is below the strike price, the option expires worthless, and the buyer
                    loses the premium paid.
                </li>
                <li>
                    Assignment risk: Assignment risk arises if the buyer chooses to exercise the option. If assigned,
                    the buyer must buy shares at the strike price, which can be advantageous if the stock price is
                    higher than the strike price but may result in losses if the stock price is lower.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.SHORT_PUT]: (
        <>
            <p>
                A short put is a trading strategy where an investor sells a put option, giving the buyer the right to
                sell the underlying stock at a predetermined price (strike price) within a specified period.
            </p>
            <ol>
                <li>
                    Time decay (theta): Time decay reduces the value of the put option over time, benefiting the seller.
                    If the stock price remains above the strike price, theta accelerates, increasing the profitability
                    of the short put.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of the put option, which can be
                    detrimental to the seller. Conversely, falling volatility decreases the option’s value, potentially
                    benefiting the seller of the short put.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is above the strike price of the put
                    option, the option expires worthless, and the seller keeps the premium received. If the stock price
                    is below the strike price, the seller may face assignment, meaning they must buy shares at the
                    strike price.
                </li>
                <li>
                    Assignment risk: Assignment risk occurs if the buyer of the put option exercises the option before
                    expiration. If assigned, the seller must buy shares at the strike price, regardless of the current
                    market price, potentially resulting in losses for the seller.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.LONG_PUT]: (
        <>
            <p>
                A long put is a trading strategy where an investor buys a put option, giving them the right to sell the
                underlying stock at a predetermined price (strike price) within a specified period.
            </p>
            <ol>
                <li>
                    Time decay (theta): Time decay reduces the value of the put option over time, negatively impacting
                    the buyer. If the stock price doesn’t fall below the strike price, theta accelerates the loss of
                    value in the option.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of the put option, benefiting the
                    buyer. Conversely, falling volatility decreases the option’s value, potentially harming the buyer of
                    the long put.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is below the strike price of the put
                    option, the option is “in the money” and the buyer can exercise it to sell shares at the strike
                    price. If the stock price is above the strike price, the option expires worthless, and the buyer
                    loses the premium paid.
                </li>
                <li>
                    Assignment risk: Assignment risk arises if the buyer chooses to exercise the option. If assigned,
                    the buyer must sell shares at the strike price, which can be advantageous if the stock price is
                    lower than the strike price but may result in losses if the stock price is higher.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.BULL_PUT_SPREAD]: (
        <>
            <p>
                A Bull Put Spread is an options strategy involving two put options with different strike prices but the
                same expiration date. The investor sells a put option with a higher strike price and buys a put option
                with a lower strike price.
            </p>
            <ol>
                <li>
                    Time decay (theta): Time decay benefits the seller of the higher strike put option as its value
                    decreases over time, while it harms the buyer of the lower strike put option. If the stock price
                    remains above both strike prices, theta accelerates, increasing profitability.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of both put options, but the effect
                    is usually more pronounced on the higher strike put option, benefiting the seller. Conversely,
                    falling volatility decreases the value of both options, but the impact is typically more significant
                    on the higher strike put option, favoring the seller.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is above the higher strike put option, both
                    options expire worthless, and the investor keeps the net premium received. If the stock price falls
                    below the lower strike put option, the investor exercises the lower strike put option and may face
                    assignment.
                </li>
                <li>
                    Assignment risk: Assignment risk occurs if the buyer of the lower strike put option exercises it. If
                    assigned, the investor must buy shares at the higher strike price, potentially resulting in losses.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.BEAR_CALL_SPREAD]: (
        <>
            <p>
                A Bear Call Spread is an options strategy involving two call options with different strike prices but
                the same expiration date. The investor sells a call option with a lower strike price and buys a call
                option with a higher strike price.
            </p>
            <ol>
                <li>
                    Time decay (theta): Time decay benefits the seller of the call option with the lower strike price as
                    its value decreases over time, while it harms the buyer of the call option with the higher strike
                    price. If the stock price remains below both strike prices, theta accelerates, increasing
                    profitability.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of both call options, but the
                    effect is usually more pronounced on the call option with the lower strike price, favoring the
                    seller. Conversely, falling volatility decreases the value of both options, but the impact is
                    typically more significant on the call option with the lower strike price, benefiting the seller.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is below the lower strike call option, both
                    options expire worthless, and the investor keeps the net premium received. If the stock price rises
                    above the higher strike call option, the investor exercises the higher strike call option and may
                    face assignment.
                </li>
                <li>
                    Assignment risk: Assignment risk occurs if the buyer of the higher strike call option exercises it.
                    If assigned, the investor must sell shares at the lower strike price, potentially resulting in
                    losses.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.BEAR_PUT_SPREAD]: (
        <>
            <p>
                A Bear Put Spread is an options strategy where an investor buys a put option with a higher strike price
                and sells a put option with a lower strike price, both with the same expiration date.
            </p>
            <ol>
                {' '}
                <li>
                    Time decay (theta): Time decay benefits the seller of the put option with the higher strike price as
                    its value decreases over time, while it harms the buyer of the put option with the lower strike
                    price. If the stock price remains above both strike prices, theta accelerates, increasing
                    profitability.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of both put options, but the effect
                    is usually more pronounced on the put option with the lower strike price, benefiting the seller.
                    Conversely, falling volatility decreases the value of both options, but the impact is typically more
                    significant on the put option with the lower strike price, favoring the seller.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is above the higher strike put option, both
                    options expire worthless, and the investor loses the net premium paid. If the stock price falls
                    below the lower strike put option, the investor exercises the lower strike put option and may face
                    assignment.
                </li>
                <li>
                    Assignment risk: Assignment risk occurs if the buyer of the lower strike put option exercises it. If
                    assigned, the investor must sell shares at the higher strike price, potentially resulting in losses.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.BULL_CALL_SPREAD]: (
        <>
            <p>
                A Bull Call Spread is an options strategy where an investor buys a call option with a lower strike price
                and sells a call option with a higher strike price, both with the same expiration date.
            </p>
            <ol>
                <li>
                    Time decay (theta): Time decay harms the buyer of the call option with the lower strike price as its
                    value decreases over time, while it benefits the seller of the call option with the higher strike
                    price. If the stock price remains below both strike prices, theta accelerates, reducing
                    profitability.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of both call options, but the
                    effect is usually more pronounced on the call option with the lower strike price, benefiting the
                    buyer. Conversely, falling volatility decreases the value of both options, but the impact is
                    typically more significant on the call option with the lower strike price, favoring the buyer.
                </li>
                <li>
                    Options at expiration: At expiration, if the stock price is above the higher strike call option,
                    both options expire worthless, and the investor loses the net premium paid. If the stock price rises
                    above the lower strike call option, the investor exercises the lower strike call option and may face
                    assignment.
                </li>
                <li>
                    Assignment risk: Assignment risk occurs if the buyer of the lower strike call option exercises it.
                    If assigned, the investor must buy shares at the higher strike price, potentially resulting in
                    losses.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.IRON_CONDOR]: (
        <>
            <p>
                An iron condor is an options trading strategy that involves selling an out-of-the-money put and an
                out-of-the-money call while simultaneously buying a further out-of-the-money put and call. This creates
                a range within which the underlying asset’s price is expected to stay until expiration, allowing the
                trader to profit from the premiums collected.
            </p>
            <ol>
                <li>
                    Time decay (theta): As time passes, the value of options decreases due to time decay. In an iron
                    condor, if the puts/calls are above or below the share price, theta works in the trader’s favor, as
                    long as the underlying asset stays within the range of the iron condor.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the premiums of options, benefiting the iron
                    condor seller by allowing them to collect more premium upfront. Falling volatility has the opposite
                    effect, decreasing premiums. However, as long as the underlying asset remains within the range of
                    the iron condor, it can still be profitable.
                </li>
                <li>
                    Options at expiration: At expiration, if the underlying asset’s price remains within the range
                    defined by the iron condor, all options expire worthless, and the trader keeps the premium
                    collected. If the price breaches the range, losses can occur.
                </li>
                <li>
                    Assignment risk: Assignment risk arises if the options are exercised by the counterparty. In an iron
                    condor, if one side of the spread is assigned, it can lead to unwanted exposure and potential
                    losses. To mitigate this risk, traders often close out positions before expiration.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.SHORT_STRANGLE]: (
        <>
            <p>
                A short strangle/straddle involves selling an out-of-the-money call and an out-of-the-money put (short
                strangle) or selling an at-the-money call and an at-the-money put (short straddle). The goal is to
                profit from the decay in option value due to time passing and from a decrease in the options’ implied
                volatility.
            </p>
            <ol>
                <li>
                    Time decay (theta): Theta benefits the seller of the short strangle/straddle as time passes. If the
                    puts/calls are above or below the share price, theta works in favor of the seller.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases option premiums, which can lead to losses for
                    the short strangle/straddle seller. Falling volatility decreases premiums, benefiting the seller.
                </li>
                <li>
                    Options at expiration: At expiration, if the underlying asset’s price remains between the strike
                    prices of the options sold, both options expire worthless, and the seller keeps the premium
                    collected. If the price breaches either strike price, losses can occur.
                </li>
                <li>
                    Assignment risk: Assignment risk exists if the options are exercised by the counterparty. In a short
                    strangle/straddle, if one or both sides of the spread are assigned, it can lead to unwanted exposure
                    and potential losses. To manage this risk, traders often close out positions before expiration.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.LONG_STRANGLE]: (
        <>
            <p>
                A long strangle/straddle involves buying an out-of-the-money call and an out-of-the-money put (long
                strangle) or buying an at-the-money call and an at-the-money put (long straddle). The goal is to profit
                from significant price movements in the underlying asset.
            </p>
            <ol>
                <li>
                    Time decay (theta): Theta works against the buyer of the long strangle/straddle as time passes. If
                    the puts/calls are above or below the share price, theta has a greater impact on the
                    out-of-the-money options.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases option premiums, benefiting the buyer of the
                    long strangle/straddle. Falling volatility decreases premiums, which can lead to losses for the
                    buyer.
                </li>
                <li>
                    Options at expiration: At expiration, if the underlying asset’s price doesn’t move significantly,
                    both options may expire worthless, resulting in a loss of the premium paid.
                </li>
                <li>
                    Assignment risk: Assignment risk exists if the options are exercised by the counterparty. In a long
                    strangle/straddle, if one or both sides of the spread are assigned, it can lead to additional costs
                    and potential losses. However, assignment is less common for long options as it’s usually not
                    beneficial for the holder to exercise out-of-the-money options.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.LONG_PUT_BUTTERFLY]: (
        <>
            <p>
                A long put butterfly involves buying one lower strike put, selling two middle strike puts, and buying
                one higher strike put. The trader profits if the underlying asset’s price is near the middle strike
                price at expiration.
            </p>
            <ol>
                <li>
                    Time decay (theta): Theta affects the long put butterfly differently depending on the relationship
                    of the puts to the share price. Options above the share price lose value over time, benfiting the
                    trader. Options below the share price gain value from time decay, which can lead to losses.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases the value of options, potentially benefiting
                    the trader. Falling volatility decreases option values, potentially leading to losses.
                </li>
                <li>
                    Options at expiration: If the underlying asset’s price is near the middle strike price at
                    expiration, the trader profits. If the price is significantly above or below the middle strike,
                    options may expire worthless, resulting in losses.
                </li>
                <li>
                    Assignment risk: Assignment risk exists if the options are exercised by the counterparty. If the
                    middle strike puts are assigned, it can lead to potential losses for the trader. However, assignment
                    is less common for long options, especially if they are out-of-the-money.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.LONG_CALL_BUTTERFLY]: (
        <>
            <p>
                A long call butterfly involves buying one lower strike call, selling two middle strike calls, and buying
                one higher strike call. The goal is to profit from a narrow range of the underlying asset’s price at
                expiration.
            </p>
            <ol>
                <li>
                    Time decay (theta): Theta works against the buyer of the long call butterfly, with the greatest
                    impact on the two middle strike calls. These options lose value as time passes, while the outer
                    strike calls are less affected.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases option premiums, benefiting the long call
                    butterfly buyer. Falling volatility decreases premiums, potentially leading to losses.
                </li>
                <li>
                    Options at expiration: At expiration, if the underlying asset’s price is within the range of the
                    middle strike prices, the options are exercised, resulting in a maximum profit. If the price is
                    outside this range, options may expire worthless, leading to a loss of the premium paid.
                </li>
                <li>
                    Assignment risk: Assignment risk exists if the options are exercised by the counterparty. In a long
                    call butterfly, assignment on the middle strike calls can lead to potential losses. However,
                    assignment is less common for long options as it’s usually not beneficial for the holder to exercise
                    out-of-the-money options.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.SHORT_PUT_BUTTERFLY]: (
        <>
            <p>
                A short put butterfly involves selling one lower strike put, buying two middle strike puts, and selling
                one higher strike put. The trader profits if the underlying asset’s price is near the middle strike
                price at expiration.
            </p>
            <ol>
                <li>
                    Time decay (theta): Theta benefits the seller of the short put butterfly. Options above the share
                    price lose value over time, while options below the share price gain value, potentially leading to
                    losses.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility increases option premiums, potentially leading to
                    losses for the short put butterfly seller. Falling volatility decreases premiums, potentially
                    benefiting the seller.
                </li>
                <li>
                    Options at expiration: If the underlying asset’s price is near the middle strike price at
                    expiration, the trader profits. If the price is significantly above or below the middle strike,
                    options may have value, potentially leading to losses.
                </li>
                <li>
                    Assignment risk: Assignment risk exists if the options are exercised by the counterparty. If the
                    middle strike puts are assigned, it can lead to potential losses for the trader. However, assignment
                    is less common for short options, especially if they are out-of-the-money.
                </li>
            </ol>
        </>
    ),
    [OptionStrategy.SHORT_CALL_BUTTERFLY]: (
        <>
            <p>
                A short call butterfly involves selling one higher strike call, buying two middle strike calls, and
                selling one lower strike call. The trader profits if the underlying asset’s price is either above the
                highest strike price or below the lowest strike price.
            </p>
            <ol>
                <li>
                    Time decay (theta): Theta benefits the seller of the short call butterfly. The two middle strike
                    calls experience the most significant time decay, while the outer strike calls are less affected.
                </li>
                <li>
                    Volatility rising/falling: Rising volatility can increase the value of the options, potentially
                    leading to losses for the seller. Falling volatility decreases the options’ value, benefiting the
                    seller.
                </li>
                <li>
                    Options at expiration: If the underlying asset’s price is above the highest strike price or below
                    the lowest strike price at expiration, all options expire worthless, resulting in maximum profit. If
                    the price is within the range of strike prices, options may have value, potentially leading to
                    losses.
                </li>
                <li>
                    Assignment risk: Assignment risk exists if the options are exercised by the counterparty. If the
                    middle strike calls are assigned, it can lead to potential losses for the seller. However,
                    assignment is less common for short options, especially if they are out-of-the-money.
                </li>
            </ol>
        </>
    )
};
