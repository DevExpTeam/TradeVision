from lightweight_charts.widgets import StreamlitChart # type: ignore
from utils import BreakOutDetection, plot_resistance_zones, plot_breakouts, plot_pivot_points
import streamlit as st

MIN_TOUCHES = 3
LOOKBACK = 200
RANGE_MULTIPLE = 2
MRSI_PERIOD = 200

st.set_page_config(page_title="Breakout Playground", layout='wide')
col1, col2, col3 = st.columns(3)

with col1:
    symbol = st.text_input('Enter stock symbol (e.g., TSLA):', 'TSLA').upper()
    
with col2:
    link = "https://docs.google.com/spreadsheets/d/1KSVVM44f4plFJ5hLbRDVjGRngwGE0352czX9wsK5Jso/edit?usp=sharing"
    st.markdown(
        f'<div style="text-align: center; margin-top: 10px; font-size: 20px"><a href="{link}" target="_blank">Breakout Spreadsheet</a></div>', 
        unsafe_allow_html=True
    )
            
with col3:
    include_pivot_points = st.checkbox("Plot Pivot Points", value=False, key=None)
    include_ma_lines = st.checkbox("Plot MA Lines", value=False, key=None)
    include_resistance_zones = st.checkbox("Plot Resistance Zones", value=False, key=None)

bd = BreakOutDetection(symbol)
breakouts_df = bd.analyze()
if breakouts_df.empty:
    st.error("No data found for the given symbol.")
    st.stop()

# Main chart
chart = StreamlitChart(inner_height=0.6, inner_width=1, width=1200, height=800, toolbox=True)
chart.legend(visible=True)
chart.price_line(label_visible=False, line_visible=False)
chart.time_scale(visible=False)
chart.grid(False, True)
chart.set(bd.df)
if include_pivot_points:
    plot_pivot_points(chart, bd.df)
if include_resistance_zones:
    plot_resistance_zones(chart, bd.resistance_zone_df)
if include_ma_lines:
    line_50 = chart.create_line('MA 50', color='orange', price_line=False, price_label=False)
    line_150 = chart.create_line('MA 150', color='cyan', price_line=False, price_label=False)
    line_50.set(bd.ma_50)
    line_150.set(bd.ma_150)
plot_breakouts(chart, breakouts_df)


# MRSI chart
chart_2 = chart.create_subchart(position="bottom", width=1, height=0.2, sync=True)
chart_2.grid(False, True)
chart_2.watermark('MRSI ', color='rgba(180, 180, 240, 0.7)')
line_mrsi = chart_2.create_line('MRSI', color='gray', price_line=False, price_label=False)
line_mrsi.set(bd.mrsi)

# Volume Ratio chart
chart_3 = chart.create_subchart(position="bottom", width=1, height=0.2, sync=True)
chart_3.grid(False, True)
chart_3.watermark('Volume Ratio', color='rgba(180, 180, 240, 0.7)')
line_volume_ratio = chart_3.create_line('Volume Ratio', color='gray', price_line=False, price_label=False)
line_volume_ratio.set(bd.volume_ratio)

chart.load()
