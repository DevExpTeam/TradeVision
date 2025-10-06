from typing import Optional, Dict, Any, ClassVar
import backtrader as bt
from datetime import date


class Strategy(bt.Strategy):
    """
    Wrapper for `bt.Strategy` to log orders and perform other generic tasks.
    """

    params: ClassVar[Dict[str, Any]] = {"riskfreerate": 0.035, "cheat_on_open": False, "verbose": False}

    @classmethod
    def get_class_name(cls) -> str:
        return cls.__name__

    def __init__(self):
        super().__init__()
        self.order: Optional[bt.Order] = None
        self.buyprice: Optional[float] = None
        self.buycomm: Optional[float] = None
        self.order_rejected: bool = False
        self.verbose: bool = self.p.verbose
        self.bar_executed: int = 0

    def log(self, txt: str, date: Optional[date] = None) -> None:
        if self.verbose:
            log_date = date or self.datas[0].datetime.date(0)
            print(f"{log_date.isoformat()}, {txt}")

    def notify_order(self, order: bt.Order) -> None:
        if order.status in [order.Submitted, order.Accepted]:
            # Buy/Sell order submitted/accepted to/by broker - Nothing to do
            return

        # Check if an order has been completed
        # Attention: broker could reject order if not enough cash
        if order.status in [order.Completed]:
            if order.isbuy():
                self.log(
                    f"BUY {order.data._name}\t{order.executed.price:.2f}\t  Cost: {order.executed.value:.2f}\tComm: {order.executed.comm:.2f}"
                )
                self.buyprice = order.executed.price
                self.buycomm = order.executed.comm
            elif order.issell():
                self.log(
                    f"SELL {order.data._name}\t{order.executed.price:.2f}\t  Cost: {order.executed.value:.2f}\tComm: {order.executed.comm:.2f}"
                )
            self.bar_executed = self.data.buflen()

        elif order.status in [order.Canceled, order.Margin, order.Rejected]:
            status_reason = {order.Canceled: "Canceled", order.Margin: "Margin Called", order.Rejected: "Rejected"}
            self.log(f'Order {status_reason[order.status]}: {"BUY" if order.isbuy() else "SELL"} {order.data._name}')
            self.log(f"Cash: {self.broker.get_cash():.2f}, Order: {(order.price or 0) * (order.size or 0):.2f}")
            self.order_rejected = True

        # Write down: no pending order
        self.order = None
