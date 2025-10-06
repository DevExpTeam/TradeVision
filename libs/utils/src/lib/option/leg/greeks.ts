import { cnd, stdpdf } from '../../common';

export function getGreeks(args: {
    optionType: 'C' | 'P';
    lastPrice: number;
    strike: number;
    yearsUntilExpiration: number;
    interestRate: number;
    volatility: number;
}) {
    const { optionType, lastPrice, strike, yearsUntilExpiration, interestRate, volatility } = args;
    const d1 = getD1(lastPrice, strike, interestRate, volatility, yearsUntilExpiration),
        d2 = getD2(d1, volatility, yearsUntilExpiration),
        f = cnd(d1),
        h = stdpdf(d1),
        p = Math.sqrt(yearsUntilExpiration),
        m = Math.exp(-interestRate * yearsUntilExpiration),
        y = -(lastPrice * h * volatility) / (2 * p),
        v = interestRate * strike * m;
    let delta = 0,
        theta = 0,
        rho = 0,
        gamma = 0,
        vega = 0;

    if (optionType === 'C') {
        const e = cnd(d2);
        delta = f;
        theta = (y - v * e) / 365;
        rho = (strike * yearsUntilExpiration * m * e) / 100;
    } else {
        const e = cnd(-d2);
        delta = f - 1;
        theta = (y + v * e) / 365;
        rho = (-strike * yearsUntilExpiration * m * e) / 100;
    }
    gamma = h / (lastPrice * volatility * p);
    vega = (lastPrice * h * p) / 100;
    return {
        delta,
        gamma,
        theta,
        vega,
        rho
    };
}

function getD1(
    lastPrice: number,
    strike: number,
    netDividendRate: number,
    volatility: number,
    yearsUntilExpiration: number
) {
    return 0 === volatility
        ? 1 / 0
        : (Math.log(lastPrice / strike) + (netDividendRate + (volatility * volatility) / 2) * yearsUntilExpiration) /
              (volatility * Math.sqrt(yearsUntilExpiration));
}

function getD2(d1: number, volatility: number, yearsUntilExpiration: number) {
    return d1 - volatility * Math.sqrt(yearsUntilExpiration);
}

// function getNetGreeks(e) {
//   let t = new a.e();
//   for (let n of e.openOptions) {
//     let e = n.instrument.greeks;
//     (t.theta += e.theta * n.quantity),
//       (t.delta += e.delta * n.quantity),
//       (t.gamma += e.gamma * n.quantity),
//       (t.vega += e.vega * n.quantity),
//       (t.rho += e.rho * n.quantity);
//   }
//   for (let n of e.openEquities) t.delta += n.quantity / 100;
//   return t;
// }

// function getGreek(e, t, n, i, a, s, c) {
//   let l = e.profile.strike,
//     u = e.profile.type,
//     d = e.profile.series.exerciseStyle;
//   if (c === o.r.Delta || c === o.r.Gamma) {
//     let e = r.l.getTheoreticalOptionPrice(n + 0.01, l, u, d, i, t, a),
//       f = r.l.getTheoreticalOptionPrice(n - 0.01, l, u, d, i, t, a);
//     return c === o.r.Delta ? (e - f) / 0.02 : (e - 2 * s + f) / 1e-4;
//   }
//   if (c === o.r.Theta) {
//     let e = Math.min(i / 24, 1 / 24),
//       o = r.l.getTheoreticalOptionPrice(n, l, u, d, i - e, t, a);
//     return (o - s) / e;
//   }
//   if (c === o.r.Vega) {
//     let e = r.l.getTheoreticalOptionPrice(n, l, u, d, i, t + 0.01, a),
//       o = r.l.getTheoreticalOptionPrice(n, l, u, d, i, t - 0.01, a);
//     return (e - o) / 2 / 1;
//   }
//   if (c === o.r.Rho) {
//     let e = r.l.getTheoreticalOptionPrice(n, l, u, d, i, t, a + 0.001),
//       o = r.l.getTheoreticalOptionPrice(n, l, u, d, i, t, a - 0.001);
//     return (e - o) / 2 / 0.1;
//   }
//   throw Error("Invalid greek");
// }
