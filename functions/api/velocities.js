// Cloudflare Pages Function — GET /api/velocities?n=&degree=&noise=
//
// Real supervised learning at the edge: a particle traces a decaying spiral in
// velocity space, v(t). We sample noisy TRAINING observations, fit a genuine
// least-squares polynomial regression (normal equations + Gaussian elimination)
// for t->vx and t->vy, then PREDICT on a held-out TEST set and report honest
// train vs. test error. Push degree/noise up to watch it overfit.

const T_MAX = 5;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Ground-truth signal: a damped spiral. Unknown to the model.
const vxTrue = (t) => Math.cos(1.5 * t) * (1 - 0.12 * t);
const vyTrue = (t) => Math.sin(1.5 * t) * (1 - 0.12 * t);

// Normalize t into [-1, 1] for numerical stability of the fit.
const norm = (t) => (t / T_MAX) * 2 - 1;

// Least-squares polynomial fit, tiny ridge, solved by Gaussian elimination.
function polyfit(xs, ys, degree) {
  const n = degree + 1;
  const A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let s = 0;
      for (let i = 0; i < xs.length; i++) s += xs[i] ** (r + c);
      A[r][c] = s + (r === c ? 1e-7 : 0);
    }
    let s = 0;
    for (let i = 0; i < xs.length; i++) s += ys[i] * xs[i] ** r;
    A[r][n] = s;
  }
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    }
    [A[col], A[piv]] = [A[piv], A[col]];
    if (Math.abs(A[col][col]) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = A[r][col] / A[col][col];
      for (let c = col; c <= n; c++) A[r][c] -= f * A[col][c];
    }
  }
  return A.map((row, i) => (Math.abs(row[i]) < 1e-12 ? 0 : row[n] / row[i]));
}

function polyval(coef, x) {
  let y = 0;
  for (let i = coef.length - 1; i >= 0; i--) y = y * x + coef[i];
  return y;
}

const rmse = (arr) => Math.sqrt(arr.reduce((a, e) => a + e * e, 0) / arr.length);
const mae = (arr) => arr.reduce((a, e) => a + Math.abs(e), 0) / arr.length;

export function onRequestGet(context) {
  const url = new URL(context.request.url);
  const clamp = (v, lo, hi, def) => {
    const x = Number.parseFloat(v);
    return Number.isNaN(x) ? def : Math.max(lo, Math.min(hi, x));
  };
  const n = Math.round(clamp(url.searchParams.get("n"), 8, 200, 40));
  const degree = Math.round(clamp(url.searchParams.get("degree"), 1, 9, 3));
  const noise = clamp(url.searchParams.get("noise"), 0, 0.5, 0.12);

  const rand = mulberry32(Date.now() & 0xffffffff);

  // TRAIN: random t in [0, T_MAX], noisy observations of the true signal.
  const trainT = [];
  const trainVx = [];
  const trainVy = [];
  for (let i = 0; i < n; i++) {
    const t = rand() * T_MAX;
    trainT.push(t);
    trainVx.push(vxTrue(t) + gauss(rand) * noise);
    trainVy.push(vyTrue(t) + gauss(rand) * noise);
  }

  // Fit real polynomials on the normalized feature.
  const nt = trainT.map(norm);
  const coefX = polyfit(nt, trainVx, degree);
  const coefY = polyfit(nt, trainVy, degree);

  // TRAIN residuals (prediction vs. the noisy targets the model actually saw).
  const trErrX = trainT.map((t, i) => polyval(coefX, norm(t)) - trainVx[i]);
  const trErrY = trainT.map((t, i) => polyval(coefY, norm(t)) - trainVy[i]);
  const trDist = trErrX.map((ex, i) => Math.hypot(ex, trErrY[i]));

  // TEST: evenly spaced held-out points, compared to the CLEAN truth.
  const M = 80;
  const test = [];
  const teDist = [];
  for (let i = 0; i < M; i++) {
    const t = (i / (M - 1)) * T_MAX;
    const vx_pred = polyval(coefX, norm(t));
    const vy_pred = polyval(coefY, norm(t));
    const vx_true = vxTrue(t);
    const vy_true = vyTrue(t);
    teDist.push(Math.hypot(vx_pred - vx_true, vy_pred - vy_true));
    test.push({ t, vx_true, vy_true, vx_pred, vy_pred });
  }

  const body = {
    generated_at: new Date().toISOString(),
    params: { n, degree, noise },
    train: trainT.map((t, i) => ({ t, vx: trainVx[i], vy: trainVy[i] })),
    test,
    metrics: {
      train: { mae: mae(trDist), rmse: rmse(trDist) },
      test: { mae: mae(teDist), rmse: rmse(teDist) },
    },
  };

  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
