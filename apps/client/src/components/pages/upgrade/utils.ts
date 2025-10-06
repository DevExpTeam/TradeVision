const winston30off_coupon = process.env.NEXT_PUBLIC_WINSTON3OFF_COUPON || '';
const days_14_trial_coupon = process.env.NEXT_PUBLIC_DAYS_14_TRIAL_COUPON_CODE || '';
const days_30_trial_coupon = process.env.NEXT_PUBLIC_DAYS_30_TRIAL_COUPON_CODE || '';

const validCoupon = {
    winston30off_coupon: process.env.NEXT_PUBLIC_WINSTON3OFF_COUPON,
    days_14_trial_coupon: process.env.NEXT_PUBLIC_DAYS_14_TRIAL_COUPON_CODE,
    days_30_trial_coupon: process.env.NEXT_PUBLIC_DAYS_30_TRIAL_COUPON_CODE
};

const validCouponActiveUsers = {
    winston30off_coupon: process.env.NEXT_PUBLIC_WINSTON3OFF_COUPON
};

const trialDays = {
    [winston30off_coupon]: process.env.NEXT_PUBLIC_WINSTON3OFF_COUPON_TRIAL,
    [days_14_trial_coupon]: process.env.NEXT_PUBLIC_DAYS_14_COUPON_TRIAL,
    [days_30_trial_coupon]: process.env.NEXT_PUBLIC_DAYS_30_COUPON_TRIAL
};

export const currentValidCouponName = (): [string, string] => {
    const storedCoupon = localStorage.getItem('coupon') ?? '';
    const vC = Object.values(validCoupon).find((coupon) => coupon === storedCoupon) ?? '';
    const trial = trialDays[vC] ?? '';
    return [vC, trial];
};

export const currentValidActiveUserCouponName = (): [string, string] => {
    const storedCoupon = localStorage.getItem('coupon') ?? '';
    const vC = Object.values(validCouponActiveUsers).find((coupon) => coupon === storedCoupon) ?? '';
    const trial = trialDays[vC] ?? '';
    return [vC, trial];
};
