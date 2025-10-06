from . import base


class BuyAndHold(base.Strategy):
    params = (("target_percent", 0.3),)

    def __init__(self):
        super(BuyAndHold, self).__init__()
        self.order_rejected = False

    def buy_and_hold(self):
        for d in self.datas:
            split_target = self.p.target_percent / len(self.datas)
            self.order_target_percent(d, target=split_target)

    def next(self):
        if not self.position:
            self.buy_and_hold()
        elif self.order_rejected:
            self.buy_and_hold()
            self.order_rejected = False


class BuyAndHoldAllIn(BuyAndHold):
    params = (("target_percent", 1.0),)

    def __init__(self):
        super(BuyAndHoldAllIn, self).__init__()


# Example usage:
# cerebro = bt.Cerebro()
# cerebro.addstrategy(BuyAndHold, target_percent=0.5)  # Customize target percent
# cerebro.addstrategy(BuyAndHoldAllIn)  # Uses default 100% allocation
# cerebro.run()
