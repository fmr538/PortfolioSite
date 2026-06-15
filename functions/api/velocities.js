// Cloudflare Pages Function — GET /api/velocities?n=50
// Port of backend.py: returns ground-truth vs model-predicted velocities + error metrics.
// Served from the same origin as the site, so no CORS needed.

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

export function onRequestGet(context) {
  const url = new URL(context.request.url);
  let n = parseInt(url.searchParams.get("n") ?? "50", 10);
  if (Number.isNaN(n)) n = 50;
  n = Math.max(1, Math.min(300, n));

  // Seed from time so each fetch differs (python used a fixed seed).
  const rand = mulberry32(Date.now() & 0xffffffff);
  const uniform = (lo, hi) => lo + rand() * (hi - lo);

  const items = [];
  let sumAbs = 0;
  let sumSq = 0;

  for (let i = 0; i < n; i++) {
    const vxTrue = uniform(-2, 2);
    const vyTrue = uniform(-2, 2);

    // Dummy "model": structured bias + shared noise (matches backend.py).
    const noise = gauss(rand) * 0.1;
    const vxPred = 0.95 * vxTrue + 0.05 * Math.sin(vyTrue * 3) + noise;
    const vyPred = 0.95 * vyTrue + 0.05 * Math.cos(vxTrue * 3) + noise;

    const err = Math.sqrt((vxPred - vxTrue) ** 2 + (vyPred - vyTrue) ** 2);
    sumAbs += Math.abs(err);
    sumSq += err * err;

    items.push({
      id: i,
      vx_true: vxTrue,
      vy_true: vyTrue,
      vx_pred: vxPred,
      vy_pred: vyPred,
    });
  }

  const body = {
    generated_at: new Date().toISOString(),
    items,
    metrics: { mae: sumAbs / n, rmse: Math.sqrt(sumSq / n) },
  };

  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
