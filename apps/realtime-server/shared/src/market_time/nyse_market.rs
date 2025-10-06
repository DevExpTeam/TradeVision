use chrono::{DateTime, Datelike, Weekday};
use chrono_tz::{America, Tz};

use super::market_time::MarketTime;

const HOLIDAYS: &'static [(u16, u8, u8)] = &[
    (2023, 1, 16),
    (2023, 2, 20),
    (2023, 4, 7),
    (2023, 5, 29),
    (2023, 6, 19),
    (2023, 7, 4),
    (2023, 9, 4),
    (2023, 11, 23),
    (2023, 12, 25),
    //
    (2024, 1, 1),
    (2024, 1, 15),
    (2024, 2, 19),
    (2024, 3, 29),
    (2024, 5, 27),
    (2024, 6, 19),
    (2024, 7, 4),
    (2024, 9, 2),
    (2024, 11, 28),
    (2024, 12, 25),
    //
    (2025, 1, 1),
    (2025, 1, 9),
    (2025, 1, 20),
    (2025, 2, 17),
    (2025, 4, 18),
    (2025, 5, 26),
    (2025, 6, 19),
    (2025, 7, 4),
    (2025, 9, 1),
    (2025, 11, 27),
    (2025, 12, 25),
    //
    (2026, 1, 1),
    (2026, 1, 19),
    (2026, 2, 16),
    (2026, 4, 3),
    (2026, 5, 25),
    (2026, 6, 19),
    (2026, 7, 3),
    (2026, 9, 7),
    (2026, 11, 26),
    (2026, 12, 25),
];

// const EARLY_CLOSE_DAYS: &'static [(u16, u8, u8)] = &[
//     (2023, 7, 3),
//     (2023, 11, 24),
//     //
//     (2024, 7, 3),
//     (2024, 11, 29),
//     (2024, 12, 24),
//     //
//     (2025, 7, 3),
//     (2025, 11, 28),
//     (2025, 12, 24),
//     //
//     (2026, 11, 27),
//     (2026, 12, 24),
// ];

pub struct NYSEMarket {}

impl NYSEMarket {
    fn is_holiday(now_year: i32, now_month: u32, now_day: u32) -> bool {
        for (year, month, day) in HOLIDAYS.iter() {
            if *year == now_year as u16 && *month == now_month as u8 && *day == now_day as u8 {
                return true;
            }
        }
        false
    }

    // fn is_early_close_day(now_year: i32, now_month: u32, now_day: u32) -> bool {
    //     for (year, month, day) in EARLY_CLOSE_DAYS.iter() {
    //         if *year == now_year as u16 && *month == now_month as u8 && *day == now_day as u8 {
    //             return true;
    //         }
    //     }
    //     false
    // }

    fn is_weekend(weekday: Weekday) -> bool {
        let num_days = weekday.number_from_monday();
        num_days == 6 || num_days == 7
    }

    pub fn is_open_day(today: DateTime<Tz>) -> bool {
        let year = today.year();
        let month = today.month();
        let day = today.day();
        let weekday = today.weekday();

        !Self::is_holiday(year, month, day) && !Self::is_weekend(weekday)
    }

    pub fn is_trading() -> bool {
        let today = MarketTime::nyc_now();
        Self::is_open_day(today) && MarketTime::is_full_open_hours(today)
    }

    pub fn seconds_till_next_trading_day(now: DateTime<Tz>) -> u64 {
        let mut next_open_day = now;
        while !Self::is_open_day(next_open_day) {
            next_open_day = next_open_day + chrono::Duration::days(1);
        }

        let next_open = next_open_day
            .date_naive()
            .and_hms_opt(0, 0, 0)
            .unwrap()
            .and_local_timezone(America::New_York)
            .unwrap();

        let duration = next_open.signed_duration_since(now);
        duration.num_seconds() as u64
    }
}
