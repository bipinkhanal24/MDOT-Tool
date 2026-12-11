// TSD flexible-pavement analysis engine.
// A line-by-line port of "Flexible Pavement TSD Data Analysis 03Aug2026.py" (AASHTO 1993 based),
// with the vendor TSD columns mapped to the script's inputs.
(function (root) {
const DEF_COEF = {"-1500":[-1.72332931e-03,-6.57981679e-05],"-1450":[-1.91547018e-03,5.97948946e-05],"-1400":[-0.00224689,0.00025452],"-1350":[-0.00250345,0.00042317],"-1300":[-0.00297204,0.00068735],"-1250":[-0.00336346,0.0009334],"-1200":[-0.00384288,0.00121686],"-1150":[-0.00431487,0.00151045],"-1100":[-0.0049304,0.0018719],"-1050":[-0.00550043,0.00221944],"-1000":[-0.00614255,0.00260812],"-950":[-0.00677107,0.00299249],"-900":[-0.00751535,0.00344484],"-850":[-0.00821798,0.00388147],"-800":[-0.00896932,0.00435378],"-750":[-0.00973622,0.00483872],"-700":[-0.01061527,0.00538097],"-650":[-0.01144062,0.00591624],"-600":[-0.01235425,0.00649639],"-550":[-0.01322211,0.00706371],"-500":[-0.01421658,0.00769987],"-450":[-0.01516518,0.00832189],"-400":[-0.01608215,0.00894385],"-350":[-0.01699755,0.00956582],"-300":[-0.01780887,0.01015199],"-250":[-0.01841931,0.01065557],"-200":[-0.01874189,0.01102491],"-150":[-0.01884194,0.01127219],"-100":[-0.01855887,0.01128425],"-50":[-0.01806349,0.01108676],"0":[-0.01750139,0.01073122],"50":[-0.0169511,0.01028671],"100":[-0.01629908,0.00976141],"150":[-0.0154275,0.00913843],"200":[-0.01462867,0.00856224],"250":[-0.01385949,0.00800235],"300":[-0.01293665,0.00739955],"350":[-0.01208462,0.00683406],"400":[-0.0113222,0.00632298],"450":[-0.01055013,0.00581497],"500":[-0.00972699,0.00529723],"550":[-0.00901798,0.00483751],"600":[-0.00828696,0.00437904],"650":[-0.00752683,0.00391731],"700":[-0.00685844,0.00350581],"750":[-0.00619337,0.00309949],"800":[-0.00558824,0.00273055],"850":[-0.00496443,0.00235541],"900":[-0.00434607,0.00198501],"950":[-0.00370838,0.00162089],"1000":[-0.00323916,0.00133687],"1050":[-0.00257091,0.00095774],"1100":[-0.00211645,0.00068621]};
const SLP_COEF = {"-1500":[-0.00893569,0.00409044],"-1450":[-0.00990098,0.00465002],"-1400":[-0.01106082,0.00531073],"-1350":[-0.01220147,0.00598219],"-1300":[-0.01336291,0.00666664],"-1250":[-0.01452274,0.00736497],"-1200":[-0.01559663,0.00803121],"-1150":[-0.01682631,0.00877281],"-1100":[-0.0180045,0.00950132],"-1050":[-0.01926202,0.0102704],"-1000":[-0.02051682,0.01106099],"-950":[-0.02183936,0.01189298],"-900":[-0.02324055,0.0127769],"-850":[-0.02468308,0.01369787],"-800":[-0.02624796,0.01468332],"-750":[-0.02780398,0.01568201],"-700":[-0.02951375,0.01677303],"-650":[-0.03139499,0.01795264],"-600":[-0.03322564,0.01913623],"-550":[-0.03513801,0.0203727],"-500":[-0.03719341,0.02171005],"-450":[-0.03936045,0.02311982],"-400":[-0.03883139,0.02337173],"-350":[-0.04354467,0.026011],"-300":[-0.0454247,0.02744091],"-250":[-0.04687461,0.02874101],"-200":[-0.04835013,0.03012772],"-150":[-0.05654052,0.03510831],"-100":[0.27000436,-0.09720482],"-50":[-0.03445901,0.02914409],"0":[-0.03525687,0.02355705],"50":[-0.03634881,0.023317],"100":[-0.03587244,0.02243099],"150":[-0.03471666,0.02131283],"200":[-0.03320223,0.02011345],"250":[-0.03146552,0.01887794],"300":[-0.02978668,0.0177181],"350":[-0.0282354,0.01665362],"400":[-0.0267234,0.01563969],"450":[-0.02525537,0.01467039],"500":[-0.02381247,0.01373621],"550":[-0.02249098,0.0128683],"600":[-0.02121317,0.01204483],"650":[-0.02005622,0.01129616],"700":[-0.01888153,0.01055463],"750":[-0.01772607,0.00982778],"800":[-0.01668869,0.00917372],"850":[-0.01578334,0.0085896],"900":[-0.01477796,0.00797485],"950":[-0.01390433,0.00743915],"1000":[-0.01298104,0.00688781],"1050":[-0.01209667,0.00634325],"1100":[-0.01125608,0.0058265]};
// Offsets missing from the tables: the script's random-forest predictions (n=200, random_state=42), precomputed.
const RF_SLP = {"110":[-0.0349854722,0.0217488279],"130":[-0.0344848569,0.0212227665],"215":[-0.0327414943,0.0197988446]};
const RF_DEF = [-0.0024978197,0.0009113239];
const DEFL = [0,8,12,18,24,36,48,60,72];
const DEFL_MM = [0,200,300,450,600,900,1200,1500,1800];
const LIM_D = [[25,100,400,400],[100,200,600,500],[200,300,900,800],[300,400,1100,900],[400,500,1400,1100]];
const LIM_S = [[25,100,500,500],[100,200,800,700],[200,300,1100,900],[300,400,1200,900],[400,500,1500,1100]];

const r3 = x => Math.round(x * 1000) / 1000, r2 = x => Math.round(x * 100) / 100;
const log10 = Math.log10, fin = Number.isFinite;

function limits(tab, h1mm) {
  if (!fin(h1mm)) return [0, 0];
  h1mm = Math.max(Math.min(h1mm, tab[tab.length - 1][1]), tab[0][0]);
  for (const [lo, hi, b, f] of tab) if ((lo <= h1mm && h1mm < hi) || (h1mm === hi && hi === tab[tab.length - 1][1])) return [b, f];
  return [tab[tab.length - 1][2], tab[tab.length - 1][3]];
}
function tcFactor(coef, tmidC, h1mm) {
  const ref = 20, lh = log10(h1mm);
  return 10 ** (coef[0] * ref + coef[1] * ref * lh) / 10 ** (coef[0] * tmidC + coef[1] * tmidC * lh);
}
// BELLS3 mid-depth temperature, as BellsEQ3 in the script (F in, F out)
function bells3(tsurF, hrs, depthIn, preF) {
  let h = hrs; const ir = (tsurF - 32) * 5 / 9, d = depthIn * 25.4, pre = (preF - 32) * 5 / 9;
  let s155, s135;
  if (h > 11 || h < 5) { if (h < 5) h += 24; s155 = Math.sin(2 * Math.PI * (h - 15.5) / 18) } else s155 = -1;
  if (h > 9 || h < 3) { if (h < 3) h += 24; s135 = Math.sin(2 * Math.PI * (h - 13.5) / 18) } else s135 = -1;
  if (!(d > 0) || !fin(ir) || !fin(pre)) return NaN;
  const td = 0.95 + 0.892 * ir + (log10(d) - 1.25) * (-0.448 * ir + 0.621 * pre + 1.83 * s155) + 0.042 * ir * s135;
  return td * 1.8 + 32;
}
function brent(f, a, b, tol = 1e-12, maxit = 200) {
  let fa = f(a), fb = f(b);
  if (fa * fb > 0) return NaN;
  let c = a, fc = fa, d = b - a, e = d;
  for (let i = 0; i < maxit; i++) {
    if (fb * fc > 0) { c = a; fc = fa; d = b - a; e = d }
    if (Math.abs(fc) < Math.abs(fb)) { a = b; b = c; c = a; fa = fb; fb = fc; fc = fa }
    const tol1 = 2 * Number.EPSILON * Math.abs(b) + tol / 2, m = (c - b) / 2;
    if (Math.abs(m) <= tol1 || fb === 0) return b;
    if (Math.abs(e) >= tol1 && Math.abs(fa) > Math.abs(fb)) {
      let s = fb / fa, p, q;
      if (a === c) { p = 2 * m * s; q = 1 - s } else { q = fa / fc; const r = fb / fc; p = s * (2 * m * q * (q - r) - (b - a) * (r - 1)); q = (q - 1) * (r - 1) * (s - 1) }
      if (p > 0) q = -q; else p = -p;
      if (2 * p < Math.min(3 * m * q - Math.abs(tol1 * q), Math.abs(e * q))) { e = d; d = p / q } else { d = m; e = d }
    } else { d = m; e = d }
    a = b; fa = fb; b += Math.abs(d) > tol1 ? d : (m > 0 ? tol1 : -tol1); fb = f(b);
  }
  return b;
}
// Stand-in for scipy fsolve when no bracket exists: damped Newton from the same start.
function newton(f, x0) {
  let x = x0;
  for (let i = 0; i < 100; i++) {
    const h = Math.max(Math.abs(x) * 1e-7, 1e-7), fx = f(x), d = (f(x + h) - fx) / h;
    if (!fin(fx) || !fin(d) || d === 0) break;
    let step = fx / d, nx = x - step, k = 0;
    while ((!fin(f(nx)) || nx <= 0) && k++ < 30) { step /= 2; nx = x - step }
    if (Math.abs(nx - x) < 1e-10 * Math.max(1, Math.abs(x))) return nx;
    x = nx;
  }
  return x;
}
function zFlags(rows, cols) {
  const out = rows.map(() => false);
  for (const c of cols) {
    const v = rows.map(r => r[c]);
    if (v.some(x => !fin(x))) continue;
    const n = v.length, m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / n);
    if (!(sd > 0)) continue;
    v.forEach((x, i) => { if (Math.abs((x - m) / sd) > 5) out[i] = true });
  }
  return out;
}
function normInv(p) { // Acklam's inverse normal CDF, refined by one Halley step
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00],
    b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01],
    c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00],
    d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  let q, r, x;
  if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1) }
  else if (p <= 1 - 0.02425) { q = p - 0.5; r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1) }
  else { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1) }
  const erfc = z => { const t = 1 / (1 + 0.5 * Math.abs(z)), y = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return z >= 0 ? y : 2 - y };
  const e = 0.5 * erfc(-x / Math.SQRT2) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
  return x - u / (1 + x * u / 2);
}

// recs: [{ROAD_NO, DIRECTION, MP, LOAD, D0..D72 (sign already reversed), slopes:{offset:value}, LAT, LON, TLAT, TLON, TSUR, TAIR, DATE (Excel serial, date+time)}]
// inp: {reliability, s0, dpsi, growth, life, esal, h1, base, subbase, mrcf, preDay:{'YYYY-MM-DD':F}}
function analyze(recs, inp) {
  const ZR = normInv(1 - inp.reliability / 100), H1 = inp.h1, H2 = inp.base + inp.subbase, Ht = r3(H1 + H2);
  const P = 120, DTS = 13.5;
  const zc = ['D0', 'D8', 'D12', 'D18', 'D24', 'D36', 'D48', 'D60', 'D72', 'LOAD', 'TSUR', 'TAIR'];
  const outl = zFlags(recs, zc);
  const g = inp.growth / 100, N = inp.life;
  const esal1 = r2(g === 0 ? inp.esal / N : inp.esal / (((1 + g) ** N - 1) / g));
  return recs.map((r, i) => {
    const o = { i, ZR, H1, H2, Ht };
    // QC (same order and logic as quality_control)
    const D = DEFL.map(k => r['D' + k]);
    const errs = [];
    if (D.some(v => v === 0)) errs.push('Missing data');
    if (H1 <= 0 && H2 <= 0) errs.push('Negative/Zero value for pavement thickness');
    if (D.some(v => v < 0)) errs.push('Negative Deflection');
    if (r.D12 > r.D0 || r.D24 > r.D12 || r.D36 > r.D24) errs.push('Deflection non-decreasing error');
    if (outl[i]) errs.push('Outlier value');
    o.err = errs.length ? errs.join(', ') : 'Pass';
    let valid = !errs.includes('Negative Deflection') && (o.err === 'Pass' || errs.includes('Deflection non-decreasing error'));
    // date / time
    const day = Math.floor(r.DATE + 1e-9), secs = Math.round((r.DATE - day) * 86400);
    o.dateKey = serialToKey(day); o.hrs = Math.floor(secs / 3600) + Math.floor((secs % 3600) / 60) / 60 + (secs % 60) / 3600;
    o.pre = inp.preDay[o.dateKey];
    o.tmid = valid ? r3(bells3(r.TSUR, o.hrs, H1 / 2, o.pre)) : NaN;
    valid = valid && fin(o.tmid);
    o.valid = valid;
    if (!valid) return o;
    o.a = Math.sqrt(r.LOAD / (120 * Math.PI));
    // temperature correction
    const tC = (o.tmid - 32) * 5 / 9, h1mm = H1 * 25.4;
    let [bl, fl] = limits(LIM_D, h1mm);
    o.tc = {};
    DEFL.forEach((k, j) => {
      const off = DEFL_MM[j]; let f = 1;
      if (-bl <= off && off <= fl) f = tcFactor(DEF_COEF[off] || RF_DEF, tC, h1mm);
      o.tc['D' + k] = r3(f * r['D' + k]);
    });
    [bl, fl] = limits(LIM_S, h1mm);
    o.tcs = {};
    for (const off of Object.keys(r.slopes)) {
      const n = +off; let f = 1;
      if (-bl <= n && n <= fl) { const c = SLP_COEF[n] || RF_SLP[n]; if (c) f = tcFactor(c, tC, h1mm); else o.slopeNote = true }
      o.tcs[off] = r3(f * r.slopes[off]);
    }
    // stress-based load
    const L = r.LOAD;
    const sr = Math.sqrt((0.8521 * L / 2) / (P * Math.PI) + (DTS / Math.PI) * Math.sqrt((L / 2) / (0.5227 * P)));
    const sl = L / (Math.PI * sr * sr), ss = sl * (1 - 1 / (1 + (sr / H1) ** 2) ** 1.5);
    const cp = ss / (1 - 1 / ((1 + (5.9 / H1) ** 2) ** 1.5));
    o.sbl = cp * Math.PI * 5.9 ** 2;
    o.d068 = r3(o.tc.D0);
    o.d0_9k = r3(o.d068 * 9000 / L);
    o.sb = {}; o.n9k = {};
    DEFL.forEach(k => { o.sb['D' + k] = r3((k === 0 ? o.d068 : o.tc['D' + k]) * 9000 / o.sbl); if (k) o.n9k['D' + k] = r3(o.tc['D' + k] * 9000 / L) });
    o.es = {};
    DEFL.slice(1).forEach(k => o.es[k] = 0.24 * o.sbl / (r['D' + k] / 1000 * k));
    o.mr = o.es[48];
    o.cmr = Math.min(o.mr * inp.mrcf, 20000);
    // effective pavement modulus
    const d0in = o.d068 / 1000, p = o.sbl / (Math.PI * 5.9 ** 2), A = 5.9, Mr = o.mr;
    const eq = Ep => 1 / (Mr * Math.sqrt(1 + ((Ht / A) * Math.cbrt(Ep / Mr)) ** 2)) + (1 - 1 / Math.sqrt(1 + (Ht / A) ** 2)) / Ep - d0in / (1.5 * p * A);
    if (eq(1e4) * eq(5e7) < 0) o.ep = brent(eq, 1e4, 5e7); else { o.ep = newton(eq, Mr * 10); o.epFallback = true }
    o.ac7 = 0.7 * Math.sqrt(o.a ** 2 + (Ht * Math.cbrt(o.ep / Mr)) ** 2);
    o.sne = 0.0045 * Ht * Math.cbrt(o.ep);
    const lw = (sn, mr) => ZR * inp.s0 + 9.36 * log10(sn + 1) - 0.20 + log10(inp.dpsi / (4.2 - 1.5)) / (0.40 + 1094 / (sn + 1) ** 5.19) + 2.32 * log10(mr) - 8.07;
    o.snr = inp.esal > 0 ? brent(sn => log10(inp.esal) - lw(sn, o.cmr), 1e-6, 60) : NaN;
    if (!fin(o.snr) && inp.esal > 0) o.snr = newton(sn => log10(inp.esal) - lw(sn, o.cmr), 5);
    o.sci12 = o.sb.D0 - o.sb.D12; o.mli = o.sb.D12 - o.sb.D24; o.lli = o.sb.D24 - o.sb.D36;
    o.area36 = r3(6 * (1 + 2 * o.sb.D12 / o.sb.D0 + 2 * o.sb.D24 / o.sb.D0 + o.sb.D36 / o.sb.D0));
    o.f1 = (o.sb.D0 - o.sb.D24) / o.sb.D12;
    o.si = Math.min(o.sne / o.snr, 2);
    o.hol = Math.max(0, (o.snr - o.sne) / 0.42);
    o.w18 = r2(10 ** lw(o.sne, o.cmr));
    o.esal1 = esal1;
    let rs = 0;
    if (o.w18 > 0 && esal1 > 0) rs = g === 0 ? o.w18 / esal1 : Math.log(o.w18 * g / esal1 + 1) / Math.log(1 + g);
    o.rstl = Math.min(r2(fin(rs) ? rs : 0), 20);
    o.ssl = Math.round(o.rstl * 10) / 10;
    return o;
  });
}
function serialToKey(day) { const d = new Date(Date.UTC(1899, 11, 30) + day * 864e5); return d.toISOString().slice(0, 10) }
// ---------- Decision making: rehabilitation / reconstruction alternatives ----------
const A1 = { excellent: 0.36, good: 0.30, fair: 0.24, poor: 0.17, verypoor: 0.12 };
function pct(vals, p) { // numpy default (linear) percentile
  const v = vals.filter(fin).sort((a, b) => a - b); if (!v.length) return NaN;
  const h = (v.length - 1) * p / 100, lo = Math.floor(h), hi = Math.ceil(h);
  return v[lo] + (v[hi] - v[lo]) * (h - lo);
}
const up05 = x => { if (!fin(x)) return NaN; const r = Math.round(x * 10 + 1e-9) / 10; return Math.max(0, Math.ceil(r / 0.5 - 1e-9) * 0.5); }; // round to 1 dp, then up to a 0.5 multiple
// Dynamic k from the sublayer system (DSB in., MR psi, ESB psi): k = 1.09 x e^(...), confirmed by Bobby.
function kDynamic(dsb, mr, esb) {
  const lD = Math.log(dsb), lM = Math.log(mr), lE = Math.log(esb);
  const s = -2.807 + 0.1253 * lD * lD + 1.062 * lM + 0.1282 * lD * lE - 0.4114 * lD - 0.05821 * lE - 0.1317 * lD * lM;
  return Math.exp(Math.log(1.09) + s);
}
function kCorrected(kStatic) { return 10 ** (0.8218 * log10(kStatic) + 0.2234) } // loss of support 0.5
function solveDf(c) { // AASHTO 1993 rigid equation, solved for slab thickness Df (in.)
  const lw = log10(c.w18);
  const f = Df => {
    const t1 = c.zr * c.s0 + 7.35 * log10(Df + 1) - 0.06 + log10(c.dpsi / (4.5 - 1.5)) / (1 + 1.624e7 / (Df + 1) ** 8.46);
    const num = c.sc * c.cd * (Df ** 0.75 - 1.132), den = 215.63 * c.j * (Df ** 0.75 - 18.42 / (c.ec / c.k) ** 0.25);
    return t1 + (4.22 - 0.32 * c.pt) * log10(num / den) - lw;
  };
  // The equation has a singular branch just above Df^0.75 = 18.42/(Ec/k)^0.25 where capacity shoots up.
  // Take the physical root on the rising branch: start the bracket at the minimum of f.
  const lo = Math.max(1.132 ** (4 / 3), (18.42 / (c.ec / c.k) ** 0.25) ** (4 / 3)) + 1e-6;
  let xm = lo, fm = Infinity;
  for (let x = lo; x <= 40; x += 0.05) { const y = f(x); if (fin(y) && y < fm) { fm = y; xm = x } }
  if (!(fm < 0)) return NaN;
  return brent(f, xm, 40);
}
function alternatives(res, inp, opt) {
  const v = res.filter(o => o.valid && o.err === 'Pass' && fin(o.snr) && fin(o.sne));
  const a1 = A1[opt.condition] ?? 0.24, mill = Math.min(Math.max(opt.mill || 0, 0), inp.h1);
  const ZR = normInv(1 - inp.reliability / 100), DSB = inp.h1 + inp.base + inp.subbase;
  const per = v.map(o => {
    const sneMill = o.sne - mill * a1;
    const sneCS = o.sne - a1 * inp.h1 - 0.13 * 1 + 0.20 * (inp.h1 + 1);
    const kd = kDynamic(DSB, o.mr, o.ep), ks = kd * 0.5, kc = kCorrected(ks);
    const df = solveDf({ w18: opt.rigidEsal ?? 1838540, zr: ZR, s0: 0.39, dpsi: inp.dpsi, pt: 2.5, sc: 670, cd: opt.cd ?? 1, j: opt.j ?? 2.7, ec: 4.2e6, k: ks });
    const z = x => fin(x) ? Math.max(0, x) : x; // a negative thickness means none is needed: set to 0
    return { i: o.i, sneMill, hOl: z((o.snr - sneMill) / 0.42), sneCS, hCS: z((o.snr - sneCS) / 0.42), kd, ks, kc, df: z(df), hRec: z((o.snr - 0.10 * (opt.recSub ?? 18) - 0.14 * (opt.recBase ?? 6)) / 0.42) };
  });
  // 90th percentile of all Pass points (no outlier screen)
  const sum = k => { const all = per.map(p => p[k]).filter(fin), p90 = pct(all, 90); return { p90, design: up05(p90), n: all.length, out: 0 } };
  return { n: v.length, a1, mill, per, ol: sum('hOl'), cs: sum('hCS'), pcc: sum('df'), rec: sum('hRec'), k: { kd: pct(per.map(p => p.kd), 50), kc: pct(per.map(p => p.kc), 50), ks: pct(per.map(p => p.ks), 50) } };
}
root.TSDEngine = { analyze, normInv, bells3, serialToKey, alternatives, kDynamic, kCorrected, solveDf, pct, up05 };
})(typeof window !== 'undefined' ? window : globalThis);
