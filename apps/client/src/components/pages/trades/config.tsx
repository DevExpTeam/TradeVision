import { Broker, BROKER_OPTION_REQUIRED_KEYS, BrokerOption, ManualOption } from '@optionswatch/common';
import { CrosshairMode, DeepPartial, TimeChartOptions } from 'lightweight-charts';
import { ManualImportTable } from './import-trades/ManualImportTable';
import { TailwindColorRecord } from '@optionswatch/client/atom/global/theme';

export const lineChartConfig = (args: {
    twColors: TailwindColorRecord;
    width: number;
    height: number;
}): DeepPartial<TimeChartOptions> => {
    const { twColors, width, height } = args;
    return {
        layout: {
            // textColor: 'white',
            background: { color: 'transparent' },
            textColor: '#6C6E78',
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 13
        },
        handleScale: {
            axisPressedMouseMove: { time: false, price: false },
            axisDoubleClickReset: false,
            mouseWheel: false
        },
        autoSize: true,
        // width: width,
        // height: height,
        crosshair: {
            mode: CrosshairMode.Magnet,
            horzLine: {
                color: twColors['--color-palette-gray-500']
                // labelBackgroundColor: theme.palette.grey.A400,
                // style: 2,
                // width: 2
            },
            vertLine: {
                visible: true,
                labelVisible: true,
                color: twColors['--color-palette-gray-500']
            }
        },
        grid: {
            horzLines: { visible: false },
            vertLines: { visible: false }
        },
        handleScroll: { mouseWheel: false, pressedMouseMove: false },
        rightPriceScale: {
            visible: true,
            borderVisible: false,
            textColor: twColors['--color-palette-gray-500'],
            scaleMargins: {
                top: 0.1,
                bottom: 0.1
            }
        },
        // leftPriceScale: {
        //     visible: true,
        //     borderVisible: false,
        //     textColor: theme.palette.text.secondary,
        //     scaleMargins: {
        //         top: 0.1,
        //         bottom: 0.1
        //     }
        // },
        timeScale: {
            fixRightEdge: false,
            fixLeftEdge: false
        },
        localization: {
            priceFormatter: (val: number) => `$ ${val.toFixed(2)}`
        }
    };
};

export const brokerOptions: (BrokerOption | ManualOption)[] = [
    {
        label: 'Interactive Brokers',
        value: Broker.INTERACTIVE_BROKERS,
        accept: '.tlg',
        logoPath: '/images/brokers/interactive-brokers.png',
        smallLogoPath: '/images/brokers/interactive-brokers_small.png',
        youtubeVideoId: 'N9_jPJk88Bc',
        instructions: (
            <ol>
                <li>Log in to your Interactive Brokers account</li>
                <li>Click &quot;Performance & Reports&quot;, then click &quot;Statements&quot;</li>
                <li>Go to the &quot;Third Party Reports&quot; tab</li>
                <li>Choose &quot;TradeLog&quot; as the provider</li>
                <li>Select a date range and download</li>
                <li>Upload the .tlg file here</li>
            </ol>
        )
    },
    {
        label: 'Charles Schwab',
        value: Broker.SCHWAB,
        accept: '.csv',
        logoPath: '/images/brokers/charles-schwab.png',
        smallLogoPath: '/images/brokers/charles-schwab_small.png',
        youtubeVideoId: '3A-_gOlLL78',
        instructions: (
            <>
                <ol>
                    <li>Log in to your Charles Schwab account</li>
                    <li>Click &quot;Accounts&quot;, then click &quot;History&quot;</li>
                    <li>Choose the account you wish to export data from</li>
                    <li>Click the export button</li>
                    <li>Upload the .csv file here</li>
                </ol>
                <span>
                    <span className="text-white">Note:</span> Charles Schwab exports do not include time information –
                    for more accurate trade timestamps, please use the thinkorswim Desktop app.
                </span>
            </>
        )
    },
    {
        label: 'ThinkorSwim',
        value: Broker.THINKORSWIM,
        accept: '.csv',
        logoPath: '/images/brokers/tos.png',
        smallLogoPath: '/images/brokers/tos_small.png',
        youtubeVideoId: 'UppbX2PZp7o',
        instructions: (
            <>
                <ol>
                    <li>Open the thinkorswim Desktop app</li>
                    <li>Click &quot;Monitor&quot;, then go to the &quot;Account Statement&quot; tab</li>
                    <li>
                        Ensure the &quot;Trade History&quot; and &quot;Cash & Sweep Vehicle&quot; sections are opened
                    </li>
                    <li>
                        Open the actions menu by clicking the button in the top right, and click &quot;Export to
                        file&quot;
                    </li>
                    <li>Ensure the file type downloaded is a &quot;.csv&quot; file</li>
                    <li>Upload the .csv file here</li>
                </ol>
                <span className="mt-2">
                    <span className="text-white">Note:</span> ThinkorSwim does not export with timezone information, so
                    you will need to input your local timezone.
                </span>
            </>
        )
    },
    {
        label: 'Fidelity',
        value: Broker.FIDELITY,
        accept: '.csv',
        logoPath: '/images/brokers/fidelity.png',
        smallLogoPath: '/images/brokers/fidelity_small.png',
        instructions: (
            <>
                <ol>
                    <li>Log in to your Fidelity account</li>
                    <li>Click &quot;Accounts & Trade&quot;, then click &quot;Portfolio&quot;</li>
                    <li>Click &quot;Activity & Orders&quot;, then click the &quot;History&quot; section</li>
                    <li>Select a date range and download</li>
                    <li>Upload the .csv file here</li>
                </ol>
                <span>
                    <span className="highlight">Note:</span> Fidelity exports do not include time information.
                </span>
            </>
        )
    },
    {
        label: 'Robinhood',
        value: Broker.ROBINHOOD,
        accept: '.csv',
        logoPath: '/images/brokers/robinhood.png',
        smallLogoPath: '/images/brokers/robinhood_small.png',
        instructions: (
            <>
                <ol>
                    <li>Log in to your Robinhood account</li>
                    <li>Click &quot;Account&quot;, then click &quot;Reports and Statements&quot;</li>
                    <li>Select a date range, generate the report, and download</li>
                    <li>Upload the .csv file here</li>
                </ol>
                <span>
                    <span className="text-white">Note:</span> Robinhood exports do not include time information.
                </span>
            </>
        )
    },
    {
        label: 'E*Trade',
        value: Broker.ETRADE,
        accept: '.csv',
        logoPath: '/images/brokers/etrade.png',
        smallLogoPath: '/images/brokers/etrade_small.png',
        instructions: (
            <>
                <ol>
                    <li>Log in to your E*Trade account</li>
                    <li>...</li>
                    <li>Select a date range, generate the report, and download</li>
                    <li>Upload the .csv file here</li>
                </ol>
                <span>
                    <span className="text-white">Note:</span> E*Trade exports do not include time information.
                </span>
            </>
        ),
        disabled: true
    },
    {
        label: 'Tastytrade',
        value: Broker.TASTYTRADE,
        accept: '.csv',
        logoPath: '/images/brokers/tastytrade.png',
        smallLogoPath: '/images/brokers/tastytrade_small.png',
        instructions: (
            <>
                <ol>
                    <li>Log in to your tastytrade account</li>
                    <li>Click the &quot;Trading&quot; tab, then click &quot;History&quot;</li>
                    <li>Ensure &quot;Transactions&quot; is selected</li>
                    <li>Select a date range using the date filter</li>
                    <li>Click the Share button on that pane to download</li>
                    <li>Upload the .csv file here</li>
                </ol>
            </>
        )
    },
    {
        label: 'Webull',
        value: Broker.WEBULL,
        accept: '.csv',
        logoPath: '/images/brokers/webull.png',
        smallLogoPath: '/images/brokers/webull_small.png',
        instructions: (
            <>
                <ol>
                    <li>Log in to your Webull account</li>
                    <li>Navigate to Account</li>
                    <li>Within the &quot;Orders&quot; widget, click &quot;Settings&quot;</li>
                    <li>Select &quot;Export Orders&quot;</li>
                    <li>Download the file that was emailed to you</li>
                    <li>Upload the .csv file here</li>
                </ol>
            </>
        )
    },
    {
        label: 'Trading212',
        value: Broker.TRADING212,
        accept: '.csv',
        logoPath: '/images/brokers/trading212.png',
        smallLogoPath: '/images/brokers/trading212_small.png',
        noOptions: true,
        instructions: (
            <>
                <ol>
                    <li>Log in to your Trading212 account</li>
                    <li>Click the Menu, then select &quot;History&quot;</li>
                    <li>Click &quot;Export&quot;</li>
                    <li>Select a date range</li>
                    <li>Upload the .csv file here</li>
                </ol>
            </>
        )
    },
    {
        label: 'Manual Entry',
        value: Broker.MANUAL_ENTRY,
        disabled: false,
        renderComponent: (props: { onClose: () => void }) => <ManualImportTable {...props} />,
        labelAdornment: '✋🏻',
        description: 'Manually import your data by copying and pasting or typing directly into the table.'
    }
];

// Typeguard
export const isBrokerOption = (option: BrokerOption | ManualOption): option is BrokerOption => {
    // check for BrokerOption required fields
    return BROKER_OPTION_REQUIRED_KEYS.every((field) => field in option);
};
