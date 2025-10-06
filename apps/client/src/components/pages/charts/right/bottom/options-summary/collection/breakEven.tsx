import {
    optionChartComputedPointsAtom,
    optionLegsAtom,
    optionStrategyAtom,
    realtimePriceAtom
} from '@optionswatch/client/atom/visualizer';
import { BEAR_STRATEGIES, BULL_STRATEGIES, NEUTRAL_STRATEGIES, OptionLeg, OptionStrategy } from '@optionswatch/common';
import { getPayoff, roundTo } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import _ from 'lodash';
import { OptionSingleSummaryTemplate } from './template';

export function BreakEven() {
    const lastPrice = useAtomValue(realtimePriceAtom);
    const { initialBreakEvenPointArray } = useAtomValue(optionChartComputedPointsAtom) ?? {};
    const strategy = useAtomValue(optionStrategyAtom);
    const optionLegs = useAtomValue(optionLegsAtom);

    if (!initialBreakEvenPointArray || initialBreakEvenPointArray.length == 0 || !lastPrice) {
        return null;
    }

    let stringValue = '';
    const subtitle = 'Break Even \n (at expiry)';
    const bkPtPercentArr: Array<[number, number]> = (
        initialBreakEvenPointArray.filter((brkPt) => !_.isNil(brkPt)) as Array<number>
    ).map((brkPt) => {
        const percentChange = roundTo((100 * (brkPt - lastPrice)) / lastPrice, 1);
        return [brkPt, percentChange];
    });
    if (BEAR_STRATEGIES.includes(strategy)) {
        const [breakEvenPt, percentChange] = bkPtPercentArr[0];
        stringValue = breakEvenPt ? `Below\n $${roundTo(breakEvenPt, 2).toString()} \n (${percentChange}%)` : '';
    } else if (BULL_STRATEGIES.includes(strategy)) {
        const [breakEvenPt, percentChange] = bkPtPercentArr[0];
        stringValue = breakEvenPt ? `Above \n $${roundTo(breakEvenPt, 2).toString()} \n (${percentChange}%)` : '';
    } else if (NEUTRAL_STRATEGIES.includes(strategy)) {
        const [breakEven1, breakEven2] = bkPtPercentArr;
        const [breakEvenPtOne, percentChangeOne] = breakEven1 ?? [];
        const [breakEvenPtTwo, percentChangeTwo] = breakEven2 ?? [];
        if (
            [
                OptionStrategy.LONG_STRANGLE,
                OptionStrategy.SHORT_PUT_BUTTERFLY,
                OptionStrategy.SHORT_CALL_BUTTERFLY
            ].includes(strategy)
        ) {
            if (breakEven1 && breakEven2) {
                stringValue = `Outside \n of \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%)`;
            } else if (breakEven1 && _.isNil(breakEven2)) {
                stringValue = `Below \n $${roundTo(breakEvenPtOne, 2).toString()} \n (${percentChangeOne}%)`;
            } else if (breakEven2 && _.isNil(breakEven1)) {
                stringValue = `Above \n $${roundTo(breakEvenPtTwo, 2).toString()} \n (${percentChangeTwo}%)`;
            }
        } else if (
            [
                OptionStrategy.SHORT_STRANGLE,
                OptionStrategy.LONG_PUT_BUTTERFLY,
                OptionStrategy.LONG_CALL_BUTTERFLY,
                OptionStrategy.IRON_CONDOR
            ].includes(strategy)
        ) {
            if (breakEven1 && breakEven2) {
                stringValue = `Between \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%)`;
            } else if (breakEven1 && _.isNil(breakEven2)) {
                stringValue = `Above \n $${roundTo(breakEvenPtOne, 2).toString()} \n (${percentChangeOne}%)`;
            } else if (breakEven2 && _.isNil(breakEven1)) {
                stringValue = `Below \n $${roundTo(breakEvenPtTwo, 2).toString()} \n (${percentChangeTwo}%)`;
            }
        }
    } else {
        // console.log(`STRATEGY [${strategy}] not found`);
        if (initialBreakEvenPointArray.length == 1) {
            const [breakEvenPt, percentChange] = bkPtPercentArr[0];

            const testValue = getPayoff(optionLegs as OptionLeg[], breakEvenPt * 0.9) > 0 ? 'Below' : 'Above';

            stringValue = `${testValue}\n $${roundTo(breakEvenPt, 2).toString()} \n (${percentChange}%)`;
        } else if (initialBreakEvenPointArray.length == 2) {
            const [breakEven1, breakEven2] = bkPtPercentArr;
            const [breakEvenPtOne, percentChangeOne] = breakEven1 ?? [];
            const [breakEvenPtTwo, percentChangeTwo] = breakEven2 ?? [];
            const testValue = getPayoff(optionLegs as OptionLeg[], breakEvenPtOne * 0.9) < 0 ? 'Between' : 'Outside of';
            stringValue = `${testValue} \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%)`;
        } else if (initialBreakEvenPointArray.length == 3) {
            const [breakEven1, breakEven2, breakEven3] = bkPtPercentArr;
            const [breakEvenPtOne, percentChangeOne] = breakEven1 ?? [];
            const [breakEvenPtTwo, percentChangeTwo] = breakEven2 ?? [];
            const [breakEvenPtThree, percentChangeThree] = breakEven3 ?? [];

            const testValue = getPayoff(optionLegs as OptionLeg[], breakEvenPtOne * 0.9) < 0;
            const testValueForTwo = getPayoff(optionLegs as OptionLeg[], breakEvenPtTwo + 1.5) < 0 ? 'Above' : 'Beloe';

            stringValue =
                testValue == true
                    ? `Between \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%), \n Above \n $${roundTo(
                          breakEvenPtThree,
                          2
                      ).toString()} \n (${percentChangeThree}%)`
                    : `Outside of \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%) \n -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%),\n Below ${roundTo(breakEvenPtThree, 2).toString()} \n (${percentChangeThree}%)`;
        } else if (initialBreakEvenPointArray.length == 4) {
            const [breakEven1, breakEven2, breakEven3, breakEven4] = bkPtPercentArr;
            const [breakEvenPtOne, percentChangeOne] = breakEven1 ?? [];
            const [breakEvenPtTwo, percentChangeTwo] = breakEven2 ?? [];
            const [breakEvenPtThree, percentChangeThree] = breakEven3 ?? [];
            const [breakEvenPtFour, percentChangeFour] = breakEven4 ?? [];

            const testValue = getPayoff(optionLegs as OptionLeg[], breakEvenPtOne * 0.9) < 0;

            stringValue =
                testValue == false
                    ? `Outside of \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%), \n Outside of \n $${roundTo(breakEvenPtThree, 2).toString()}
                (${percentChangeThree}%)
                -
                $${roundTo(breakEvenPtFour, 2).toString()}
                (${percentChangeFour}%)`
                    : `Between \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%), \n Between \n $${roundTo(breakEvenPtThree, 2).toString()}
                (${percentChangeThree}%)
                -
                $${roundTo(breakEvenPtFour, 2).toString()}
                (${percentChangeFour}%)`;
        } else if (initialBreakEvenPointArray.length == 5) {
            const [breakEven1, breakEven2, breakEven3, breakEven4, breakEven5] = bkPtPercentArr;
            const [breakEvenPtOne, percentChangeOne] = breakEven1 ?? [];
            const [breakEvenPtTwo, percentChangeTwo] = breakEven2 ?? [];
            const [breakEvenPtThree, percentChangeThree] = breakEven3 ?? [];
            const [breakEvenPtFour, percentChangeFour] = breakEven4 ?? [];
            const [breakEvenPtFive, percentChangeFive] = breakEven5 ?? [];

            const testValue = getPayoff(optionLegs as OptionLeg[], breakEvenPtOne * 0.9) < 0;

            stringValue =
                testValue == false
                    ? `Outside of \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%), \n Outside of \n $${roundTo(breakEvenPtThree, 2).toString()}
                (${percentChangeThree}%)
                -
                $${roundTo(breakEvenPtFour, 2).toString()}
                (${percentChangeFour}%),
                Below
                $${roundTo(breakEvenPtFive, 2).toString()}
                (${percentChangeFive}%)`
                    : `Between \n $${roundTo(breakEvenPtOne, 2).toString()}
                (${percentChangeOne}%)
                -
                $${roundTo(breakEvenPtTwo, 2).toString()}
                (${percentChangeTwo}%), \n Between \n $${roundTo(breakEvenPtThree, 2).toString()}
                (${percentChangeThree}%)
                -
                $${roundTo(breakEvenPtFour, 2).toString()}
                (${percentChangeFour}%),
                Above
                $${roundTo(breakEvenPtFive, 2).toString()}
                (${percentChangeFive}%)`;
        }
    }

    return <OptionSingleSummaryTemplate stringValue={stringValue} subtitle={subtitle} />;
}
