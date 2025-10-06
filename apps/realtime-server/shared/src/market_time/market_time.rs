use chrono::{DateTime, Timelike, Utc};
use chrono_tz::{America, Tz};

pub struct MarketTime {}

impl MarketTime {
    pub fn nyc_now() -> DateTime<Tz> {
        Utc::now().with_timezone(&America::New_York)
    }

    fn is_after_standard_open(hour: u32, minute: u32) -> bool {
        hour > 9 || (hour == 9 && minute >= 30)
    }

    fn is_after_standard_close(hour: u32) -> bool {
        hour >= 16
    }

    fn is_after_pm_open(hour: u32) -> bool {
        hour >= 4
    }

    fn is_after_ah_close(hour: u32) -> bool {
        hour >= 20
    }

    pub fn is_standard_open_hours() -> bool {
        let now = Self::nyc_now();
        // let day = now.weekday().number_from_monday();
        let hour = now.hour();
        let minute = now.minute();
        // let is_weekend = day == 6 || day == 7;
        // !is_weekend && !is_before_open && !is_after_close
        Self::is_after_standard_open(hour, minute) && !Self::is_after_standard_close(hour)
    }

    pub fn is_premarket_hours() -> bool {
        let now = Self::nyc_now();
        let hour = now.hour();
        let minute = now.minute();
        let is_after_pm_open = hour >= 4;
        is_after_pm_open && !Self::is_after_standard_open(hour, minute)
    }

    pub fn is_after_hours() -> bool {
        let now = Self::nyc_now();
        let hour = now.hour();
        Self::is_after_standard_close(hour) && !Self::is_after_ah_close(hour)
    }

    pub fn is_full_open_hours(time: DateTime<Tz>) -> bool {
        let hour = time.hour();
        Self::is_after_pm_open(hour) || !Self::is_after_ah_close(hour)
    }

    pub fn seconds_till_7am(time: DateTime<Tz>) -> i64 {
        let seven_am = time
            .date_naive()
            .and_hms_opt(7, 0, 0)
            .unwrap()
            .and_local_timezone(America::New_York)
            .unwrap();
        let duration = seven_am.signed_duration_since(time);
        duration.num_seconds()
    }
}
