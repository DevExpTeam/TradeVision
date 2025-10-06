from . import base


class RegimeSwitchingAdvanced(base.Strategy):
    params = (("stop_loss", 0.03), ("take_profit", 0.05), ("trading_frequency", 0))

    def __init__(self):
        super(RegimeSwitchingAdvanced, self).__init__()
        self.dataclose = self.datas[0].close
        self.state = self.datas[0].state
        self.order = None
        self.buy_price = None
        self.last_trade_bar = 0
        self.bar_executed = 0
        self.current_bar = 0

    def next(self):
        self.current_bar += 1

        # Check for open orders
        if self.order:
            return

        # Check if enough time has passed since the last trade
        if (self.current_bar - self.last_trade_bar) < self.p.trading_frequency:
            return

        # Check for stop loss or take profit
        if self.position:
            if self.position.size > 0:  # Long position
                if self.dataclose[0] <= self.buy_price * (1 - self.p.stop_loss):
                    self.log(f"STOP LOSS TRIGGERED {self.dataclose[0]:.2f}")
                    self.order = self.close()
                elif self.dataclose[0] >= self.buy_price * (1 + self.p.take_profit):
                    self.log(f"TAKE PROFIT TRIGGERED {self.dataclose[0]:.2f}")
                    self.order = self.close()
            elif self.position.size < 0:  # Short position
                if self.dataclose[0] >= self.buy_price * (1 + self.p.stop_loss):
                    self.log(f"STOP LOSS TRIGGERED {self.dataclose[0]:.2f}")
                    self.order = self.close()
                elif self.dataclose[0] <= self.buy_price * (1 - self.p.take_profit):
                    self.log(f"TAKE PROFIT TRIGGERED {self.dataclose[0]:.2f}")
                    self.order = self.close()

        if self.state[0] == 1:  # Bullish state
            if not self.position or self.position.size <= 0:
                self.log(f"BUY CREATE {self.dataclose[0]:.2f} {self.state[0]:.2f}")
                self.order = self.buy()
                self.buy_price = self.dataclose[0]
                self.last_trade_bar = self.current_bar
            elif self.position.size > 0:
                # Additional buy logic (e.g., pyramiding) can be added here
                pass

        elif self.state[0] == 0:  # Bearish state
            if self.position and self.position.size > 0:
                self.log(f"SELL CREATE {self.dataclose[0]:.2f} {self.state[0]:.2f}")
                self.order = self.close()
                self.last_trade_bar = self.current_bar
            # For a long-only strategy, we don't open short positions
            # If you want to allow short positions, uncomment the following:
            # elif not self.position or self.position.size >= 0:
            #     self.log(f'SHORT CREATE {self.dataclose[0]:.2f} {self.state[0]:.2f}')
            #     self.order = self.sell()
            #     self.buy_price = self.dataclose[0]
            #     self.last_trade_bar = self.current_bar

        else:  # Neutral state
            self.log(f"HOLD {self.dataclose[0]:.2f} {self.state[0]:.2f}")

    def log(self, txt, dt=None):
        dt = dt or self.datas[0].datetime.date(0)
        print(f"{dt.isoformat()} {txt}")


# Example usage:
# cerebro = bt.Cerebro()
# cerebro.addstrategy(RegimeSwitchingAdvanced, stop_loss=0.03, take_profit=0.05, trading_frequency=10)
# cerebro.run()
