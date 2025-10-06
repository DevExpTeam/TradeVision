import { LineSeries, LineStyleOptions } from 'lightweight-charts';
import { atomIndicator } from './base';
import { STANDALONE_INDICATOR_HEIGHT, createIndicatorLegend } from './config';

export const lineIndicatorAtom = (
    indicatorConstructor: () => { nextValue: (value: number) => number; momentValue: (value: number) => number },
    config: Partial<LineStyleOptions>
) =>
    atomIndicator(() => {
        const indicator = indicatorConstructor();
        return {
            next: (bar) => {
                return { time: bar.time, value: indicator.nextValue(bar.close) };
            },
            moment: (bar) => {
                return { time: bar.time, value: indicator.momentValue(bar.close) };
            },
            toggle: ({ chart, data }) => {
                const line = chart.addSeries(LineSeries, config);
                line.setData(data);
                return { toggleOff: () => chart.removeSeries(line), nextWhileOn: (data) => line.update(data) };
            }
        };
    });

export const standaloneLineIndicatorAtom = (
    indicatorConstructor: () => { nextValue: (value: number) => number; momentValue: (value: number) => number },
    config: Partial<LineStyleOptions>
) =>
    atomIndicator(() => {
        const indicator = indicatorConstructor();
        return {
            next: (bar) => {
                return { time: bar.time, value: indicator.nextValue(bar.close) };
            },
            moment: (bar) => {
                return { time: bar.time, value: indicator.momentValue(bar.close) };
            },
            toggle: ({ chart, data }) => {
                const line = chart.addSeries(LineSeries, config, 1);
                chart.panes()[1].setHeight(STANDALONE_INDICATOR_HEIGHT);

                const span = createIndicatorLegend('RSI(15)');

                setTimeout(() => {
                    try {
                        if (!chart.panes()[1]) return;
                        const div = chart.panes()[1].getHTMLElement();
                        const innerPane = div.children[1];
                        innerPane.appendChild(span);
                    } catch {}
                }, 100);

                line.setData(data);

                return {
                    toggleOff: () => {
                        span.remove();
                        chart.removeSeries(line);
                    },
                    nextWhileOn: (data) => {
                        line.update(data);
                    }
                };
            }
        };
    });
