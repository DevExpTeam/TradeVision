from utils.breakout import BreakOutDetection
import pandas as pd

# python app/main.py
symbol = "NVDA"
bd = BreakOutDetection(symbol)
breakouts_df = bd.analyze()
