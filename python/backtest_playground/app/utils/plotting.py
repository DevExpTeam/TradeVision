import random
import colorsys

def make_hex():
    h = random.random()  # Random hue
    s = 1.0  # Full saturation for neon effect
    v = 1.0  # Full brightness for neon effect
    r, g, b = colorsys.hsv_to_rgb(h, s, v)
    hex_color = "#{:02x}{:02x}{:02x}".format(
        int(r * 255),
        int(g * 255), 
        int(b * 255)
    )
    return hex_color

def plot_pivot_points(chart, df):
    for _, row in df.iterrows():
        if row["is_pivot"]:
            chart.marker(
                time=row["time"],
                position="above",
                color="#21f33d",
                shape="circle"
            )
            
def plot_breakouts(chart, breakouts_df):
    for _, row in breakouts_df.iterrows():
        chart.marker(
            time=row['time'], 
            position="above",
            color="#21f33d",
            shape="arrow_up",
            text='BREAKOUT'
        )

def plot_resistance_zones(chart, resistance_zone_df):
    for i, row in resistance_zone_df.iterrows():
        hex_color = make_hex()
        chart.box(
            start_time=row["start"],
            end_time=row["end"],
            start_value=row["lower"],
            end_value=row["upper"],
            color=hex_color,
            fill_color="rgba(255, 255, 255, 0)"
        )
            