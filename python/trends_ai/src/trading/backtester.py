from typing import Optional

from backtrader.feeds import PandasData
import backtrader as bt
import backtrader.analyzers as btanalyzers
import pandas as pd
from dataclasses import dataclass

from src.trading.strategy import TRADING_STRATEGIES

BACKTEST_COLS = ["datetime", "open", "high", "low", "close", "state"]


class CustomData(PandasData):
    lines = ("state",)
    params = (
        ("datetime", -1),
        ("high", -1),
        ("low", -1),
        ("close", -1),
        ("volume", None),
        ("openinterest", None),
        ("state", "state"),
    )
    datafields = PandasData.datafields + (["state"])


@dataclass
class BacktestResult:
    pnl: float
    pnl_percent: float
    sharpe: float


@dataclass
class BacktestResultContainer:
    BuyAndHold: Optional[BacktestResult] = None
    RegimeSwitchingAdvanced: Optional[BacktestResult] = None
    CrossOver: Optional[BacktestResult] = None
    BuyAndHoldAllIn: Optional[BacktestResult] = None
    symbol: Optional[str] = None

    def sharpe(self, strategy_class):
        strategy_name = strategy_class.get_class_name()
        return getattr(self, strategy_name).sharpe

    def pnl(self, strategy_class):
        strategy_name = strategy_class.get_class_name()
        return getattr(self, strategy_name).pnl

    def pnl_percent(self, strategy_class):
        strategy_name = strategy_class.get_class_name()
        return getattr(self, strategy_name).pnl_percent


class Backtester:
    def __init__(self, symbol, raw_df):
        self.symbol = symbol
        self.backtest_data = self._preprocess(raw_df)

    @staticmethod
    def _preprocess(raw_df) -> PandasData:
        raw_df["datetime"] = pd.to_datetime(raw_df["datetime"])
        if "state" not in raw_df.columns:
            raw_df["state"] = 0
        backtest_df = raw_df[BACKTEST_COLS]
        return CustomData(dataname=backtest_df, datetime=0, open=1, high=2, low=3, close=4, state=5)

    @staticmethod
    def configure(cerebro: bt.Cerebro, data: PandasData, strategy_class):
        cerebro.broker.setcash(100000.0)
        cerebro.adddata(data)
        cerebro.addstrategy(strategy_class)
        cerebro.addsizer(bt.sizers.PercentSizer, percents=30)
        cerebro.addanalyzer(btanalyzers.Transactions, _name="Transactions")
        cerebro.addanalyzer(btanalyzers.SharpeRatio, _name="SharpeRatio")
        cerebro.addanalyzer(btanalyzers.AnnualReturn, _name="AnnualReturn")
        cerebro.addanalyzer(btanalyzers.DrawDown, _name="DrawDown")
        cerebro.addanalyzer(btanalyzers.TimeDrawDown, _name="TimeDrawDown")
        cerebro.addanalyzer(btanalyzers.LogReturnsRolling, _name="LogReturnsRolling")
        cerebro.addanalyzer(btanalyzers.PeriodStats, _name="PeriodStats")
        cerebro.addanalyzer(btanalyzers.Returns, _name="Returns")
        cerebro.addanalyzer(btanalyzers.TradeAnalyzer, _name="TradeAnalyzer")
        cerebro.addanalyzer(btanalyzers.PositionsValue, _name="PositionsValue")

    @staticmethod
    def get_results(cerebro) -> BacktestResult:
        start_portfolio_value = cerebro.broker.getvalue()
        thestrats = cerebro.run()
        thestrat = thestrats[0]
        sharpe = thestrat.analyzers.SharpeRatio.get_analysis()["sharperatio"]
        end_portfolio_value = cerebro.broker.getvalue()
        pnl = end_portfolio_value - start_portfolio_value
        pnl_percent = 100 * pnl / start_portfolio_value
        return BacktestResult(pnl=pnl, pnl_percent=pnl_percent, sharpe=sharpe)

    def run(self, strategy_class, plot=False) -> Optional[BacktestResultContainer]:
        strategy_name = strategy_class.get_class_name()
        cerebro = bt.Cerebro()
        self.configure(cerebro, self.backtest_data, strategy_class)
        res = self.get_results(cerebro)
        if plot:
            self.make_plot(cerebro, res, strategy_name)
        return BacktestResultContainer(**{strategy_name: res})

    def run_all(self, plot=False) -> Optional[BacktestResultContainer]:
        results_dict = {}
        for strategy in TRADING_STRATEGIES:
            res = self.run(strategy, plot=plot)
            if res:
                results_dict[strategy.get_class_name()] = getattr(res, strategy.get_class_name())
        if len(results_dict) == 0:
            return None
        results = BacktestResultContainer()
        for strategy_name, res in results_dict.items():
            setattr(results, strategy_name, res)
        return results

    @staticmethod
    def make_plot(cerebro, res: BacktestResult, strategy_name: str):
        from backtrader_plotly.plotter import BacktraderPlotly
        from backtrader_plotly.scheme import PlotScheme

        print(f"******** STRATEGY: {strategy_name} ********")
        print(f"PnL: {res.pnl:.2f} ({res.pnl_percent:.2f}%)\n")
        print(f"Sharpe Ratio: {res.sharpe:2f}")
        scheme = PlotScheme(decimal_places=5, max_legend_text_width=16)
        figs = cerebro.plot(BacktraderPlotly(show=False, scheme=scheme))
        for i, each_run in enumerate(figs):
            for j, each_strategy_fig in enumerate(each_run):
                each_strategy_fig.show()
